import React from 'react';
import { SubdomainLink } from '../components/common/SubdomainLink';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Globe,
  Smartphone,
  Wrench,
  Package,
  ShieldCheck,
  Brain,
  HeartHandshake,
  Zap,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Phone,
  Mail,
  BookOpen,
  Users,
  Headphones,
  Briefcase,
  Building2,
  ArrowUpRight
} from 'lucide-react';
import { Reveal } from '../components/common/Reveal';
import { ContactForm } from '../components/common/ContactForm';
import { homeServices, whyChooseUs } from '../data/servicesData';
import { companyData } from '../data/companyData';

const iconMap = {
  Globe,
  Smartphone,
  Wrench,
  Package,
  Sparkles,
  ShieldCheck,
  Brain,
  HeartHandshake,
  Zap
};

export function HomePage() {
  const contactLinks = [
    { icon: Linkedin, label: "LinkedIn", href: companyData.socialLinks.linkedin },
    { icon: Twitter, label: "X (Twitter)", href: companyData.socialLinks.twitter },
    { icon: Instagram, label: "Instagram", href: companyData.socialLinks.instagram },
    { icon: Facebook, label: "Facebook", href: companyData.socialLinks.facebook },
    { icon: Phone, label: "+91 96181 31779", href: "tel:+919618131779" },
    { icon: Mail, label: companyData.emails.official, href: `mailto:${companyData.emails.official}` }
  ];

  const domainDirectory = [
    {
      icon: Globe,
      title: "Web Development",
      domain: "web.wwi.org.in",
      desc: "Custom React, Next.js & scalable full-stack web engineering.",
      subdomain: "web",
      to: "/"
    },
    {
      icon: Smartphone,
      title: "App Development",
      domain: "android.wwi.org.in",
      desc: "Native Android, Kotlin, Flutter & cross-platform mobile apps.",
      subdomain: "android",
      to: "/"
    },
    {
      icon: Sparkles,
      title: "Events & Hackathons",
      domain: "events.wwi.org.in",
      desc: "Promptwars X WWI & flagship national developer hackathons.",
      subdomain: "events",
      to: "/"
    },
    {
      icon: BookOpen,
      title: "Tech Blog",
      domain: "blog.wwi.org.in",
      desc: "Engineering insights, AI guides & software architecture deep-dives.",
      subdomain: "blog",
      to: "/"
    },
    {
      icon: Package,
      title: "Our Products",
      domain: "www.wwi.org.in/products",
      desc: "Homegrown AI platforms including Viadocs and KNOWRA.",
      subdomain: "main",
      to: "/products"
    },
    {
      icon: Building2,
      title: "About Us",
      domain: "aboutus.wwi.org.in",
      desc: "Our story, mission, executive leadership & partner ecosystem.",
      subdomain: "aboutus",
      to: "/"
    },
    {
      icon: Briefcase,
      title: "Careers",
      domain: "careers.wwi.org.in",
      desc: "Open engineering roles, remote positions & student internships.",
      subdomain: "careers",
      to: "/"
    },
    {
      icon: Users,
      title: "Developer Community",
      domain: "community.wwi.org.in",
      desc: "1,500+ builders, student innovators & engineering mentors.",
      subdomain: "community",
      to: "/"
    },
    {
      icon: Wrench,
      title: "Maintenance & SLAs",
      domain: "maintenance.wwi.org.in",
      desc: "24/7 uptime monitoring, security patching & managed tech support.",
      subdomain: "maintenance",
      to: "/"
    },
    {
      icon: Sparkles,
      title: "The SocialSphere",
      domain: "socialsphere.wwi.org.in",
      desc: "AI-powered social media management, branding & digital growth.",
      subdomain: "socialsphere",
      to: "/"
    },
    {
      icon: Headphones,
      title: "Customer Support",
      domain: "support.wwi.org.in",
      desc: "24/7 intelligent helpdesk & direct engineer support portal.",
      subdomain: "support",
      to: "/"
    },
    {
      icon: Mail,
      title: "Contact Us",
      domain: "contact.wwi.org.in",
      desc: "Start a web, mobile, AI, or enterprise partnership conversation.",
      subdomain: "contact",
      to: "/"
    }
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-24 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto">
          {/* WWI Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-5 sm:mb-8"
          >
            <img
              src="/assets/logo.svg"
              alt="Work Wizards Innovations logo"
              className="w-24 sm:w-44 md:w-56 lg:w-64 h-auto max-w-full drop-shadow-sm transition-transform duration-300 hover:scale-105"
            />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{ fontWeight: 800, letterSpacing: "-0.03em" }}
            className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-foreground leading-[1.08] sm:leading-[1.02]"
          >
            Work Wizards<br />Innovations
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-3 sm:mt-6 text-sm sm:text-lg text-muted-foreground max-w-md sm:max-w-xl mx-auto leading-relaxed"
          >
            Engineering Scalable Web, Mobile &amp; AI Products for Modern Brands
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center max-w-xs sm:max-w-none mx-auto"
          >
            <a
              href="#services"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-foreground text-background rounded-full px-5 py-3 sm:py-2.5 text-sm font-medium hover:opacity-90 transition"
            >
              Explore Our Services <ArrowRight className="w-4 h-4" />
            </a>
            <SubdomainLink
              subdomain="contact"
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-border rounded-full px-5 py-3 sm:py-2.5 text-sm font-medium hover:bg-secondary transition"
            >
              Get In Touch
            </SubdomainLink>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-5 sm:mt-6 inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-muted-foreground border border-border rounded-full px-3.5 py-1.5 whitespace-nowrap max-w-full"
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Web • Mobile • AI &amp; Beyond</span>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="px-4 sm:px-6 py-12 sm:py-20 scroll-mt-14">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">Our Services</h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground">
              Comprehensive digital solutions designed to elevate your business
            </p>
          </Reveal>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {homeServices.map((service, idx) => {
              const IconComp = iconMap[service.iconName] || Globe;
              return (
                <Reveal key={service.title} delay={idx * 0.05}>
                  <SubdomainLink
                    subdomain={service.subdomain || 'main'}
                    to={service.to}
                    className="group block h-full p-5 sm:p-7 rounded-2xl bg-card border border-border hover:border-foreground/40 sm:hover:-translate-y-1 active:scale-[0.99] transition-all"
                  >
                    <div className="w-10 h-10 grid place-items-center rounded-xl bg-secondary border border-border">
                      <IconComp className="w-5 h-5 text-foreground" />
                    </div>
                    <h3 className="mt-4 sm:mt-5 font-semibold text-base sm:text-lg">{service.title}</h3>
                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {service.desc}
                    </p>
                    <span className="mt-4 sm:mt-5 inline-flex items-center gap-1 text-xs sm:text-sm font-medium group-hover:gap-2 transition-all">
                      Learn more <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </SubdomainLink>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 bg-surface">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">Why Choose Us</h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground">
              We deliver excellence through innovation, reliability, and unwavering commitment.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            {whyChooseUs.map((item, idx) => {
              const IconComp = iconMap[item.iconName] || Sparkles;
              return (
                <Reveal key={item.title} delay={idx * 0.05}>
                  <div className="p-5 sm:p-7 rounded-2xl bg-background border border-border h-full flex gap-4 sm:gap-5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 grid place-items-center rounded-xl bg-foreground text-background shrink-0">
                      <IconComp className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base">{item.title}</h3>
                      <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us Preview Section */}
      <section className="px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">About Us</h2>
          </Reveal>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <Reveal>
              <div className="p-5 sm:p-8 rounded-2xl bg-card border border-border h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold">Turning Ideas Into Digital Reality</h3>
                  <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    At Work Wizards Innovations (WWI), we are a modern product engineering startup dedicated to building scalable digital solutions that empower businesses and developers. Our core expertise spans full-stack web development, mobile app development, ongoing technical support, and flagship hackathons like Promptwars X WWI.
                  </p>
                </div>
                <div className="mt-5 sm:mt-6">
                  <SubdomainLink
                    subdomain="aboutus"
                    to="/"
                    className="inline-flex items-center gap-2 bg-foreground text-background rounded-full px-4 py-2 text-xs sm:text-sm font-medium"
                  >
                    Get there <ArrowRight className="w-4 h-4" />
                  </SubdomainLink>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:gap-6">
              <Reveal delay={0.1}>
                <div className="p-5 sm:p-7 rounded-2xl bg-card border border-border">
                  <h4 className="font-semibold text-sm sm:text-base">Our Mission</h4>
                  <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    To deliver cutting-edge digital solutions that drive innovation, efficiency, and growth for our clients and users.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="p-5 sm:p-7 rounded-2xl bg-card border border-border">
                  <h4 className="font-semibold text-sm sm:text-base">Our Vision</h4>
                  <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    To be the leading force in digital transformation, creating products and services that shape the future of technology.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Join Our Team Preview Section */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 bg-surface">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">Join Our Team</h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground">
              Be part of the next generation of digital innovators
            </p>
          </Reveal>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <Reveal>
              <div className="p-5 sm:p-7 rounded-2xl bg-background border border-border h-full">
                <Zap className="w-5 h-5 text-foreground" />
                <h3 className="mt-3 sm:mt-4 font-semibold text-base">Why Work With Us?</h3>
                <ul className="mt-3 sm:mt-4 space-y-2 text-xs sm:text-sm text-muted-foreground list-disc pl-5">
                  <li>Work on cutting-edge technologies</li>
                  <li>Flexible, remote-work options</li>
                  <li>Continuous learning opportunities</li>
                  <li>Collaborative team environment</li>
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="p-5 sm:p-7 rounded-2xl bg-background border border-border h-full flex flex-col justify-between">
                <div>
                  <Sparkles className="w-5 h-5 text-foreground" />
                  <h3 className="mt-3 sm:mt-4 font-semibold text-base">We're Hiring!</h3>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    We're always looking for talented individuals to join our growing team. Explore open positions and start your journey with us.
                  </p>
                </div>
                <div className="mt-5 sm:mt-6">
                  <SubdomainLink
                    subdomain="careers"
                    to="/"
                    className="inline-flex items-center gap-2 bg-foreground text-background rounded-full px-4 py-2 text-xs sm:text-sm font-medium"
                  >
                    Explore Careers at WWI <ArrowRight className="w-4 h-4" />
                  </SubdomainLink>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Transform Digital Presence CTA Banner */}
      <section className="px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-6xl mx-auto rounded-2xl sm:rounded-3xl bg-foreground text-background p-6 sm:p-12 md:p-16">
          <Reveal className="text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight">
              Ready to Transform Your Digital Presence?
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-background/70 max-w-xl mx-auto">
              Join forces with Work Wizards Innovations and bring your vision to life.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center max-w-xs sm:max-w-none mx-auto">
              <SubdomainLink
                subdomain="contact"
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-background text-foreground rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                Work With Us <ArrowRight className="w-4 h-4" />
              </SubdomainLink>
              <SubdomainLink
                subdomain="careers"
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center border border-background/30 rounded-full px-5 py-2.5 text-sm font-medium hover:bg-background/10 transition"
              >
                Join the Journey
              </SubdomainLink>
            </div>

            <div className="mt-8 sm:mt-12 grid grid-cols-2 gap-4 sm:gap-6 max-w-xl mx-auto pt-7 sm:pt-10 border-t border-background/15 text-center">
              <div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold">24/7</div>
                <div className="mt-1 text-[11px] sm:text-xs text-background/60">Support Available</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold">Strategic</div>
                <div className="mt-1 text-[11px] sm:text-xs text-background/60">Planning</div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WWI Domains & Ecosystem Directory */}
      <section aria-label="WWI Domains Directory" className="px-4 sm:px-6 py-12 sm:py-20 border-t border-border bg-surface">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">
              Explore WWI Portals
            </h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              Dedicated subdomains and specialized platforms across the Work Wizards Innovations ecosystem
            </p>
          </Reveal>

          <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {domainDirectory.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 0.03}>
                  <SubdomainLink
                    subdomain={item.subdomain}
                    to={item.to}
                    className="group flex items-start gap-3.5 h-full p-4 sm:p-5 rounded-2xl bg-background border border-border hover:border-foreground/40 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-secondary border border-border grid place-items-center shrink-0">
                      <IconComp className="w-4 h-4 text-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                          {item.title}
                        </h3>
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
                      </div>
                      <div className="text-[11px] font-mono text-muted-foreground mt-0.5 truncate">
                        {item.domain}
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </SubdomainLink>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="px-4 sm:px-6 py-12 sm:py-20 scroll-mt-14">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">Get In Touch</h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground">
              Have a project in mind? Let's discuss how we can help bring your ideas to life.
            </p>
          </Reveal>

          <Reveal>
            <div className="grid md:grid-cols-2 gap-5 sm:gap-8 items-start">
              <ContactForm />
              <div className="p-5 sm:p-7 rounded-2xl bg-card border border-border">
                <h3 className="font-semibold text-lg">Connect With Us</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Follow us on social media to stay updated with our latest innovations and products.
                </p>
                <ul className="mt-6 space-y-4 text-sm">
                  {contactLinks.map(({ icon: Icon, label, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 hover:text-foreground transition min-w-0"
                      >
                        <span className="w-9 h-9 grid place-items-center rounded-lg bg-foreground text-background group-hover:opacity-90 transition shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-medium break-all sm:break-normal">{label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export default HomePage;
