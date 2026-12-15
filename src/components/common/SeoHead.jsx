import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getCurrentSubdomain, SUBDOMAINS, CANONICAL_ORIGIN } from '../../utils/subdomains';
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

function getMainOrigin() {
  if (typeof window !== 'undefined' && window.location.hostname.toLowerCase() === 'wwi.org.in') {
    return CANONICAL_ORIGIN;
  }
  return 'https://www.wwi.org.in';
}

const GLOBAL_DEFAULT_KEYWORDS =
  'WWI, Work Wizards Innovations, work wizards inovations, tech startup in AP, tech startup, startup, Web development, App development, Hackathons, promptwars X wwi, Promptwars, Andhra Pradesh tech startups, software company AP, web developement, app developemnt, Promptwars hackathon, Work Wizards';

const SITELINK_PORTALS = [
  {
    name: 'Web Development Services',
    description: 'Custom web application engineering, React runtimes, and scalable cloud architectures by Work Wizards Innovations.',
    url: 'https://web.wwi.org.in/'
  },
  {
    name: 'Mobile App Development',
    description: 'Native Android and cross-platform mobile apps with Kotlin, Flutter, and React Native by WWI.',
    url: 'https://android.wwi.org.in/'
  },
  {
    name: 'Hackathons & Events',
    description: 'Promptwars X WWI flagship AI hackathons, coding competitions, and developer alliances.',
    url: 'https://events.wwi.org.in/'
  },
  {
    name: 'Tech Blog & Articles',
    description: 'Engineering guides, AI insights, and product updates from Work Wizards Innovations.',
    url: 'https://blog.wwi.org.in/'
  },
  {
    name: 'Our Products',
    description: 'Homegrown AI and productivity platforms including Viadocs and KNOWRA built by WWI.',
    url: 'https://www.wwi.org.in/products'
  },
  {
    name: 'About Work Wizards Innovations',
    description: 'Mission, leadership team, and partner ecosystem behind WWI in Andhra Pradesh.',
    url: 'https://aboutus.wwi.org.in/'
  },
  {
    name: 'Careers at WWI',
    description: 'Open software engineering roles, remote opportunities, and internships at Work Wizards Innovations.',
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
    name: 'Customer Support Desk',
    description: '24/7 AI support assistant and direct engineering helpline for WWI clients.',
    url: 'https://support.wwi.org.in/'
  },
  {
    name: 'Developer Community',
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
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    const mainOrigin = getMainOrigin();

    let title = 'Work Wizards Innovations (WWI) — Tech Startup in AP | Web & App Development';
    let description =
      'Work Wizards Innovations (WWI) is a leading tech startup in AP (Andhra Pradesh), delivering modern web development, mobile app development, AI solutions, and national hackathons like Promptwars X WWI.';
    let canonicalUrl = `${mainOrigin}${cleanPath}`;
    let siteName = 'Work Wizards Innovations (WWI)';
    let keywords = GLOBAL_DEFAULT_KEYWORDS;
    let ogImage = `${mainOrigin}/assets/logo.svg`;
    let schemaData = null;
    let isNoIndex = false;

    if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/dashboard')) {
      isNoIndex = true;
      title = 'Admin Portal — Work Wizards Innovations';
      description = 'Internal administration portal for Work Wizards Innovations.';
    } else if (subdomainKey === 'unknown') {
      isNoIndex = true;
      title = '404 — Subdomain Not Found | Work Wizards Innovations';
      description = 'The requested subdomain is not configured or does not exist.';
    } else if (subdomainKey !== 'main' && SUBDOMAINS[subdomainKey]) {
      const config = SUBDOMAINS[subdomainKey];
      siteName = `Work Wizards Innovations | ${config.sectionName}`;
      canonicalUrl = `https://${config.host}${cleanPath}`;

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
        cleanPath === '/' ||
        cleanPath === '/index.html' ||
        (subdomainAliases[subdomainKey] && subdomainAliases[subdomainKey].includes(cleanPath));

      if (subdomainKey !== 'careers' && subdomainKey !== 'blog' && !isRootOrAlias) {
        isNoIndex = true;
        title = '404 — Page Not Found | Work Wizards Innovations';
        description = 'The page you are looking for does not exist or has been moved.';
      } else {
        if (isRootOrAlias) {
          canonicalUrl = `https://${config.host}/`;
        }

        switch (subdomainKey) {
          case 'web':
            title = 'Web Development Services — Work Wizards Innovations (WWI)';
            description =
              'Full-stack custom web development, modern React runtimes, and performant cloud architectures engineered by Work Wizards Innovations (WWI), tech startup in AP.';
            keywords =
              'Web development, web developement, custom web development, React js, website development company, full stack web development, Work Wizards Innovations, WWI, tech startup in AP';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Service',
                  name: 'Web Development Services',
                  url: 'https://web.wwi.org.in/',
                  provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  serviceType: 'Custom Web Development, Full-Stack Engineering, Cloud Architecture',
                  areaServed: 'Worldwide'
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'Web Services', url: 'https://web.wwi.org.in/' }
                ])
              ]
            };
            break;

          case 'android':
            title = 'Mobile App Development (Android & iOS) — Work Wizards Innovations (WWI)';
            description =
              'High-performance native Android and cross-platform mobile app development with Kotlin, Flutter, and React Native by Work Wizards Innovations.';
            keywords =
              'App development, App developemnt, mobile app development, Android app development, Flutter app development, mobile applications, WWI, Work Wizards Innovations, tech startup in AP';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Service',
                  name: 'Mobile App Development Services',
                  url: 'https://android.wwi.org.in/',
                  provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  serviceType: 'Native Android Development, Flutter, React Native Cross-Platform',
                  areaServed: 'Worldwide'
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'App Development', url: 'https://android.wwi.org.in/' }
                ])
              ]
            };
            break;

          case 'maintenance':
            title = 'Website Maintenance & Tech Support SLAs — Work Wizards Innovations (WWI)';
            description =
              '24/7 uptime monitoring, security patching, SLA guarantees, and enterprise maintenance plans by Work Wizards Innovations.';
            keywords = 'Website maintenance, tech support, SLA guarantees, security patching, WWI, Work Wizards Innovations';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Service',
                  name: 'Website Maintenance & Tech Support',
                  url: 'https://maintenance.wwi.org.in/',
                  provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` }
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'Maintenance & Support', url: 'https://maintenance.wwi.org.in/' }
                ])
              ]
            };
            break;

          case 'socialsphere':
            title = 'The SocialSphere — Digital Growth & Social Media by WWI';
            description =
              'Full-scale digital marketing, social media branding, content creation, and growth strategies by Work Wizards Innovations.';
            keywords = 'Social media management, digital marketing, AI content creation, The SocialSphere, Work Wizards Innovations';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Service',
                  name: 'The SocialSphere Digital Growth',
                  url: 'https://socialsphere.wwi.org.in/',
                  provider: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` }
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'The SocialSphere', url: 'https://socialsphere.wwi.org.in/' }
                ])
              ]
            };
            break;

          case 'careers':
            if (cleanPath === '/' || cleanPath === '/careers' || cleanPath === '/index.html') {
              canonicalUrl = 'https://careers.wwi.org.in/';
              title = 'Careers & Job Openings — Work Wizards Innovations (WWI)';
              description =
                'Explore open engineering roles, remote opportunities, and developer internships at Work Wizards Innovations, tech startup in AP.';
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
                    { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                    { name: 'Careers', url: 'https://careers.wwi.org.in/' }
                  ])
                ]
              };
            } else if (cleanPath === '/apply' || cleanPath === '/careers/apply') {
              canonicalUrl = 'https://careers.wwi.org.in/apply';
              title = 'Job Application — Work Wizards Innovations Careers';
              description =
                'Submit your application and resume for engineering and design roles at Work Wizards Innovations.';
              keywords = 'Apply to WWI, tech jobs AP, software engineering application, Work Wizards Innovations careers';
              schemaData = buildBreadcrumbs(
                [
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'Careers', url: 'https://careers.wwi.org.in/' },
                  { name: 'Apply', url: 'https://careers.wwi.org.in/apply' }
                ],
                true
              );
            } else {
              const cleanJobId = cleanPath.replace(/^\/careers\//, '').replace(/^\//, '').replace(/\/apply$/, '');
              const isApplySub = cleanPath.endsWith('/apply');
              const job = getJobById(cleanJobId);
              if (job) {
                canonicalUrl = `https://careers.wwi.org.in/${job.id}${isApplySub ? '/apply' : ''}`;
                title = `${isApplySub ? 'Apply: ' : ''}${job.title} — Work Wizards Innovations Careers`;
                description = job.shortDescription || description;
                keywords = `${job.title}, WWI jobs, tech careers AP, software engineering hiring, Work Wizards Innovations`;
                schemaData = {
                  '@context': 'https://schema.org',
                  '@graph': [
                    {
                      '@type': 'JobPosting',
                      title: job.title,
                      description: job.description || job.shortDescription,
                      hiringOrganization: {
                        '@type': 'Organization',
                        name: 'Work Wizards Innovations',
                        sameAs: `${mainOrigin}/`
                      },
                      jobLocationType: 'TELECOMMUTE',
                      employmentType: 'FULL_TIME'
                    },
                    buildBreadcrumbs([
                      { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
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
              'Get in touch with Work Wizards Innovations (WWI) for web development, app development, hackathons, and tech partnerships.';
            keywords =
              'Contact Work Wizards Innovations, WWI contact, tech startup AP contact, hire web developers, hire app developers';
            schemaData = {
              '@context': 'https://schema.org',
              '@graph': [
                { '@type': 'ContactPage', name: 'Contact Work Wizards Innovations', url: 'https://contact.wwi.org.in/' },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                  { name: 'Contact Us', url: 'https://contact.wwi.org.in/' }
                ])
              ]
            };
            break;

          case 'support':
            title = 'Customer & Technical Support Helpdesk — Work Wizards Innovations (WWI)';
            description =
              '24/7 intelligent AI support assistant, engineer helpline (+91 96181 31779), and mission-critical SLAs.';
            keywords = 'WWI support, technical support, customer care, Work Wizards Innovations helpline';
            schemaData = buildBreadcrumbs(
              [
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Support', url: 'https://support.wwi.org.in/' }
              ],
              true
            );
            break;

          case 'events':
            title = 'Events & Hackathons — Promptwars X WWI | Work Wizards Innovations';
            description =
              'Promptwars X WWI, national developer hackathons, and technology alliances with Google for Developers, Hack2skill, and KIET Group.';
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
                  organizer: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` }
                },
                buildBreadcrumbs([
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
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
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Community', url: 'https://community.wwi.org.in/' }
              ],
              true
            );
            break;

          case 'blog':
            if (cleanPath === '/' || cleanPath === '/blogs' || cleanPath === '/index.html') {
              canonicalUrl = 'https://blog.wwi.org.in/';
              title = 'Tech Blog & Engineering Insights — Work Wizards Innovations (WWI)';
              description =
                'Articles, engineering patterns, and product updates from the builders at Work Wizards Innovations.';
              keywords =
                'WWI blog, tech blog, web development articles, app development guides, tech startup in AP, Work Wizards Innovations';
              schemaData = {
                '@context': 'https://schema.org',
                '@graph': [
                  { '@type': 'Blog', name: 'Work Wizards Innovations Tech Blog', url: 'https://blog.wwi.org.in/', description },
                  buildBreadcrumbs([
                    { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                    { name: 'Tech Blog', url: 'https://blog.wwi.org.in/' }
                  ])
                ]
              };
            } else {
              const slug = cleanPath.replace(/^\/blogs\//, '').replace(/^\//, '');
              const post = getBlogBySlug(slug);
              if (post) {
                canonicalUrl = `https://blog.wwi.org.in/${post.slug || slug}`;
                title = `${post.title} — Work Wizards Innovations (WWI)`;
                description = post.shortDescription || description;
                keywords = `${post.category || 'Technology'}, ${post.title}, WWI blog, tech startup in AP, web development, app development, Work Wizards Innovations`;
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
                        logo: { '@type': 'ImageObject', url: `${mainOrigin}/assets/logo.svg` }
                      }
                    },
                    buildBreadcrumbs([
                      { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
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
            title = 'About Us — Work Wizards Innovations (WWI) | Tech Startup in AP';
            description =
              'Discover the mission, philosophy, and executive leadership behind Work Wizards Innovations Pvt Ltd, a pioneering tech startup in Andhra Pradesh.';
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
                  { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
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
      // Primary main domain routes (www.wwi.org.in / wwi.org.in)
      const mainAliasCanonical = {
        '/index.html': '/',
        '/aboutus': '/about',
        '/services': '/services/web',
        '/services/web-services': '/services/web',
        '/services/app-development': '/services/app',
        '/services/maintenance-support': '/services/maintenance',
        '/privacy-policy': '/privacy',
        '/terms-of-service': '/terms'
      };
      const resolvedPath = mainAliasCanonical[cleanPath] || cleanPath;
      canonicalUrl = `${mainOrigin}${resolvedPath}`;

      const mainMetadata = {
        '/': {
          title: 'Work Wizards Innovations (WWI) — Tech Startup in AP | Web & App Development',
          description:
            'Work Wizards Innovations (WWI) is a premier tech startup in AP (Andhra Pradesh), delivering modern web development, mobile app development, AI solutions, and national hackathons like Promptwars X WWI.',
          keywords:
            'WWI, Work Wizards Innovations, work wizards inovations, tech startup in AP, tech startup, startup, Web development, App development, Hackathons, promptwars X wwi, Promptwars, Andhra Pradesh tech startups, software company in AP'
        },
        '/about': {
          title: 'About Us — Work Wizards Innovations (WWI) | Tech Startup in AP',
          description:
            'Learn about Work Wizards Innovations (WWI), our visionary leadership, and our journey as a leading tech startup in Andhra Pradesh (AP), India.',
          keywords:
            'About Work Wizards Innovations, WWI, tech startup in AP, Govinda Sai Ram, AP startup, software engineering Andhra Pradesh, Work Wizards'
        },
        '/products': {
          title: 'Our Products — Work Wizards Innovations (WWI)',
          description: 'Explore homegrown digital platforms and productivity tools developed by Work Wizards Innovations.',
          keywords: 'WWI products, software platforms, AI platforms, Viadocs, KNOWRA, Work Wizards Innovations'
        },
        '/services/web': {
          title: 'Web Development Services — Work Wizards Innovations (WWI)',
          description:
            'Full-stack custom web development, high-performance React architectures, and cloud solutions engineered by WWI, a leading tech startup in AP.',
          keywords:
            'Web development, Web developement, custom web development, React js, website development company, full stack web development, Work Wizards Innovations, WWI, tech startup in AP'
        },
        '/services/app': {
          title: 'Mobile App Development (Android & iOS) — Work Wizards Innovations (WWI)',
          description:
            'Native Android and cross-platform mobile app development with Kotlin, Flutter, and React Native by Work Wizards Innovations.',
          keywords:
            'App development, App developemnt, mobile app development, Android app development, Flutter app development, mobile applications, WWI, Work Wizards Innovations, tech startup in AP'
        },
        '/services/maintenance': {
          title: 'Website Maintenance & Tech Support — Work Wizards Innovations (WWI)',
          description:
            '24/7 uptime monitoring, security updates, SLA management, and ongoing technical support for your digital assets.',
          keywords: 'Website maintenance, technical support, server maintenance, SLA support, Work Wizards Innovations'
        },
        '/services/social-sphere': {
          title: 'The Social Sphere — Digital Growth & Social Branding | WWI',
          description: 'AI-assisted digital marketing, creative social media strategies, and content scaling by Work Wizards Innovations.',
          keywords: 'The Social Sphere, digital marketing, social media marketing, content creation, Work Wizards Innovations'
        },
        '/blogs': {
          title: 'Tech Blog & Articles — Work Wizards Innovations (WWI)',
          description:
            'Read expert engineering articles on web development, mobile apps, AI hackathons, and tech startups in AP from Work Wizards Innovations.',
          keywords: 'WWI blog, tech blog, web development articles, app development blog, tech startup in AP, Work Wizards Innovations'
        },
        '/careers': {
          title: 'Careers & Job Openings — Work Wizards Innovations (WWI)',
          description:
            'Explore engineering roles, internships, and tech opportunities at Work Wizards Innovations, a premier tech startup in AP.',
          keywords: 'WWI careers, tech startup jobs AP, web developer jobs, software engineer jobs, Work Wizards Innovations hiring'
        },
        '/careers/apply': {
          title: 'Apply for Career Roles — Work Wizards Innovations (WWI)',
          description: 'Submit your resume and job application to join Work Wizards Innovations as a software engineer or designer.',
          keywords: 'Job application, tech careers, software jobs AP, Work Wizards Innovations'
        },
        '/contact': {
          title: 'Contact Us — Work Wizards Innovations (WWI)',
          description:
            'Get in touch with Work Wizards Innovations (WWI) for web development, app development, hackathons, and tech partnerships.',
          keywords:
            'Contact Work Wizards Innovations, WWI contact, tech startup AP contact, hire web developers, hire app developers'
        },
        '/support': {
          title: 'Customer & Technical Support — Work Wizards Innovations (WWI)',
          description: '24/7 AI-assisted technical support, engineering helpline (+91 96181 31779), and mission-critical SLAs by WWI.',
          keywords: 'WWI support, technical support, website maintenance support, Work Wizards Innovations'
        },
        '/community': {
          title: 'Developer Community — Work Wizards Innovations (WWI)',
          description: 'Join 1,500+ builders, student innovators, and engineering mentors across India with Work Wizards Innovations.',
          keywords: 'WWI community, developer community AP, student developers, hackathon community, Work Wizards Innovations'
        },
        '/events': {
          title: 'Events & Hackathons — Promptwars X WWI | Work Wizards Innovations',
          description:
            'Promptwars X WWI and flagship developer hackathons organized by Work Wizards Innovations with Google for Developers and Hack2skill.',
          keywords:
            'Hackathons, Hackthons promptwars X wwi, promptwars X wwi, Promptwars, developer hackathons, AI hackathon, coding competitions, Work Wizards Innovations, WWI'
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
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                name: 'Work Wizards Innovations',
                alternateName: ['WWI', 'Work Wizards', 'Work Wizards Innovations Pvt Ltd'],
                url: `${mainOrigin}/`,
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
        } else if (resolvedPath === '/events') {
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
                organizer: { '@type': 'Organization', name: 'Work Wizards Innovations', url: `${mainOrigin}/` }
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Events & Hackathons', url: `${mainOrigin}/events` }
              ])
            ]
          };
        } else if (resolvedPath === '/services/web') {
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Web Development Services',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations' },
                serviceType: 'Custom Web Development, React Runtimes, Full-Stack Architecture'
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Web Development', url: `${mainOrigin}/services/web` }
              ])
            ]
          };
        } else if (resolvedPath === '/services/app') {
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Mobile App Development Services',
                provider: { '@type': 'Organization', name: 'Work Wizards Innovations' },
                serviceType: 'Native Android Development, Flutter, React Native Cross-Platform'
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'App Development', url: `${mainOrigin}/services/app` }
              ])
            ]
          };
        } else {
          const crumbLabel = title.split(' — ')[0];
          schemaData = buildBreadcrumbs(
            [
              { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
              { name: crumbLabel, url: canonicalUrl }
            ],
            true
          );
        }
      } else if (cleanPath.startsWith('/careers/')) {
        const cleanJobId = cleanPath.replace(/^\/careers\//, '').replace(/\/apply$/, '');
        const job = getJobById(cleanJobId);
        if (job) {
          title = `${job.title} — Work Wizards Innovations Careers`;
          description = job.shortDescription || description;
          keywords = `${job.title}, WWI careers, tech jobs AP, Work Wizards Innovations hiring`;
          schemaData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'JobPosting',
                title: job.title,
                description: job.description || job.shortDescription,
                hiringOrganization: {
                  '@type': 'Organization',
                  name: 'Work Wizards Innovations',
                  sameAs: `${mainOrigin}/`
                },
                jobLocationType: 'TELECOMMUTE',
                employmentType: 'FULL_TIME'
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Careers', url: `${mainOrigin}/careers` },
                { name: job.title, url: canonicalUrl }
              ])
            ]
          };
        } else {
          isNoIndex = true;
          title = '404 — Role Not Found | Work Wizards Innovations';
          description = 'The job opening you are looking for is no longer active or does not exist.';
        }
      } else if (cleanPath.startsWith('/blogs/')) {
        const slug = cleanPath.replace(/^\/blogs\//, '');
        const post = getBlogBySlug(slug);
        if (post) {
          title = `${post.title} — Work Wizards Innovations (WWI)`;
          description = post.shortDescription || description;
          keywords = `${post.category || 'Technology'}, ${post.title}, WWI blog, tech startup in AP, web development, app development, Work Wizards Innovations`;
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
                  logo: { '@type': 'ImageObject', url: `${mainOrigin}/assets/logo.svg` }
                }
              },
              buildBreadcrumbs([
                { name: 'Work Wizards Innovations', url: `${mainOrigin}/` },
                { name: 'Tech Blog', url: `${mainOrigin}/blogs` },
                { name: post.title, url: canonicalUrl }
              ])
            ]
          };
        } else {
          isNoIndex = true;
          title = '404 — Article Not Found | Work Wizards Innovations';
          description = 'The article you are looking for does not exist or has been removed.';
        }
      } else {
        isNoIndex = true;
        title = '404 — Page Not Found | Work Wizards Innovations';
        description = 'The page you are looking for does not exist or has been moved.';
      }
    }

    // Apply document title & basic meta
    document.title = title;
    setOrUpdateMeta('meta[name="description"]', 'content', description);
    setOrUpdateMeta('meta[name="keywords"]', 'content', keywords);
    setOrUpdateMeta('meta[name="author"]', 'content', 'Work Wizards Innovations');
    setOrUpdateMeta('meta[name="geo.region"]', 'content', 'IN-AP');
    setOrUpdateMeta('meta[name="geo.placename"]', 'content', 'Andhra Pradesh, India');

    if (isNoIndex) {
      // Strictly prevent 404, unknown subdomain, and admin routes from appearing in search results
      setOrUpdateMeta('meta[name="robots"]', 'content', 'noindex, nofollow, noarchive');
      setOrUpdateMeta('meta[name="googlebot"]', 'content', 'noindex, nofollow, noarchive');
      removeLink('canonical');
      removeJsonLd('wwi-dynamic-jsonld');
    } else {
      setOrUpdateMeta('meta[name="robots"]', 'content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setOrUpdateMeta('meta[name="googlebot"]', 'content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

      // Open Graph
      setOrUpdateMeta('meta[property="og:title"]', 'content', title);
      setOrUpdateMeta('meta[property="og:description"]', 'content', description);
      setOrUpdateMeta('meta[property="og:url"]', 'content', canonicalUrl);
      setOrUpdateMeta('meta[property="og:site_name"]', 'content', siteName);
      setOrUpdateMeta('meta[property="og:image"]', 'content', ogImage);

      // Twitter Card
      setOrUpdateMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
      setOrUpdateMeta('meta[name="twitter:site"]', 'content', '@workwizards26');
      setOrUpdateMeta('meta[name="twitter:title"]', 'content', title);
      setOrUpdateMeta('meta[name="twitter:description"]', 'content', description);
      setOrUpdateMeta('meta[name="twitter:image"]', 'content', ogImage);

      // Canonical Link
      setOrUpdateLink('canonical', canonicalUrl);

      // Dynamic JSON-LD Structured Data
      if (schemaData) {
        setOrUpdateJsonLd('wwi-dynamic-jsonld', schemaData);
      } else {
        removeJsonLd('wwi-dynamic-jsonld');
      }
    }
  }, [pathname, dataVersion]);

  return null;
}

export default SeoHead;
