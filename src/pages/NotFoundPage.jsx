import React from 'react';
import { motion } from 'framer-motion';
import { SubdomainLink } from '../components/common/SubdomainLink';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md text-center"
      >
        <h1 className="text-8xl font-bold text-foreground tracking-tight">404</h1>
        <h2 className="mt-4 text-2xl font-semibold">Page not found</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <SubdomainLink
          subdomain="main"
          to="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Back to Home
        </SubdomainLink>
      </motion.div>
    </div>
  );
}

export default NotFoundPage;
