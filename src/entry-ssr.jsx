import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';
import { setSsrSubdomain } from './utils/subdomains';
import { resolveSeoMetadata } from './components/common/SeoHead';

export function renderRoute(subdomainKey, pathname = '/') {
  setSsrSubdomain(subdomainKey);
  try {
    const html = renderToString(
      <React.StrictMode>
        <StaticRouter location={pathname}>
          <App />
        </StaticRouter>
      </React.StrictMode>
    );
    const meta = resolveSeoMetadata(subdomainKey, pathname);
    return { html, meta };
  } finally {
    setSsrSubdomain(null);
  }
}
