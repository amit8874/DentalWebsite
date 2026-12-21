import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, getSiteConfig, listCollection } from './db/store.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import { createClinicChatRouter } from './routes/clinicChat.js';
import adminRoutes from './routes/admin.js';
import { resolveRoute } from '../src/utils/routing.js';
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
const PUBLIC_UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');

const app = express();
const PORT = Number(process.env.PORT || 5050);

app.use('/api/public/clinic-chat', createClinicChatRouter());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Never cache API JSON responses (prevents 304 stale reads on admin/public endpoints)
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
});

if (fs.existsSync(PUBLIC_UPLOADS_DIR)) {
  app.use('/uploads', express.static(PUBLIC_UPLOADS_DIR));
}

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Canonical redirect: /home -> /
app.get(['/home', '/home/'], (req, res) => {
  res.redirect(301, '/' + req.originalUrl.slice(req.path.length));
});

// Dynamic XML sitemap reflecting live active treatments and published blogs
app.get('/sitemap.xml', async (req, res) => {
  try {
    const [treatments, blogs] = await Promise.all([
      listCollection('treatments', { isActive: true }),
      listCollection('blogs', { status: 'published' })
    ]);
    const xml = generateSitemapXml({ treatments, blogs });
    res.type('application/xml').send(xml);
  } catch {
    const staticSitemap = path.join(DIST_DIR, 'sitemap.xml');
    if (fs.existsSync(staticSitemap)) {
      res.type('application/xml').sendFile(staticSitemap);
    } else {
      res.status(404).end();
    }
  }
});

// Serve built React app in production with per-route SEO meta injection
if (fs.existsSync(DIST_DIR)) {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  const indexTemplate = fs.existsSync(indexHtmlPath)
    ? fs.readFileSync(indexHtmlPath, 'utf-8')
    : null;

  app.get('/404.html', (req, res) => res.status(404).sendFile(path.join(DIST_DIR, '404.html')));
  app.use(express.static(DIST_DIR, { index: false, redirect: false }));

  app.get(/^(?!\/api).*/, async (req, res) => {
    if (!indexTemplate) {
      return res.status(404).send('Frontend build not found. Run npm run build.');
    }

    try {
      const [siteConfig, treatments, blogs] = await Promise.all([
        getSiteConfig().catch(() => null),
        listCollection('treatments', { isActive: true }),
        listCollection('blogs', { status: 'published' })
      ]);

      const treatmentsMap = Object.create(null);
      for (const t of treatments) {
        if (t?.id) treatmentsMap[t.id] = t;
      }

      const resolved = resolveRoute(req.path, '', treatmentsMap, blogs);
      if (resolved.redirectPath && resolved.redirectPath !== req.path) {
        return res.redirect(301, resolved.redirectPath + req.originalUrl.slice(req.path.length));
      }

      const meta = getPageSeoMeta({
        page: resolved.page,
        serviceId: resolved.serviceId,
        blogId: resolved.blogId,
        siteConfig,
        treatments,
        blogs
      });

      const html = injectPageContent(injectSeoIntoHtml(indexTemplate, meta), {
        ...resolved,
        siteConfig,
        treatments,
        blogs
      });
      res.status(resolved.page === 'not-found' ? 404 : 200).type('html').send(html);
    } catch (err) {
      console.error('Failed to render dental page:', err.message);
      res.status(503).set('Retry-After', '60').send('The clinic website is temporarily unavailable.');
    }
  });
}

async function start() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`✓ Dental Clinic API & Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
