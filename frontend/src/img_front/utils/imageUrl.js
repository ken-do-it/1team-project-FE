export const getImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;

  // 미디어 전용 베이스가 있으면 우선 사용
  let base =
    process.env.REACT_APP_IMG_MEDIA_BASE_URL ||
    process.env.REACT_APP_IMG_API_BASE_URL ||
    "";

  // trailing slash 제거
  base = base.replace(/\/$/, "");

  // 흔한 패스(prefix) 제거: /img-api, /api, /api/v1
  base = base
    .replace(/\/img-api$/, "")
    .replace(/\/api\/v1$/, "")
    .replace(/\/api$/, "");

  // 비어 있으면 현재 origin 사용
  if (!base) {
    base = window.location.origin;
  }

  const normalized = url.startsWith("/") ? url : `/${url}`;
  return `${base}${normalized}`;
};
