const STORAGE_KEY = 'aditi_booking_attribution';
const CLICK_PARAMETERS = ['gclid', 'gbraid', 'wbraid'];
const attributionFields = ['source', 'medium', 'campaign', 'campaignId'];

export function normalizeBookingAttribution(value) {
  if (!value || typeof value !== 'object') return undefined;

  const result = {};
  for (const field of attributionFields) {
    const label = typeof value[field] === 'string' ? value[field].trim() : '';
    if (/^[\p{L}\p{N}_. +()&|:/-]{1,120}$/u.test(label)) result[field] = label;
  }
  return Object.keys(result).length ? result : undefined;
}

function siteHostname(hostname) {
  return hostname.replace(/^www\./, '').toLowerCase();
}

export function getLandingAttribution(location, referrer) {
  const parameters = new URLSearchParams(location.search);
  const hasGoogleAdClick = CLICK_PARAMETERS.some((key) => Boolean(parameters.get(key)));
  const campaign = parameters.get('utm_campaign');
  const campaignId = parameters.get('utm_id');
  const source = parameters.get('utm_source');
  const medium = parameters.get('utm_medium');

  if (hasGoogleAdClick || source || medium || campaign || campaignId) {
    return normalizeBookingAttribution({
      source: hasGoogleAdClick ? 'google' : source,
      medium: hasGoogleAdClick ? 'cpc' : medium,
      campaign,
      campaignId
    });
  }

  let referrerHost;
  try {
    const url = new URL(referrer);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
    referrerHost = siteHostname(url.hostname);
  } catch {
    return undefined;
  }
  if (referrerHost === siteHostname(location.hostname)) return undefined;
  if (/^google\.(?:com|co\.in|co\.uk|com\.au|ca)$/.test(referrerHost)) {
    return { source: 'google', medium: 'organic' };
  }
  return normalizeBookingAttribution({ source: referrerHost, medium: 'referral' });
}

let currentAttribution;

export function initializeBookingAttribution() {
  const landing = getLandingAttribution(window.location, document.referrer);
  currentAttribution = landing;
  try {
    if (landing) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(landing));
    } else {
      currentAttribution = normalizeBookingAttribution(JSON.parse(window.sessionStorage.getItem(STORAGE_KEY)));
    }
  } catch {
    // Keep the landing details in memory when browser storage is unavailable.
  }
}

export function readBookingAttribution() {
  return currentAttribution || { source: 'direct_or_unknown' };
}

export function formatBookingAttribution(attribution) {
  const source = attribution?.source === 'direct_or_unknown' ? 'Direct or unknown' : attribution?.source;
  return {
    channel: [source, attribution?.medium].filter(Boolean).join(' / '),
    campaign: [attribution?.campaign, attribution?.campaignId && `ID ${attribution.campaignId}`]
      .filter(Boolean).join(' · ')
  };
}
