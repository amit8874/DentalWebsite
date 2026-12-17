import { blogTreatmentLinks } from '../data/blogTreatmentLinks.js';
import { localTreatmentCopy } from '../data/localTreatmentCopy.js';
import { getHeroImageUrl } from './heroImages.js';

export const SITE_ORIGIN = 'https://www.draditisdental.com';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/clinic_interior.png`;

const DEFAULT_HOME_TITLE =
  "Dr. Aditi's Dental & Maxillofacial Clinic | Premium Dentist & Implantologist Lucknow";
const DEFAULT_HOME_DESC =
  "Dr. Aditi's Dental & Maxillofacial Clinic is Lucknow's premier center for modern dentistry, implants, and maxillofacial prosthetics. Led by KGMU alumna Dr. Aditi Mishra, offering advanced crowns, veneers, full mouth reconstruction, and TMD management.";

export function toAbsoluteAssetUrl(url) {
  if (!url) return DEFAULT_OG_IMAGE;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Compute per-route SEO metadata shared by client, build-time prerenderer, and Express server.
 */
export function getPageSeoMeta({
  page = 'home',
  serviceId = null,
  blogId = null,
  siteConfig = null,
  treatments = [],
  blogs = []
} = {}) {
  const seoCfg = siteConfig?.seo || {};
  const homeTitle = seoCfg.siteTitle || DEFAULT_HOME_TITLE;
  const homeDesc = seoCfg.metaDescription || DEFAULT_HOME_DESC;

  if (page === 'treatment' && serviceId) {
    const treatment = treatments.find((t) => t.id === serviceId);
    if (treatment) {
      const local = localTreatmentCopy.get(serviceId);
      const title = local?.heading || `${treatment.name} in Gomti Nagar, Lucknow | Dr. Aditi's Dental Clinic`;
      const description =
        local?.description ||
        treatment.cardFullDesc ||
        treatment.hero?.subtitle ||
        treatment.cardShortDesc ||
        `Specialized ${treatment.name} by KGMU alumna Dr. Aditi Mishra in Gomti Nagar, Lucknow.`;
      return {
        title,
        description,
        canonicalUrl: `${SITE_ORIGIN}/treatment/${encodeURIComponent(treatment.id)}`,
        ogImage: toAbsoluteAssetUrl(treatment.hero?.image || treatment.cardImage),
        ogType: 'website',
        noindex: false
      };
    }
  }

  if (page === 'blog' && blogId) {
    const post = blogs.find((b) => b.id === blogId || b._id === blogId);
    if (post) {
      return {
        title: `${post.title} | Dr. Aditi's Dental Blog`,
        description:
          post.excerpt ||
          post.subtitle ||
          `Clinical dental insights by Dr. Aditi Mishra at Dr. Aditi's Dental & Maxillofacial Clinic, Lucknow.`,
        canonicalUrl: `${SITE_ORIGIN}/blog/${encodeURIComponent(post.id || post._id)}`,
        ogImage: toAbsoluteAssetUrl(post.image),
        ogType: 'article',
        noindex: false
      };
    }
  }

  const staticMeta = {
    'not-found': {
      title: 'Page not found | Dr. Aditi’s Dental Clinic',
      description: 'Browse available dental treatments or contact the clinic for help.',
      canonicalUrl: null,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: true
    },
    home: {
      title: homeTitle,
      description: homeDesc,
      canonicalUrl: `${SITE_ORIGIN}/`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: false
    },
    about: {
      title: "About Dr. Aditi Mishra (BDS, MDS KGMU) | Dr. Aditi's Dental Clinic Lucknow",
      description:
        "Meet Dr. Aditi Mishra, KGMU Lucknow alumna, Prosthodontist & Maxillofacial Implantologist in Gomti Nagar, Lucknow. Discover our clinical credentials and sterilization standards.",
      canonicalUrl: `${SITE_ORIGIN}/about`,
      ogImage: `${SITE_ORIGIN}/assets/about-section.jpeg`,
      ogType: 'website',
      noindex: false
    },
    services: {
      title: "Dental Treatments & Services in Gomti Nagar, Lucknow | Dr. Aditi's Dental Clinic",
      description:
        'Explore dental implants, painless single-visit root canal, clear aligners, braces, zirconia crowns, teeth whitening, and maxillofacial prosthetics in Lucknow.',
      canonicalUrl: `${SITE_ORIGIN}/services`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: false
    },
    gallery: {
      title: "Clinic Gallery & Smile Transformations | Dr. Aditi's Dental Clinic Lucknow",
      description:
        "Tour Dr. Aditi's Dental & Maxillofacial Clinic in Gomti Nagar, Lucknow. View clinical suites, microscopy setups, and patient smile transformations.",
      canonicalUrl: `${SITE_ORIGIN}/gallery`,
      ogImage: `${SITE_ORIGIN}/assets/gallery_facade.png`,
      ogType: 'website',
      noindex: false
    },
    testimonials: {
      title: "Patient Reviews & 5.0★ Testimonials | Dr. Aditi's Dental Clinic Lucknow",
      description:
        "Read verified 5-star patient testimonials and Google reviews for Dr. Aditi's Dental & Maxillofacial Clinic in Gomti Nagar, Lucknow.",
      canonicalUrl: `${SITE_ORIGIN}/testimonials`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: false
    },
    blog: {
      title: "Dental Blog & Clinical Case Studies | Dr. Aditi's Dental Clinic Lucknow",
      description:
        'Read clinical case studies, full-mouth rehabilitation walkthroughs, implant care guides, and oral health advice by Dr. Aditi Mishra (KGMU Lucknow).',
      canonicalUrl: `${SITE_ORIGIN}/blog`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: false
    },
    contact: {
      title: "Contact & Clinic Location in Gomti Nagar, Lucknow | Dr. Aditi's Dental Clinic",
      description:
        "Visit Dr. Aditi's Dental & Maxillofacial Clinic at 2/457, Vivek Khand 2, Gomti Nagar, Lucknow. Call +91 92084 30808 or book your appointment online.",
      canonicalUrl: `${SITE_ORIGIN}/contact`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: false
    },
    'thank-you': {
      title: "Appointment Request Received | Dr. Aditi's Dental & Maxillofacial Clinic",
      description:
        "Thank you for requesting an appointment at Dr. Aditi's Dental & Maxillofacial Clinic, Gomti Nagar, Lucknow.",
      canonicalUrl: `${SITE_ORIGIN}/thank-you`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: true
    },
    admin: {
      title: "Doctor Admin Panel | Dr. Aditi's Dental Clinic",
      description: "Clinic management portal for Dr. Aditi's Dental & Maxillofacial Clinic.",
      canonicalUrl: `${SITE_ORIGIN}/admin`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      noindex: true
    }
  };

  return staticMeta[page] || staticMeta.home;
}

function setMetaTag(selector, attrName, attrVal, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Update browser <title>, meta description, canonical link, robots, and social tags on navigation.
 */
export function applySeoMetaToDocument(meta) {
  if (typeof document === 'undefined' || !meta) return;

  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, nofollow' : 'index, follow'
  );

  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  if (!meta.canonicalUrl) {
    canonicalEl?.remove();
  } else if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  if (meta.canonicalUrl) canonicalEl.setAttribute('href', meta.canonicalUrl);

  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', meta.ogImage);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType || 'website');

  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', meta.ogImage);
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Inject per-route SEO tags into an HTML template string (used at build time and by Express).
 */
export function injectSeoIntoHtml(html, meta) {
  if (!html || !meta) return html;

  const title = escapeHtmlText(meta.title);
  const desc = escapeHtmlAttr(meta.description);
  const canonical = escapeHtmlAttr(meta.canonicalUrl);
  const ogImg = escapeHtmlAttr(meta.ogImage);
  const ogType = escapeHtmlAttr(meta.ogType || 'website');
  const robots = meta.noindex ? 'noindex, nofollow' : 'index, follow';

  let out = html;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${title}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${desc}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    canonical ? `<link rel="canonical" href="${canonical}" />` : ''
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:type" content="${ogType}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${desc}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:image" content="${ogImg}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${canonical}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${desc}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:image" content="${ogImg}" />`
  );

  if (/<meta\s+name="robots"/i.test(out)) {
    out = out.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${robots}" />`
    );
  } else {
    out = out.replace(
      '</head>',
      `    <meta name="robots" content="${robots}" />\n  </head>`
    );
  }

  return out;
}

/**
 * Serve readable clinic and treatment content before React loads.
 * The copy and links use the same data as the interactive pages.
 */
export function injectPageContent(html, { page, serviceId, blogId, siteConfig, treatments = [], blogs = [] }) {
  html = html.replace(/<!--hero-preload-->[\s\S]*?<!--\/hero-preload-->/, '<!--hero-preload--><!--/hero-preload-->');
  let heading;
  let description;
  let links = [];
  let questions = [];
  const activeTreatments = treatments.filter((item) => item?.id && item.isActive !== false);
  const serviceLinks = (items) => items.map((item) => [
    `/treatment/${encodeURIComponent(item.id)}`, item.name
  ]);

  const article = page === 'blog' && blogId ? blogs.find((blog) => blog.id === blogId || blog._id === blogId) : null;
  const related = article && blogTreatmentLinks.get(article.id || article._id);

  if (page === 'treatment') {
    const treatment = activeTreatments.find((item) => item.id === serviceId);
    if (!treatment) return html;
    const local = localTreatmentCopy.get(serviceId);
    heading = local?.heading || treatment.hero?.title || treatment.name;
    description = local?.intro || treatment.hero?.subtitle || treatment.cardFullDesc || treatment.cardShortDesc;
    questions = local?.questions || [];
    links = [
      ['/services', 'All dental treatments'],
      ...serviceLinks(activeTreatments.filter((item) => item.id !== serviceId))
        .map((link) => link[0] === local?.related[0] ? local.related : link),
      ['/contact', 'Contact the clinic']
    ];
  } else if (page === 'home' || page === 'services') {
    const hero = siteConfig?.heroSlides?.[0];
    if (page === 'home' && hero && siteConfig.sectionVisibility?.showHero !== false) {
      const src = getHeroImageUrl(hero.images?.box1?.src || '/assets/dental_chair.png');
      const preload = `<link rel="preload" as="image" href="${escapeHtmlAttr(src)}" fetchpriority="high" referrerpolicy="no-referrer" />`;
      html = html.replace('<!--hero-preload--><!--/hero-preload-->', () =>
        `<!--hero-preload-->${preload}<!--/hero-preload-->`
      );
    }
    heading = page === 'home' && hero
      ? [hero.titleMain, hero.titleHighlight].filter(Boolean).join(' ')
      : 'Dental Treatments in Gomti Nagar, Lucknow';
    description = page === 'home' ? hero?.description : siteConfig?.pageHeaders?.servicesDesc;
    links = [...serviceLinks(activeTreatments), ['/contact', 'Contact the clinic']];
    if (page === 'home') links.unshift(['/services', 'All dental treatments']);
  } else if (related) {
    const [treatmentId, label] = related;
    heading = article.title;
    description = article.content?.introduction || article.excerpt || article.subtitle;
    if (activeTreatments.some((treatment) => treatment.id === treatmentId)) {
      links = [[`/treatment/${treatmentId}`, label]];
    }
  } else if (page === 'not-found') {
    heading = 'Page not found';
    description = 'The page you requested could not be found.';
    links = [['/', 'Return to the homepage'], ['/services', 'Browse dental treatments']];
  } else {
    return html.replace(/<!--page-content-->[\s\S]*?<!--\/page-content-->/, '<!--page-content--><!--/page-content-->');
  }

  const items = links.map(([url, label]) =>
    `<li><a href="${escapeHtmlAttr(url)}">${escapeHtmlText(label)}</a></li>`
  ).join('');
  const summary = description ? `<p>${escapeHtmlText(description)}</p>` : '';
  const answers = questions.map(([question, answer]) =>
    `<h2>${escapeHtmlText(question)}</h2><p>${escapeHtmlText(answer)}</p>`
  ).join('');
  const content = `<main class="container section-padding"><h1>${escapeHtmlText(heading)}</h1>${summary}${answers}<ul>${items}</ul></main>`;
  return html.replace(
    /<!--page-content-->[\s\S]*?<!--\/page-content-->/,
    () => `<!--page-content-->${content}<!--/page-content-->`
  );
}

/**
 * Generate a clean XML sitemap with no # fragments.
 */
export function generateSitemapXml({ treatments = [], blogs = [] } = {}) {
  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/about`, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/services`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/gallery`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${SITE_ORIGIN}/testimonials`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${SITE_ORIGIN}/contact`, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_ORIGIN}/blog`, changefreq: 'weekly', priority: '0.8' }
  ];

  for (const t of treatments) {
    if (!t?.id || t.isActive === false) continue;
    urls.push({
      loc: `${SITE_ORIGIN}/treatment/${encodeURIComponent(t.id)}`,
      changefreq: 'monthly',
      priority: ['dental-implant', 'root-canal', 'teeth-whitening', 'maxillofacial-surgery'].includes(t.id)
        ? '0.9'
        : '0.8'
    });
  }

  for (const b of blogs) {
    const slug = b?.id || b?._id;
    if (!slug || b.status === 'draft') continue;
    urls.push({
      loc: `${SITE_ORIGIN}/blog/${encodeURIComponent(slug)}`,
      changefreq: 'monthly',
      priority: '0.7'
    });
  }

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}
