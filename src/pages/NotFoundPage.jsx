import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  Home,
  Globe,
  Smartphone,
  Sparkles,
  BookOpen,
  Briefcase,
  Headphones,
  ArrowUpRight
} from 'lucide-react';
import { SubdomainLink } from '../components/common/SubdomainLink';

const quickPortals = [
  {
    title: 'Web Services',
    desc: 'Custom full-stack & React apps',
    subdomain: 'web',
    to: '/',
    icon: Globe
  },
  {
    title: 'App Development',
    desc: 'Android, Flutter & cross-platform',
    subdomain: 'android',
    to: '/',
    icon: Smartphone
  },
  {
    title: 'Events & Hackathons',
    desc: 'Promptwars X WWI & community',
    subdomain: 'events',
    to: '/',
    icon: Sparkles
  },
  {
    title: 'Tech Blog',
    desc: 'Engineering guides & articles',
    subdomain: 'blog',
    to: '/',
    icon: BookOpen
  },
  {
    title: 'Careers',
    desc: 'Open roles & internships',
    subdomain: 'careers',
    to: '/',
    icon: Briefcase
  },
  {
    title: 'Support Desk',
    desc: '24/7 technical assistance',
    subdomain: 'support',
    to: '/',
    icon: Headphones
  }
];

function applyNoIndexHead() {
  if (typeof document === 'undefined') return;
  document.title = '404 — Page Not Found | Work Wizards Innovations';

  const ensureMeta = (name, content) => {
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  ensureMeta('robots', 'noindex, nofollow, noarchive');
  ensureMeta('googlebot', 'noindex, nofollow, noarchive');

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.remove();

  const jsonLd = document.getElementById('wwi-dynamic-jsonld');
  if (jsonLd) jsonLd.remove();
}

export function NotFoundPage({
  title = 'Page Not Found',
  description = "The page you're looking for doesn't exist, was moved, or the URL may have a typo.",
  backSubdomain = 'main',
  backTo = '/',
  backLabel = 'Back to Main Website'
}) {
  const location = useLocation();

  useEffect(() => {
    applyNoIndexHead();
  }, [location.pathname]);

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <section className="min-h-[82vh] flex items-center justify-center px-4 sm:px-6 pt-28 pb-16 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-4xl mx-auto"
      >
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 md:p-12 text-center shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <Compass className="w-3.5 h-3.5 text-foreground" />
            Error 404 • Route Not Found
          </div>

          <div
            style={{ fontWeight: 800, letterSpacing: '-0.04em' }}
            className="mt-5 text-7xl sm:text-8xl md:text-9xl font-extrabold text-foreground leading-none select-none"
          >
            404
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {title}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {description}
          </p>

          {location.pathname && location.pathname !== '/' && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-muted-foreground max-w-full overflow-hidden">
              <span className="shrink-0 font-medium">Requested path:</span>
              <code className="font-mono text-foreground truncate">{location.pathname}</code>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <SubdomainLink
              subdomain={backSubdomain}
              to={backTo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background px-6 py-3 text-sm font-semibold hover:opacity-90 transition"
            >
              <Home className="w-4 h-4" /> {backLabel}
            </SubdomainLink>
            <button
              type="button"
              onClick={handleGoBack}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground hover:bg-secondary transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Go Back
            </button>
          </div>
        </div>

        {/* Helpful WWI Portals */}
        <div className="mt-8">
          <div className="text-center mb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Explore Work Wizards Innovations Portals
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {quickPortals.map((portal) => {
              const Icon = portal.icon;
              return (
                <SubdomainLink
                  key={portal.title}
                  subdomain={portal.subdomain}
                  to={portal.to}
                  className="group flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 hover:border-foreground/40 transition-all"
                >
                  <div className="w-9 h-9 rounded-xl bg-secondary border border-border grid place-items-center shrink-0">
                    <Icon className="w-4 h-4 text-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">{portal.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{portal.desc}</p>
                  </div>
                </SubdomainLink>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default NotFoundPage;
