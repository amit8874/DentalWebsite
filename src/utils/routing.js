export const STATIC_PAGES = [
  'about',
  'services',
  'gallery',
  'testimonials',
  'blog',
  'contact',
  'thank-you',
  'admin'
];

/**
 * Normalize legacy hash links (#home, #/about, /home, etc.) into clean path URLs.
 * Keeps external URLs (http/mailto/tel) and same-page #booking anchors intact.
 */
export function normalizeNavHref(href) {
  if (!href || typeof href !== 'string') return '/';
  const trimmed = href.trim();

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('mailto:')
  ) {
    return trimmed;
  }

  if (trimmed === '#home' || trimmed === '#/' || trimmed === '/home' || trimmed === '/home/' || trimmed === '/') {
    return '/';
  }

  if (trimmed === '#booking' || trimmed === '/#booking') {
    return '/#booking';
  }

  if (trimmed.startsWith('#/service/')) {
    const id = trimmed.slice('#/service/'.length).replace(/^\/+|\/+$/g, '');
    return id ? `/treatment/${id}` : '/services';
  }

  if (trimmed.startsWith('#/')) {
    const clean = trimmed.slice(2).replace(/\/+$/, '');
    if (!clean || clean === 'home') return '/';
    return `/${clean}`;
  }

  if (trimmed.startsWith('/service/')) {
    const id = trimmed.slice('/service/'.length).replace(/^\/+|\/+$/g, '');
    return id ? `/treatment/${id}` : '/services';
  }

  if (trimmed.startsWith('/')) {
    const clean = trimmed.replace(/\/+$/, '');
    return clean === '/home' ? '/' : clean || '/';
  }

  return trimmed;
}

/**
 * Resolve current page, active service/blog ID, scroll anchor, and any legacy redirect path
 * from a pathname + optional hash.
 */
export function resolveRoute(pathname = '/', hash = '', treatmentsMap = null, blogs = null) {
  const cleanHash = (hash || '').trim();

  if (cleanHash === '#home' || cleanHash === '#/') {
    return { page: 'home', redirectPath: '/' };
  }
  if (cleanHash.startsWith('#/')) {
    const sub = cleanHash.slice(1);
    const resolved = resolveRoute(sub, '', treatmentsMap, blogs);
    return { ...resolved, redirectPath: resolved.redirectPath || sub.replace(/\/+$/, '') || '/' };
  }

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const redirectPath = cleanPath !== pathname ? cleanPath : null;
  if (cleanPath === '/') return { page: 'home', redirectPath, scrollTo: cleanHash || null };
  if (cleanPath === '/home') return { page: 'home', redirectPath: '/', scrollTo: cleanHash || null };

  const detail = cleanPath.match(/^\/(treatment|service|blog)\/([^/]+)$/);
  if (detail) {
    const [, section, slug] = detail;
    let id;
    try {
      id = decodeURIComponent(slug);
    } catch {
      return { page: 'not-found' };
    }
    if (section === 'blog') {
      if (!blogs || blogs.some((post) => (post.id || post._id) === id && post.status !== 'draft')) {
        return { page: 'blog', blogId: id, redirectPath };
      }
    } else if (!treatmentsMap || Object.hasOwn(treatmentsMap, id)) {
      return {
        page: 'treatment',
        serviceId: id,
        redirectPath: section === 'service' ? `/treatment/${encodeURIComponent(id)}` : redirectPath
      };
    }
    return { page: 'not-found' };
  }

  // Preserve admin subpaths used by older dashboard links.
  if (cleanPath.startsWith('/admin/')) return { page: 'admin', redirectPath };
  const page = cleanPath.slice(1);
  return STATIC_PAGES.includes(page) ? { page, redirectPath } : { page: 'not-found' };
}
