/**
 * Build-time SSR Prerenderer & Vercel Route Generator for WWI
 *
 * Pre-renders every main-domain route, subdomain root, job posting, and blog post
 * into dist/__prerender/... with unique <title>, <meta description>, <link rel="canonical">,
 * Open Graph tags, JSON-LD structured data, and full semantic React HTML inside <div id="root">.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { blogsData } from '../src/data/blogsData.js';
import { jobsData } from '../src/data/jobsData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const distSsrDir = path.resolve(rootDir, 'dist-ssr');
const prerenderDir = path.resolve(distDir, '__prerender');

function escapeHtmlAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function injectHeadAndRoot(templateHtml, { html, meta }) {
  let output = templateHtml;

  // Replace <title>...</title>
  output = output.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );

  // Replace meta tags by name or property
  const metaUpdates = [
    ['name', 'description', meta.description],
    ['name', 'keywords', meta.keywords],
    ['name', 'robots', meta.isNoIndex ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'],
    ['name', 'googlebot', meta.isNoIndex ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'],
    ['property', 'og:type', meta.ogType || 'website'],
    ['property', 'og:url', meta.canonicalUrl],
    ['property', 'og:site_name', meta.siteName],
    ['property', 'og:title', meta.title],
    ['property', 'og:description', meta.description],
    ['property', 'og:image', meta.ogImage],
    ['name', 'twitter:title', meta.title],
    ['name', 'twitter:description', meta.description],
    ['name', 'twitter:image', meta.ogImage]
  ];

  for (const [attrType, attrName, attrVal] of metaUpdates) {
    const regex = new RegExp(
      `<meta\\s+[^>]*${attrType}=["']${attrName}["'][^>]*>`,
      'i'
    );
    const replacement = `<meta ${attrType}="${attrName}" content="${escapeHtmlAttr(attrVal)}" />`;
    if (regex.test(output)) {
      output = output.replace(regex, replacement);
    } else {
      output = output.replace('</head>', `    ${replacement}\n  </head>`);
    }
  }

  // Replace or remove canonical link
  const canonicalRegex = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  if (meta.isNoIndex) {
    output = output.replace(canonicalRegex, '');
  } else {
    const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`;
    if (canonicalRegex.test(output)) {
      output = output.replace(canonicalRegex, canonicalTag);
    } else {
      output = output.replace('</head>', `    ${canonicalTag}\n  </head>`);
    }
  }

  // Manage JSON-LD scripts:
  // On subpages/subdomains, remove homepage-only wwi-website-jsonld and wwi-sitelinks-jsonld
  if (!meta.isHomepage) {
    output = output.replace(/<script\s+id=["']wwi-website-jsonld["'][\s\S]*?<\/script>\s*/i, '');
    output = output.replace(/<script\s+id=["']wwi-sitelinks-jsonld["'][\s\S]*?<\/script>\s*/i, '');
  }

  if (meta.isNoIndex) {
    output = output.replace(/<script\s+id=["']wwi-website-jsonld["'][\s\S]*?<\/script>\s*/i, '');
    output = output.replace(/<script\s+id=["']wwi-sitelinks-jsonld["'][\s\S]*?<\/script>\s*/i, '');
  } else if (meta.schemaData) {
    const dynamicScript = `<script id="wwi-dynamic-jsonld" type="application/ld+json">${escapeJsonForScript(meta.schemaData)}</script>`;
    if (meta.isHomepage) {
      // Replace wwi-sitelinks-jsonld + wwi-website-jsonld cleanly with unified schemaData or keep org + dynamic
      output = output.replace(/<script\s+id=["']wwi-website-jsonld["'][\s\S]*?<\/script>\s*/i, '');
      output = output.replace(/<script\s+id=["']wwi-sitelinks-jsonld["'][\s\S]*?<\/script>\s*/i, '');
    }
    output = output.replace('</head>', `    ${dynamicScript}\n  </head>`);
  }

  // Inject SSR HTML into <div id="root"></div>
  output = output.replace(
    /<div\s+id=["']root["']\s*><\/div>/i,
    `<div id="root">${html}</div>`
  );

  return output;
}

function writePrerenderFile(relFilePath, content) {
  const fullPath = path.resolve(prerenderDir, relFilePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
}

function loadBlogsAndJobs() {
  const allBlogs = [...blogsData];
  const allJobs = [...jobsData];
  const liveStorePath = path.resolve(rootDir, 'src/data/liveStore.json');
  if (fs.existsSync(liveStorePath)) {
    try {
      const liveStore = JSON.parse(fs.readFileSync(liveStorePath, 'utf-8'));
      if (Array.isArray(liveStore.wwi_blogs_store_v2)) {
        liveStore.wwi_blogs_store_v2.forEach(b => {
          if (b && (b.slug || b.id) && !allBlogs.some(x => (x.slug || x.id) === (b.slug || b.id))) {
            allBlogs.push(b);
          }
        });
      }
      if (Array.isArray(liveStore.wwi_jobs_store_v2)) {
        liveStore.wwi_jobs_store_v2.forEach(j => {
          if (j && j.id && !allJobs.some(x => x.id === j.id)) {
            allJobs.push(j);
          }
        });
      }
    } catch (err) {
      console.warn('Could not parse liveStore.json during prerender:', err);
    }
  }
  return {
    visibleBlogs: allBlogs.filter(b => !b.hidden),
    visibleJobs: allJobs.filter(j => !j.hidden)
  };
}

async function run() {
  const indexHtmlPath = path.resolve(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

  // Preserve raw SPA fallback as dist/__spa.html and remove root files that shadow Vercel host rewrites
  fs.writeFileSync(path.resolve(distDir, '__spa.html'), templateHtml, 'utf-8');
  fs.rmSync(indexHtmlPath);

  const distSitemap = path.resolve(distDir, 'sitemap.xml');
  if (fs.existsSync(distSitemap)) {
    fs.mkdirSync(path.resolve(distDir, 'sitemaps'), { recursive: true });
    fs.renameSync(distSitemap, path.resolve(distDir, 'sitemaps/sitemap-unified.xml'));
  }

  const distRobots = path.resolve(distDir, 'robots.txt');
  if (fs.existsSync(distRobots)) {
    fs.mkdirSync(path.resolve(distDir, 'robots'), { recursive: true });
    fs.renameSync(distRobots, path.resolve(distDir, 'robots/main.txt'));
  }

  const ssrEntryPath = path.resolve(distSsrDir, 'entry-ssr.js');
  const { renderRoute } = await import(pathToFileURL(ssrEntryPath).href);

  const { visibleBlogs, visibleJobs } = loadBlogsAndJobs();

  // 1. Pre-render Main Domain Routes
  const mainRoutes = [
    { path: '/', file: 'main/index.html' },
    { path: '/products', file: 'main/products/index.html' },
    { path: '/privacy', file: 'main/privacy/index.html' },
    { path: '/terms', file: 'main/terms/index.html' },
    { path: '/about', file: 'main/about/index.html' },
    { path: '/events', file: 'main/events/index.html' },
    { path: '/blogs', file: 'main/blogs/index.html' },
    { path: '/careers', file: 'main/careers/index.html' },
    { path: '/careers/apply', file: 'main/careers/apply/index.html' },
    { path: '/contact', file: 'main/contact/index.html' },
    { path: '/support', file: 'main/support/index.html' },
    { path: '/community', file: 'main/community/index.html' },
    { path: '/services/web', file: 'main/services/web/index.html' },
    { path: '/services/app', file: 'main/services/app/index.html' },
    { path: '/services/maintenance', file: 'main/services/maintenance/index.html' },
    { path: '/services/social-sphere', file: 'main/services/social-sphere/index.html' }
  ];

  let renderedCount = 0;

  for (const r of mainRoutes) {
    const rendered = renderRoute('main', r.path);
    const outHtml = injectHeadAndRoot(templateHtml, rendered);
    writePrerenderFile(r.file, outHtml);
    renderedCount++;
  }

  // 2. Pre-render All 11 Subdomains
  const subdomainRoots = [
    'web',
    'android',
    'maintenance',
    'socialsphere',
    'aboutus',
    'events',
    'community',
    'support',
    'contact',
    'careers',
    'blog'
  ];

  for (const sub of subdomainRoots) {
    const rendered = renderRoute(sub, '/');
    const outHtml = injectHeadAndRoot(templateHtml, rendered);
    writePrerenderFile(`subdomains/${sub}/index.html`, outHtml);
    renderedCount++;
  }

  // Careers /apply and individual jobs
  {
    const renderedApply = renderRoute('careers', '/apply');
    writePrerenderFile('subdomains/careers/apply/index.html', injectHeadAndRoot(templateHtml, renderedApply));
    renderedCount++;

    for (const job of visibleJobs) {
      const renderedJob = renderRoute('careers', `/${job.id}`);
      writePrerenderFile(`subdomains/careers/${job.id}/index.html`, injectHeadAndRoot(templateHtml, renderedJob));
      renderedCount++;

      const renderedJobApply = renderRoute('careers', `/${job.id}/apply`);
      writePrerenderFile(`subdomains/careers/${job.id}/apply/index.html`, injectHeadAndRoot(templateHtml, renderedJobApply));
      renderedCount++;
    }
  }

  // Blog posts on blog.wwi.org.in/<slug>
  for (const post of visibleBlogs) {
    const slug = post.slug || post.id;
    if (!slug) continue;
    const renderedPost = renderRoute('blog', `/${slug}`);
    writePrerenderFile(`subdomains/blog/${slug}/index.html`, injectHeadAndRoot(templateHtml, renderedPost));
    renderedCount++;
  }

  // Clean up temporary SSR bundle
  if (fs.existsSync(distSsrDir)) {
    fs.rmSync(distSsrDir, { recursive: true, force: true });
  }

  // 3. Synchronize vercel.json rewrites so every host & route serves its exact pre-rendered HTML
  const vercelPath = path.resolve(rootDir, 'vercel.json');
  const existingVercel = JSON.parse(fs.readFileSync(vercelPath, 'utf-8'));

  const rewrites = [];

  // Subdomain sitemap.xml and robots.txt rewrites
  for (const sub of subdomainRoots) {
    const host = `${sub}.wwi.org.in`;
    rewrites.push({
      source: '/sitemap.xml',
      has: [{ type: 'host', value: host }],
      destination: `/sitemaps/${sub}.xml`
    });
    rewrites.push({
      source: '/robots.txt',
      has: [{ type: 'host', value: host }],
      destination: `/robots/${sub}.txt`
    });
  }

  // Primary domain sitemap.xml and robots.txt
  rewrites.push({
    source: '/sitemap.xml',
    destination: '/sitemaps/sitemap-unified.xml'
  });
  rewrites.push({
    source: '/robots.txt',
    destination: '/robots/main.txt'
  });

  // Subdomain roots
  for (const sub of subdomainRoots) {
    const host = `${sub}.wwi.org.in`;
    rewrites.push({
      source: '/',
      has: [{ type: 'host', value: host }],
      destination: `/__prerender/subdomains/${sub}/index.html`
    });
  }

  // Careers subdomain dynamic routes
  rewrites.push({
    source: '/apply',
    has: [{ type: 'host', value: 'careers.wwi.org.in' }],
    destination: '/__prerender/subdomains/careers/apply/index.html'
  });
  for (const job of visibleJobs) {
    rewrites.push({
      source: `/${job.id}`,
      has: [{ type: 'host', value: 'careers.wwi.org.in' }],
      destination: `/__prerender/subdomains/careers/${job.id}/index.html`
    });
    rewrites.push({
      source: `/${job.id}/apply`,
      has: [{ type: 'host', value: 'careers.wwi.org.in' }],
      destination: `/__prerender/subdomains/careers/${job.id}/apply/index.html`
    });
  }

  // Blog subdomain dynamic routes
  for (const post of visibleBlogs) {
    const slug = post.slug || post.id;
    if (!slug) continue;
    rewrites.push({
      source: `/${slug}`,
      has: [{ type: 'host', value: 'blog.wwi.org.in' }],
      destination: `/__prerender/subdomains/blog/${slug}/index.html`
    });
  }

  // Primary domain roots (scoped by host so unknown subdomains fall through to SPA 404)
  for (const primaryHost of ['www.wwi.org.in', 'wwi.org.in']) {
    rewrites.push({
      source: '/',
      has: [{ type: 'host', value: primaryHost }],
      destination: '/__prerender/main/index.html'
    });
    for (const r of mainRoutes.filter(x => x.path !== '/')) {
      rewrites.push({
        source: r.path,
        has: [{ type: 'host', value: primaryHost }],
        destination: `/__prerender/${r.file}`
      });
    }
  }

  // Vercel preview (*.vercel.app) root
  rewrites.push({
    source: '/',
    has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
    destination: '/__prerender/main/index.html'
  });

  // API & SPA fallback
  rewrites.push({
    source: '/api/(.*)',
    destination: '/api/$1'
  });
  rewrites.push({
    source: '/(.*)',
    destination: '/__spa.html'
  });

  const nextVercel = {
    $schema: existingVercel.$schema || 'https://openapi.vercel.sh/vercel.json',
    headers: existingVercel.headers || [],
    rewrites
  };

  const nextVercelStr = JSON.stringify(nextVercel, null, 2) + '\n';
  const prevVercelStr = fs.readFileSync(vercelPath, 'utf-8');
  if (nextVercelStr !== prevVercelStr) {
    fs.writeFileSync(vercelPath, nextVercelStr, 'utf-8');
    console.log(`🔄 Updated vercel.json with ${rewrites.length} host/route rewrites.`);
  }

  console.log(`✅ Pre-rendered ${renderedCount} static SEO pages across main domain & 11 subdomains!`);
}

run().catch(err => {
  console.error('❌ Prerender failed:', err);
  process.exit(1);
});
