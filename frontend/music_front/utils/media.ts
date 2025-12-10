export const buildMediaUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;

  const envMedia = import.meta.env.VITE_MUSIC_MEDIA_BASE_URL;
  const apiBase =
    import.meta.env.VITE_MUSIC_API_BASE_URL ||
    import.meta.env.VITE_MUSIC_API_URL ||
    import.meta.env.VITE_APP_API_URL ||
    '';

  const base = (envMedia || apiBase || window.location.origin).toString().replace(/\/$/, '');

  const normalized = path.replace(/^\/+/, '');
  try {
    return new URL(normalized, `${base}/`).toString();
  } catch {
    return `${base}/${encodeURI(normalized)}`;
  }
};

const getApiBase = () => {
  const apiBase =
    import.meta.env.VITE_MUSIC_API_BASE_URL ||
    import.meta.env.VITE_MUSIC_API_URL ||
    import.meta.env.VITE_APP_API_URL ||
    '';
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
