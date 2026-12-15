/**
 * Sitemaps & Robots.txt Generator for WWI Multi-Subdomain Architecture
 *
 * Outputs:
 * - public/sitemap.xml           -> Complete unified <urlset> with ALL main domain & subdomain URLs (for Google Search Console)
 * - public/sitemap-index.xml     -> <sitemapindex> pointing to main + all 11 child subdomain sitemaps
 * - public/sitemap-main.xml      -> Main domain canonical <urlset>
 * - public/sitemaps/<key>.xml    -> Individual <urlset> for each subdomain (served at https://<key>.wwi.org.in/sitemap.xml)
 * - public/robots.txt            -> Primary domain robots.txt
 * - public/robots/<key>.txt      -> Individual subdomain robots.txt
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { blogsData } from '../src/data/blogsData.js';
import { jobsData } from '../src/data/jobsData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.resolve(rootDir, 'public');
const sitemapsDir = path.resolve(publicDir, 'sitemaps');
const robotsDir = path.resolve(publicDir, 'robots');

if (!fs.existsSync(sitemapsDir)) fs.mkdirSync(sitemapsDir, { recursive: true });
if (!fs.existsSync(robotsDir)) fs.mkdirSync(robotsDir, { recursive: true });

const currentDate = new Date().toISOString().split('T')[0];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createUrlBlock(loc, priority = '0.8', changefreq = 'monthly', lastmod = currentDate) {
  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${escapeXml(lastmod)}</lastmod>
    <changefreq>${escapeXml(changefreq)}</changefreq>
    <priority>${escapeXml(priority)}</priority>
  </url>`;
}

function wrapUrlset(urlBlocks, headerComment = '') {
  const commentBlock = headerComment ? `<!-- ${headerComment} -->\n` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
${commentBlock}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlocks.join('\n')}
</urlset>
`;
}

// Load blogs and jobs, including any added in liveStore.json
let allBlogs = [...blogsData];
let allJobs = [...jobsData];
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
    console.warn('Could not parse liveStore.json:', err);
  }
}

const visibleJobs = allJobs.filter(j => !j.hidden);
const visibleBlogs = allBlogs.filter(b => !b.hidden);

// 1. Individual Subdomain Sitemaps
const subdomainsConfig = {
  web: {
    label: 'Web Development Services',
    host: 'web.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  android: {
    label: 'Mobile App Development (Android & Cross-Platform)',
    host: 'android.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  maintenance: {
    label: 'Website Maintenance & Tech Support',
    host: 'maintenance.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  socialsphere: {
    label: 'The SocialSphere — Digital Growth & Marketing',
    host: 'socialsphere.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  aboutus: {
    label: 'About Work Wizards Innovations',
    host: 'aboutus.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'monthly' }
    ]
  },
  events: {
    label: 'Events & Hackathons (Promptwars X WWI)',
    host: 'events.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'daily' }
    ]
  },
  community: {
    label: 'Developer Community',
    host: 'community.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  support: {
    label: 'Customer & Technical Support',
    host: 'support.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'weekly' }
    ]
  },
  contact: {
    label: 'Contact Us',
    host: 'contact.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'monthly' }
    ]
  },
  careers: {
    label: 'Careers & Job Openings',
    host: 'careers.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/apply', priority: '0.8', changefreq: 'weekly' },
      ...visibleJobs.map(j => ({
        path: `/${j.id}`,
        priority: '0.8',
        changefreq: 'weekly',
        lastmod: (j.updatedAt || j.createdAt || currentDate).split('T')[0]
      }))
    ]
  },
  blog: {
    label: 'Tech Blog & Engineering Articles',
    host: 'blog.wwi.org.in',
    urls: [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      ...visibleBlogs.map(b => ({
        path: `/${b.slug || b.id}`,
        priority: '0.8',
        changefreq: 'weekly',
        lastmod: (b.updatedAt || b.createdAt || currentDate).split('T')[0]
      }))
    ]
  }
};

// Write each subdomain sitemap and robots.txt
for (const [key, conf] of Object.entries(subdomainsConfig)) {
  const blocks = conf.urls.map(u =>
    createUrlBlock(`https://${conf.host}${u.path}`, u.priority, u.changefreq, u.lastmod || currentDate)
  );
  fs.writeFileSync(
    path.resolve(sitemapsDir, `${key}.xml`),
    wrapUrlset(blocks, `Work Wizards Innovations — ${conf.host} (${conf.label})`)
  );

  const robotsContent = `User-agent: *
Allow: /
Sitemap: https://${conf.host}/sitemap.xml
Disallow: /admin
Disallow: /admin/
Disallow: /admin/dashboard
Disallow: /admin/login
Disallow: /dashboard
Disallow: /dashboard/
Disallow: /vks/
Disallow: /vks/dashboard/
`;
  fs.writeFileSync(path.resolve(robotsDir, `${key}.txt`), robotsContent);
}

// 2. Main Domain Canonical Sitemap (sitemaps/sitemap-main.xml and public/sitemap-main.xml)
// Note: Uses https://www.wwi.org.in because Vercel 308-redirects apex wwi.org.in to www.wwi.org.in
const mainUrls = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/about', priority: '0.9', changefreq: 'monthly' },
  { path: '/events', priority: '0.9', changefreq: 'weekly' },
  { path: '/products', priority: '0.9', changefreq: 'monthly' },
  { path: '/services/web', priority: '0.9', changefreq: 'monthly' },
  { path: '/services/app', priority: '0.9', changefreq: 'monthly' },
  { path: '/services/maintenance', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/social-sphere', priority: '0.8', changefreq: 'monthly' },
  { path: '/careers', priority: '0.9', changefreq: 'weekly' },
  { path: '/careers/apply', priority: '0.8', changefreq: 'weekly' },
  ...visibleJobs.map(j => ({
    path: `/careers/${j.id}`,
    priority: '0.7',
    changefreq: 'weekly',
    lastmod: (j.updatedAt || j.createdAt || currentDate).split('T')[0]
  })),
  { path: '/contact', priority: '0.8', changefreq: 'monthly' },
  { path: '/support', priority: '0.9', changefreq: 'weekly' },
  { path: '/community', priority: '0.9', changefreq: 'weekly' },
  { path: '/blogs', priority: '0.9', changefreq: 'weekly' },
  ...visibleBlogs.map(b => ({
    path: `/blogs/${b.slug || b.id}`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: (b.updatedAt || b.createdAt || currentDate).split('T')[0]
  })),
  { path: '/privacy', priority: '0.4', changefreq: 'yearly' },
  { path: '/terms', priority: '0.4', changefreq: 'yearly' }
];

const mainBlocks = mainUrls.map(u =>
  createUrlBlock(`https://www.wwi.org.in${u.path}`, u.priority, u.changefreq, u.lastmod || currentDate)
);
fs.writeFileSync(
  path.resolve(sitemapsDir, 'sitemap-main.xml'),
  wrapUrlset(mainBlocks, 'Work Wizards Innovations — Primary Domain (www.wwi.org.in)')
);
fs.writeFileSync(
  path.resolve(publicDir, 'sitemap-main.xml'),
  wrapUrlset(mainBlocks, 'Work Wizards Innovations — Primary Domain (www.wwi.org.in)')
);

// 3. Unified Master Sitemap (public/sitemap.xml)
// Clearly lists ALL Subdomain Portals + Primary Domain Pages + Jobs + Blogs in a single Google Search Console-ready <urlset>.
// Note: Submit in Google Search Console under the Domain property (wwi.org.in) so all subdomains are accepted in one upload.
const unifiedSections = [];

unifiedSections.push(`  <!-- ==================== SUBDOMAIN PORTALS (*.wwi.org.in) ==================== -->`);
for (const [key, conf] of Object.entries(subdomainsConfig)) {
  unifiedSections.push(`  <!-- Subdomain: https://${conf.host}/ (${conf.label}) -->`);
  for (const u of conf.urls) {
    unifiedSections.push(
      createUrlBlock(`https://${conf.host}${u.path}`, u.priority, u.changefreq, u.lastmod || currentDate)
    );
  }
}

unifiedSections.push(`  <!-- ==================== PRIMARY DOMAIN PAGES (www.wwi.org.in) ==================== -->`);
for (const u of mainUrls) {
  unifiedSections.push(
    createUrlBlock(`https://www.wwi.org.in${u.path}`, u.priority, u.changefreq, u.lastmod || currentDate)
  );
}

const totalUnifiedUrls =
  Object.values(subdomainsConfig).reduce((acc, c) => acc + c.urls.length, 0) + mainUrls.length;

fs.writeFileSync(
  path.resolve(publicDir, 'sitemap.xml'),
  wrapUrlset(
    unifiedSections,
    `Work Wizards Innovations (WWI) Complete Unified Sitemap — ${totalUnifiedUrls} URLs across 11 Subdomains & Primary Domain`
  )
);

// 4. Sitemap Index (public/sitemap-index.xml) for multi-file sitemap discovery
const sitemapIndexEntries = [
  'https://www.wwi.org.in/sitemap-main.xml',
  ...Object.keys(subdomainsConfig).map(key => `https://www.wwi.org.in/sitemaps/${key}.xml`)
];

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapIndexEntries.map(loc => `  <sitemap>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>
`;

fs.writeFileSync(path.resolve(publicDir, 'sitemap-index.xml'), sitemapIndexXml);

// 5. Primary Domain robots.txt
const primaryRobots = `User-agent: *
Allow: /
Sitemap: https://www.wwi.org.in/sitemap.xml
Sitemap: https://www.wwi.org.in/sitemap-index.xml
Disallow: /admin
Disallow: /admin/
Disallow: /admin/dashboard
Disallow: /admin/login
Disallow: /dashboard
Disallow: /dashboard/
Disallow: /vks/
Disallow: /vks/dashboard/
`;
fs.writeFileSync(path.resolve(publicDir, 'robots.txt'), primaryRobots);

console.log(`✅ Generated unified sitemap.xml (${totalUnifiedUrls} URLs), sitemap-index.xml, 12 child sitemaps, and robots.txt files!`);
