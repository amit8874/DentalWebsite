import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defaultSiteConfig, defaultTreatments } from '../src/data/defaultSiteConfig.js';
import { blogsData } from '../src/data/blogsData.js';
import {
  getPageSeoMeta,
  injectSeoIntoHtml,
  injectPageContent,
  generateSitemapXml
} from '../src/utils/seoMeta.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const baseHtmlPath = path.join(DIST_DIR, 'index.html');
if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');

const routesToPrerender = [
  { routePath: '/', page: 'home' },
  { routePath: '/about', page: 'about' },
  { routePath: '/services', page: 'services' },
  { routePath: '/gallery', page: 'gallery' },
  { routePath: '/testimonials', page: 'testimonials' },
  { routePath: '/blog', page: 'blog' },
  { routePath: '/contact', page: 'contact' },
  { routePath: '/thank-you', page: 'thank-you' },
  { routePath: '/admin', page: 'admin' },
  { routePath: '/404.html', page: 'not-found' },
  ...defaultTreatments
    .filter((t) => t?.id && t.isActive !== false)
    .map((t) => ({
      routePath: `/treatment/${t.id}`,
      page: 'treatment',
      serviceId: t.id
    })),
  ...blogsData
    .filter((b) => b?.id && b.status !== 'draft')
    .map((b) => ({
      routePath: `/blog/${b.id}`,
      page: 'blog',
      blogId: b.id
    }))
];

let count = 0;
for (const r of routesToPrerender) {
  const meta = getPageSeoMeta({
    page: r.page,
    serviceId: r.serviceId || null,
    blogId: r.blogId || null,
    siteConfig: defaultSiteConfig,
    treatments: defaultTreatments,
    blogs: blogsData
  });

  const html = injectPageContent(injectSeoIntoHtml(baseHtml, meta), {
    ...r,
    siteConfig: defaultSiteConfig,
    treatments: defaultTreatments,
    blogs: blogsData
  });
  const targetFile =
    r.routePath === '/'
      ? path.join(DIST_DIR, 'index.html')
      : r.page === 'not-found'
        ? path.join(DIST_DIR, '404.html')
        : path.join(DIST_DIR, r.routePath.slice(1), 'index.html');

  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.writeFileSync(targetFile, html, 'utf-8');
  count += 1;
}

const sitemapXml = generateSitemapXml({
  treatments: defaultTreatments,
  blogs: blogsData
});
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

console.log(`✓ Pre-rendered SEO HTML for ${count} routes and updated sitemap.xml`);
