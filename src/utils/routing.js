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
export function resolveRoute(pathname = '/', hash = '', treatmentsMap = null) {
  const cleanHash = (hash || '').trim();

  // Support legacy hash routes (#/about, #home, etc.) by redirecting cleanly without #
  if (cleanHash === '#home' || cleanHash === '#/') {
    return {
      page: 'home',
      serviceId: null,
      blogId: null,
      scrollTo: null,
      redirectPath: '/'
    };
  }

  if (cleanHash.startsWith('#/')) {
    const sub = cleanHash.slice(1); // starts with /
    const resolved = resolveRoute(sub, '', treatmentsMap);
    return {
      ...resolved,
      redirectPath: resolved.redirectPath || (resolved.page === 'home' ? '/' : sub.replace(/\/+$/, '') || '/')
    };
  }

  const cleanPath = !pathname || pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/home') {
    return {
      page: 'home',
      serviceId: null,
      blogId: null,
      scrollTo: cleanHash && cleanHash !== '#home' ? cleanHash : null,
      redirectPath: cleanHash && cleanHash !== '#home' ? `/${cleanHash}` : '/'
    };
  }

  if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
    return { page: 'admin', serviceId: null, blogId: null, scrollTo: null, redirectPath: null };
  }

  if (cleanPath.startsWith('/treatment/') || cleanPath.startsWith('/service/')) {
    const id = cleanPath.replace(/^\/(treatment|service)\//, '').split('/')[0].trim();
    if (id && (!treatmentsMap || treatmentsMap[id])) {
      return {
        page: 'treatment',
        serviceId: id,
        blogId: null,
        scrollTo: null,
        redirectPath: cleanPath.startsWith('/service/') ? `/treatment/${id}` : null
      };
    }
  }

  if (cleanPath.startsWith('/blog/')) {
    const blogId = cleanPath.slice('/blog/'.length).split('/')[0].trim();
    return {
      page: 'blog',
      serviceId: null,
      blogId: blogId || null,
      scrollTo: null,
      redirectPath: null
    };
  }

  for (const pg of STATIC_PAGES) {
    if (pg === 'admin') continue;
    if (cleanPath === `/${pg}`) {
      return { page: pg, serviceId: null, blogId: null, scrollTo: null, redirectPath: null };
    }
  }

  return {
    page: 'home',
    serviceId: null,
    blogId: null,
    scrollTo: cleanHash && cleanHash !== '#home' ? cleanHash : null,
    redirectPath: null
  };
}
