import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getCurrentSubdomain, SUBDOMAINS } from '../../utils/subdomains';
import { getBlogBySlug, subscribeToBlogs } from '../../services/blogService';
import { getJobById, subscribeToJobs } from '../../services/jobService';

function setOrUpdateMeta(selector, attribute, value) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    const [attrName, attrVal] = selector.replace(/[\[\]]/g, '').split('=');
    element.setAttribute(attrName, attrVal.replace(/['"]/g, ''));
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function setOrUpdateLink(rel, href) {
  let link = document.querySelector(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function removeLink(rel) {
  const link = document.querySelector(`link[rel="${rel}"]`);
  if (link) link.remove();
}

function setOrUpdateJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
}

function removeJsonLd(id) {
  const script = document.getElementById(id);
  if (script) script.remove();
}

export const MAIN_ORIGIN = 'https://www.wwi.org.in';
export const DEFAULT_LOGO_PNG = `${MAIN_ORIGIN}/assets/logo.png`;
export const DEFAULT_OG_IMAGE = `${MAIN_ORIGIN}/assets/og-image.png`;

const GLOBAL_DEFAULT_KEYWORDS =
  'WWI, Work Wizards Innovations, work wizards inovations, tech startup in AP, tech startup, startup, Web development, App development, Hackathons, promptwars X wwi, Promptwars, Andhra Pradesh tech startups, software company AP, web developement, app developemnt, Promptwars hackathon, Work Wizards';

export const SITELINK_PORTALS = [
  {
    name: 'Web Services',
    description: 'Custom web application engineering, React runtimes, and scalable cloud architectures by WWI.',
    url: 'https://web.wwi.org.in/'
  },
  {
    name: 'App Development',
    description: 'Native Android and cross-platform mobile apps with Kotlin, Flutter, and React Native.',
    url: 'https://android.wwi.org.in/'
  },
  {
    name: 'Events & Hackathons',
    description: 'Promptwars X WWI flagship AI hackathons, coding competitions, and developer alliances.',
    url: 'https://events.wwi.org.in/'
  },
  {
    name: 'Tech Blog',
    description: 'Engineering guides, AI insights, and product updates from Work Wizards Innovations.',
    url: 'https://blog.wwi.org.in/'
  },
  {
    name: 'Our Products',
    description: 'Homegrown AI and productivity platforms including Viadocs and KNOWRA built by WWI.',
    url: 'https://www.wwi.org.in/products'
  },
  {
    name: 'About Us',
    description: 'Mission, leadership team, and partner ecosystem behind WWI in Andhra Pradesh.',
    url: 'https://aboutus.wwi.org.in/'
  },
  {
    name: 'Careers',
    description: 'Open software engineering roles, remote opportunities, and internships at WWI.',
    url: 'https://careers.wwi.org.in/'
  },
  {
    name: 'Contact Us',
    description: 'Connect with Work Wizards Innovations for web, mobile, AI, and enterprise projects.',
    url: 'https://contact.wwi.org.in/'
  },
  {
    name: 'Maintenance & Support',
    description: '24/7 uptime monitoring, security patching, and SLA-backed maintenance plans.',
    url: 'https://maintenance.wwi.org.in/'
  },
  {
    name: 'The SocialSphere',
    description: 'AI-assisted social media management, digital branding, and content growth by WWI.',
    url: 'https://socialsphere.wwi.org.in/'
  },
  {
    name: 'Support',
    description: '24/7 AI support assistant and direct engineering helpline for WWI clients.',
    url: 'https://support.wwi.org.in/'
  },
  {
    name: 'Community',
    description: 'Community of 1,500+ student builders, innovators, and engineering mentors.',
    url: 'https://community.wwi.org.in/'
  }
];

function buildBreadcrumbs(items, includeContext = false) {
  const schema = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url
    }))
  };
  if (includeContext) {
    schema['@context'] = 'https://schema.org';
  }
  return schema;
}

function getMainHomepageSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Work Wizards Innovations',
        alternateName: ['WWI', 'Work Wizards', 'Work Wizards Innovations Pvt Ltd'],
        url: `${MAIN_ORIGIN}/`,
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://blog.wwi.org.in/?search={search_term_string}',
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'ItemList',
        name: 'Work Wizards Innovations Domains & Portals',
        itemListElement: SITELINK_PORTALS.map((portal, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: portal.name,
          description: portal.description,
          url: portal.url
        }))
      },
      ...SITELINK_PORTALS.map((portal, index) => ({
        '@type': 'SiteNavigationElement',
        position: index + 1,
        name: portal.name,
        description: portal.description,
        url: portal.url
      }))
    ]
  };
}

/**
 * Resolves full SEO metadata, canonical URL, and JSON-LD for any subdomain and path.
 * Shared between runtime SeoHead and build-time SSR prerendering.
 */
export function resolveSeoMetadata(subdomainKey, pathname = '/') {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';

  let title = 'Work Wizards Innovations (WWI) — Web, App & AI Studio';
  let description =
    'Work Wizards Innovations (WWI) is a premier tech startup in Andhra Pradesh, engineering scalable web apps, mobile apps, AI platforms, and flagship hackathons like Promptwars X WWI.';
  let canonicalUrl = `${MAIN_ORIGIN}${cleanPath}`;
  let siteName = 'Work Wizards Innovations (WWI)';
  let keywords = GLOBAL_DEFAULT_KEYWORDS;
  let ogType = 'website';
  let ogImage = DEFAULT_OG_IMAGE;
  let schemaData = null;
  let isNoIndex = false;
  let isHomepage = false;

  // Map main-domain legacy paths to their authoritative subdomain context so there is zero duplicate content
  const mainAliasToSubdomain = {
    '/about': { subdomain: 'aboutus', subPath: '/' },
    '/aboutus': { subdomain: 'aboutus', subPath: '/' },
    '/services': { subdomain: 'web', subPath: '/' },
    '/services/web': { subdomain: 'web', subPath: '/' },
    '/services/web-services': { subdomain: 'web', subPath: '/' },
    '/services/app': { subdomain: 'android', subPath: '/' },
    '/services/app-development': { subdomain: 'android', subPath: '/' },
    '/services/maintenance': { subdomain: 'maintenance', subPath: '/' },
    '/services/maintenance-support': { subdomain: 'maintenance', subPath: '/' },
    '/services/social-sphere': { subdomain: 'socialsphere', subPath: '/' },
    '/events': { subdomain: 'events', subPath: '/' },
    '/contact': { subdomain: 'contact', subPath: '/' },
    '/support': { subdomain: 'support', subPath: '/' },
    '/community': { subdomain: 'community', subPath: '/' },
    '/blogs': { subdomain: 'blog', subPath: '/' },
    '/careers': { subdomain: 'careers', subPath: '/' },
    '/careers/apply': { subdomain: 'careers', subPath: '/apply' }
  };

  let effectiveSubdomain = subdomainKey;
  let effectivePath = cleanPath;

  if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/dashboard')) {
    isNoIndex = true;
    title = 'Admin Portal — Work Wizards Innovations';
    description = 'Internal administration portal for Work Wizards Innovations.';
    return { title, description, keywords, canonicalUrl, siteName, ogType, ogImage, schemaData, isNoIndex, isHomepage };
  }

  if (effectiveSubdomain === 'unknown') {
    isNoIndex = true;
    title = '404 — Subdomain Not Found | Work Wizards Innovations';
    description = 'The requested subdomain is not configured or does not exist.';
    return { title, description, keywords, canonicalUrl, siteName, ogType, ogImage, schemaData, isNoIndex, isHomepage };
  }

  if (effectiveSubdomain === 'main') {
    if (mainAliasToSubdomain[cleanPath]) {
      effectiveSubdomain = mainAliasToSubdomain[cleanPath].subdomain;
      effectivePath = mainAliasToSubdomain[cleanPath].subPath;
    } else if (cleanPath.startsWith('/blogs/')) {
      effectiveSubdomain = 'blog';
      effectivePath = `/${cleanPath.replace(/^\/blogs\//, '')}`;
    } else if (cleanPath.startsWith('/careers/')) {
      effectiveSubdomain = 'careers';
      effectivePath = `/${cleanPath.replace(/^\/careers\//, '')}`;
    }
  }

  if (effectiveSubdomain !== 'main' && SUBDOMAINS[effectiveSubdomain]) {
    const config = SUBDOMAINS[effectiveSubdomain];
    siteName = `Work Wizards Innovations | ${config.sectionName}`;
    canonicalUrl = `https://${config.host}${effectivePath === '/' ? '/' : effectivePath}`;

    const subdomainAliases = {
      web: ['/services/web', '/services/web-services'],
      android: ['/services/app', '/services/app-development'],
      maintenance: ['/services/maintenance', '/services/maintenance-support'],
      socialsphere: ['/services/social-sphere'],
      contact: ['/contact'],
      support: ['/support'],
      events: ['/events'],
      community: ['/community'],
      aboutus: ['/about', '/aboutus']
    };

    const isRootOrAlias =
      effectivePath === '/' ||
      effectivePath === '/index.html' ||
      (subdomainAliases[effectiveSubdomain] && subdomainAliases[effectiveSubdomain].includes(effectivePath));

    if (effectiveSubdomain !== 'careers' && effectiveSubdomain !== 'blog' && !isRootOrAlias) {
      isNoIndex = true;
      title = '404 — Page Not Found | Work Wizards Innovations';
      description = 'The page you are looking for does not exist or has been moved.';
    } else {
      if (isRootOrAlias) {
        canonicalUrl = `https://${config.host}/`;
      }

      switch (effectiveSubdomain) {
        case 'web':
          title = 'Web Services — Work Wizards Innovations (WWI)';
          description =
            'Custom full-stack web development, modern React architectures, API integrations, and cloud deployments engineered by WWI.';
          keywords =
            'Web development, web developement, custom web development, React js, website development company, full stack web development, Work Wizards Innovations, WWI, tech startup in AP';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Web Development Services',
                url: 'https://web.wwi.org.in/',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                serviceType: 'Custom Web Development, Full-Stack Engineering, Cloud Architecture',
                areaServed: 'Worldwide'
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'Web Services', url: 'https://web.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'android':
          title = 'App Development — Work Wizards Innovations (WWI)';
          description =
            'High-performance native Android and cross-platform mobile apps with Kotlin, Flutter, and React Native by WWI.';
          keywords =
            'App development, App developemnt, mobile app development, Android app development, Flutter app development, mobile applications, WWI, Work Wizards Innovations, tech startup in AP';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Mobile App Development Services',
                url: 'https://android.wwi.org.in/',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                serviceType: 'Native Android Development, Flutter, React Native Cross-Platform',
                areaServed: 'Worldwide'
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'App Development', url: 'https://android.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'maintenance':
          title = 'Maintenance & Support — Work Wizards Innovations (WWI)';
          description =
            '24/7 uptime monitoring, security patching, SLA guarantees, and managed website maintenance plans by WWI.';
          keywords = 'Website maintenance, tech support, SLA guarantees, security patching, WWI, Work Wizards Innovations';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Website Maintenance & Tech Support',
                url: 'https://maintenance.wwi.org.in/',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` }
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'Maintenance & Support', url: 'https://maintenance.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'socialsphere':
          title = 'The SocialSphere — Digital Growth | WWI';
          description =
            'AI-assisted digital marketing, social media branding, content creation, and audience growth by Work Wizards Innovations.';
          keywords = 'Social media management, digital marketing, AI content creation, The SocialSphere, Work Wizards Innovations';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'The SocialSphere Digital Growth',
                url: 'https://socialsphere.wwi.org.in/',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` }
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'The SocialSphere', url: 'https://socialsphere.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'careers':
          if (effectivePath === '/' || effectivePath === '/careers' || effectivePath === '/index.html') {
            canonicalUrl = 'https://careers.wwi.org.in/';
            title = 'Careers — Work Wizards Innovations (WWI)';
            description =
              'Explore open software engineering roles, remote opportunities, and developer internships at Work Wizards Innovations.';
            keywords =
              'WWI careers, tech startup jobs AP, web developer jobs, software engineer jobs, Work Wizards Innovations hiring';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'CollectionPage',
                  name: 'Careers at Work Wizards Innovations',
                  url: 'https://careers.wwi.org.in/',
                  description
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                  { name: 'Careers', url: 'https://careers.wwi.org.in/' }
                ])
              ]
            };
          } else if (effectivePath === '/apply' || effectivePath === '/careers/apply') {
            canonicalUrl = 'https://careers.wwi.org.in/apply';
            title = 'Job Application — Work Wizards Innovations Careers';
            description =
              'Submit your application and resume for engineering and design roles at Work Wizards Innovations.';
            keywords = 'Apply to WWI, tech jobs AP, software engineering application, Work Wizards Innovations careers';
            schemaData = buildBreadcrumbs(
              [
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'Careers', url: 'https://careers.wwi.org.in/' },
                { name: 'Apply', url: 'https://careers.wwi.org.in/apply' }
              ],
              true
            );
          } else {
            const cleanJobId = effectivePath.replace(/^\/careers\//, '').replace(/^\//, '').replace(/\/apply$/, '');
            const isApplySub = effectivePath.endsWith('/apply');
            const job = getJobById(cleanJobId);
            if (job) {
              canonicalUrl = `https://careers.wwi.org.in/${job.id}${isApplySub ? '/apply' : ''}`;
              title = `${isApplySub ? 'Apply: ' : ''}${job.title} — WWI Careers`;
              description = job.shortDescription || job.tagline || description;
              keywords = `${job.title}, WWI jobs, tech careers AP, software engineering hiring, Work Wizards Innovations`;
              schemaData = {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'JobPosting',
                    title: job.title,
                    description: job.description || job.roleSummary || job.shortDescription,
                    hiringOrganization: {
                      '@type': 'Organization',
                      name: 'Work Wizards Innovations',
                      sameAs: `${MAIN_ORIGIN}/`
                    },
                    jobLocationType: 'TELECOMMUTE',
                    employmentType: 'FULL_TIME'
                  },
                  buildBreadcrumbs([
                    { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                    { name: 'Careers', url: 'https://careers.wwi.org.in/' },
                    { name: job.title, url: `https://careers.wwi.org.in/${job.id}` }
                  ])
                ]
              };
            } else {
              isNoIndex = true;
              title = '404 — Role Not Found | Work Wizards Innovations';
              description = 'The job opening you are looking for is no longer active or does not exist.';
            }
          }
          break;

        case 'contact':
          title = 'Contact Us — Work Wizards Innovations (WWI)';
          description =
            'Get in touch with Work Wizards Innovations (WWI) for web development, mobile apps, hackathons, and enterprise partnerships.';
          keywords =
            'Contact Work Wizards Innovations, WWI contact, tech startup AP contact, hire web developers, hire app developers';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              { '@type': 'ContactPage', name: 'Contact Work Wizards Innovations', url: 'https://contact.wwi.org.in/' },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'Contact Us', url: 'https://contact.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'support':
          title = 'Support — Work Wizards Innovations (WWI)';
          description =
            '24/7 intelligent AI support assistant, engineer helpline (+91 96181 31779), and mission-critical client SLAs.';
          keywords = 'WWI support, technical support, customer care, Work Wizards Innovations helpline';
          schemaData = buildBreadcrumbs(
            [
              { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
              { name: 'Support', url: 'https://support.wwi.org.in/' }
            ],
            true
          );
          break;

        case 'events':
          title = 'Events & Hackathons — Promptwars X WWI';
          description =
            'Promptwars X WWI, national developer hackathons, and technology alliances with Google for Developers, Hack2skill, and KIET.';
          keywords =
            'Hackathons, Hackthons promptwars X wwi, promptwars X wwi, Promptwars, developer hackathons, AI hackathon, coding competitions, Work Wizards Innovations, WWI';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Event',
                name: 'Promptwars X Work Wizards Innovations',
                description:
                  'Flagship AI & Prompt Engineering Hackathon organized by Work Wizards Innovations with Google for Developers, Hack2skill, and KIET.',
                startDate: '2026-10-18T09:00:00+05:30',
                eventStatus: 'https://schema.org/EventScheduled',
                eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
                organizer: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` }
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'Events & Hackathons', url: 'https://events.wwi.org.in/' }
              ])
            ]
          };
          break;

        case 'community':
          title = 'Developer Community — Work Wizards Innovations (WWI)';
          description =
            'Empowering 1,500+ builders, student hackers, and engineering mentors across India with Work Wizards Innovations.';
          keywords =
            'WWI community, developer community AP, student developers, hackathon community, Work Wizards Innovations';
          schemaData = buildBreadcrumbs(
            [
              { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
              { name: 'Community', url: 'https://community.wwi.org.in/' }
            ],
            true
          );
          break;

        case 'blog':
          if (effectivePath === '/' || effectivePath === '/blogs' || effectivePath === '/index.html') {
            canonicalUrl = 'https://blog.wwi.org.in/';
            title = 'Tech Blog — Work Wizards Innovations (WWI)';
            description =
              'Engineering articles, AI development guides, React patterns, and product insights from Work Wizards Innovations.';
            keywords =
              'WWI blog, tech blog, web development articles, app development guides, tech startup in AP, Work Wizards Innovations';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                { '@type': 'Blog', name: 'Work Wizards Innovations Tech Blog', url: 'https://blog.wwi.org.in/', description },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                  { name: 'Tech Blog', url: 'https://blog.wwi.org.in/' }
                ])
              ]
            };
          } else {
            const slug = effectivePath.replace(/^\/blogs\//, '').replace(/^\//, '');
            const post = getBlogBySlug(slug);
            if (post) {
              canonicalUrl = `https://blog.wwi.org.in/${post.slug || slug}`;
              title = `${post.title} — WWI Tech Blog`;
              description = post.shortDescription || description;
              keywords = `${post.category || 'Technology'}, ${post.title}, WWI blog, tech startup in AP, web development, app development, Work Wizards Innovations`;
              ogType = 'article';
              if (post.featuredImage) ogImage = post.featuredImage;
              schemaData = {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'BlogPosting',
                    headline: post.title,
                    description: post.shortDescription,
                    image: post.featuredImage || ogImage,
                    datePublished: post.createdAt,
                    dateModified: post.updatedAt || post.createdAt,
                    author: { '@type': 'Person', name: post.author || 'Work Wizards Innovations' },
                    publisher: {
                      '@type': 'Organization',
                      name: 'Work Wizards Innovations',
                      logo: { '@type': 'ImageObject', url: DEFAULT_LOGO_PNG }
                    }
                  },
                  buildBreadcrumbs([
                    { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                    { name: 'Tech Blog', url: 'https://blog.wwi.org.in/' },
                    { name: post.title, url: canonicalUrl }
                  ])
                ]
              };
            } else {
              isNoIndex = true;
              title = '404 — Article Not Found | Work Wizards Innovations';
              description = 'The article you are looking for does not exist or has been removed.';
            }
          }
          break;

        case 'aboutus':
          title = 'About Us — Work Wizards Innovations (WWI)';
          description =
            'Discover the mission, philosophy, and executive leadership behind Work Wizards Innovations Pvt Ltd in Andhra Pradesh.';
          keywords = 'About Work Wizards Innovations, WWI, tech startup in AP, Govinda Sai Ram, Andhra Pradesh startup, Work Wizards';
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'AboutPage',
                name: 'About Work Wizards Innovations',
                url: 'https://aboutus.wwi.org.in/',
                description
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
                { name: 'About Us', url: 'https://aboutus.wwi.org.in/' }
              ])
            ]
          };
          break;

        default:
          title = config.title;
          description = config.description;
      }
    }
  } else {
    const mainAliasCanonical = {
      '/index.html': '/',
      '/privacy-policy': '/privacy',
      '/terms-of-service': '/terms'
    };
    const resolvedPath = mainAliasCanonical[cleanPath] || cleanPath;
    canonicalUrl = `${MAIN_ORIGIN}${resolvedPath}`;

    const mainMetadata = {
      '/': {
        title: 'Work Wizards Innovations (WWI) — Web, App & AI Studio',
        description:
          'Work Wizards Innovations (WWI) is a premier tech startup in Andhra Pradesh, engineering scalable web apps, mobile apps, AI platforms, and flagship hackathons like Promptwars X WWI.',
        keywords:
          'WWI, Work Wizards Innovations, work wizards inovations, tech startup in AP, tech startup, startup, Web development, App development, Hackathons, promptwars X wwi, Promptwars, Andhra Pradesh tech startups, software company in AP'
      },
      '/products': {
        title: 'Our Products — Work Wizards Innovations (WWI)',
        description: 'Explore homegrown AI and productivity platforms including Viadocs and KNOWRA built by Work Wizards Innovations.',
        keywords: 'WWI products, software platforms, AI platforms, Viadocs, KNOWRA, Work Wizards Innovations'
      },
      '/privacy': {
        title: 'Privacy Policy — Work Wizards Innovations (WWI)',
        description: 'Learn how Work Wizards Innovations Pvt Ltd handles, protects, and respects your privacy and personal data.',
        keywords: 'WWI privacy policy, terms and privacy, Work Wizards Innovations'
      },
      '/terms': {
        title: 'Terms of Service — Work Wizards Innovations (WWI)',
        description: 'Official terms of service governing the use of Work Wizards Innovations websites, platforms, and services.',
        keywords: 'WWI terms of service, legal terms, Work Wizards Innovations'
      }
    };

    if (mainMetadata[resolvedPath]) {
      title = mainMetadata[resolvedPath].title;
      description = mainMetadata[resolvedPath].description;
      keywords = mainMetadata[resolvedPath].keywords;

      if (resolvedPath === '/') {
        isHomepage = true;
        schemaData = getMainHomepageSchema();
      } else {
        const crumbLabel = title.split(' — ')[0];
        schemaData = buildBreadcrumbs(
          [
            { name: 'Work Wizards Innovations', url: `${MAIN_ORIGIN}/` },
            { name: crumbLabel, url: canonicalUrl }
          ],
          true
        );
      }
    } else {
      isNoIndex = true;
      title = '404 — Page Not Found | Work Wizards Innovations';
      description = 'The page you are looking for does not exist or has been moved.';
    }
  }

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    siteName,
    ogType,
    ogImage,
    schemaData,
    isNoIndex,
    isHomepage
  };
}

export function SeoHead() {
  const { pathname } = useLocation();
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    const unsubBlogs = subscribeToBlogs(() => setDataVersion(v => v + 1));
    const unsubJobs = subscribeToJobs(() => setDataVersion(v => v + 1));
    return () => {
      unsubBlogs();
      unsubJobs();
    };
  }, []);

  useEffect(() => {
    const subdomainKey = getCurrentSubdomain();
    const meta = resolveSeoMetadata(subdomainKey, pathname);

    document.title = meta.title;
    setOrUpdateMeta('meta[name="description"]', 'content', meta.description);
    setOrUpdateMeta('meta[name="keywords"]', 'content', meta.keywords);
    setOrUpdateMeta('meta[name="author"]', 'content', 'Work Wizards Innovations');
    setOrUpdateMeta('meta[name="geo.region"]', 'content', 'IN-AP');
    setOrUpdateMeta('meta[name="geo.placename"]', 'content', 'Andhra Pradesh, India');

    if (meta.isNoIndex) {
      setOrUpdateMeta('meta[name="robots"]', 'content', 'noindex, nofollow, noarchive');
      setOrUpdateMeta('meta[name="googlebot"]', 'content', 'noindex, nofollow, noarchive');
      removeLink('canonical');
      removeJsonLd('wwi-dynamic-jsonld');
      removeJsonLd('wwi-website-jsonld');
      removeJsonLd('wwi-sitelinks-jsonld');
    } else {
      setOrUpdateMeta('meta[name="robots"]', 'content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setOrUpdateMeta('meta[name="googlebot"]', 'content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

      setOrUpdateMeta('meta[property="og:type"]', 'content', meta.ogType);
      setOrUpdateMeta('meta[property="og:title"]', 'content', meta.title);
      setOrUpdateMeta('meta[property="og:description"]', 'content', meta.description);
      setOrUpdateMeta('meta[property="og:url"]', 'content', meta.canonicalUrl);
      setOrUpdateMeta('meta[property="og:site_name"]', 'content', meta.siteName);
      setOrUpdateMeta('meta[property="og:image"]', 'content', meta.ogImage);

      setOrUpdateMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
      setOrUpdateMeta('meta[name="twitter:site"]', 'content', '@workwizards26');
      setOrUpdateMeta('meta[name="twitter:title"]', 'content', meta.title);
      setOrUpdateMeta('meta[name="twitter:description"]', 'content', meta.description);
      setOrUpdateMeta('meta[name="twitter:image"]', 'content', meta.ogImage);

      setOrUpdateLink('canonical', meta.canonicalUrl);

      // Remove homepage-only WebSite & SiteNavigationElement schemas on subpages/subdomains
      if (!meta.isHomepage) {
        removeJsonLd('wwi-website-jsonld');
        removeJsonLd('wwi-sitelinks-jsonld');
      }

      if (meta.schemaData) {
        setOrUpdateJsonLd('wwi-dynamic-jsonld', meta.schemaData);
      } else {
        removeJsonLd('wwi-dynamic-jsonld');
      }
    }
  }, [pathname, dataVersion]);

  return null;
}

export default SeoHead;
