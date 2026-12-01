'use strict';

const MAX_IMAGE_URL_LENGTH = 12 * 1024 * 1024;
const DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i;
const IMAGE_FIELD_RE = /^(?:img|image|imageUrl|image_url|imgUrl|img_url|logo|avatar|cover|photo|picture|bannerImage|backgroundImage|.*Img|.*HeroBg)$/i;

function isSafeImageUrl(value) {
  if (value === '' || value === null || value === undefined) return true;
  if (typeof value !== 'string' || value.length > MAX_IMAGE_URL_LENGTH) return false;
  const valueTrimmed = value.trim();
  if (!valueTrimmed || valueTrimmed !== value) return false;
  // Quotes, markup, CSS delimiters, backslashes and control chars are not valid raw image URLs.
  if (/[\u0000-\u0020\u007f"'<>\\`()]/.test(value)) return false;

  if (DATA_IMAGE_RE.test(value)) return true;

  if (value.startsWith('/') && !value.startsWith('//')) {
    return !value.split('/').includes('..');
  }

  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch (_) {
    return false;
  }
}

function sanitizeImageFields(value) {
  let changed = false;
  if (!value || typeof value !== 'object') return changed;

  if (Array.isArray(value)) {
    for (const child of value) changed = sanitizeImageFields(child) || changed;
    return changed;
  }

  for (const [key, child] of Object.entries(value)) {
    if (IMAGE_FIELD_RE.test(key) && typeof child === 'string' && child && !isSafeImageUrl(child)) {
      value[key] = '';
      changed = true;
    } else if (child && typeof child === 'object') {
      changed = sanitizeImageFields(child) || changed;
    }
  }
  return changed;
}

function findUnsafeImageField(value, parentPath = 'state') {
  if (!value || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const result = findUnsafeImageField(value[i], `${parentPath}[${i}]`);
      if (result) return result;
    }
    return null;
  }
  for (const [key, child] of Object.entries(value)) {
    const childPath = `${parentPath}.${key}`;
    if (IMAGE_FIELD_RE.test(key) && child !== '' && child !== null && child !== undefined && !isSafeImageUrl(child)) {
      return childPath;
    }
    if (child && typeof child === 'object') {
      const result = findUnsafeImageField(child, childPath);
      if (result) return result;
    }
  }
  return null;
}

module.exports = { isSafeImageUrl, sanitizeImageFields, findUnsafeImageField };
