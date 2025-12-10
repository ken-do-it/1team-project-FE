export const buildMediaUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;

  const envMedia = process.env.REACT_APP_MEDIA_BASE_URL;
  const apiBase = process.env.REACT_APP_API_BASE_URL || '';

  const base = (envMedia || apiBase || window.location.origin).toString().replace(/\/$/, '');

  const normalized = path.replace(/^\/+/, '');
  try {
    return new URL(normalized, `${base}/`).toString();
  } catch {
    return `${base}/${encodeURI(normalized)}`;
  }
};

const getApiBase = () => {
  const apiBase = process.env.REACT_APP_API_BASE_URL || '';
  return apiBase.replace(/\/$/, '');
};

export const buildStreamUrl = (trackId: number | string) => {
  const base = getApiBase();
  return `${base}/tracks/${trackId}/stream`;
};

export const buildCoverUrl = (trackId: number | string) => {
  const base = getApiBase();
  return `${base}/tracks/${trackId}/cover`;
};
