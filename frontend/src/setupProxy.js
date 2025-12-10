const { createProxyMiddleware } = require("http-proxy-middleware");

// CRA 개발서버에서 /api 요청을 백엔드로 프록시하여 CORS를 우회합니다.
module.exports = function (app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: "https://www.genbox.kro.kr",
      changeOrigin: true,
      secure: false,
    }),
  );

  app.use(
    "/video-api",
    createProxyMiddleware({
      target: "https://shorts-artlion.duckdns.org",
      changeOrigin: true,
      secure: false,
      pathRewrite: { "^/video-api": "/api" },
    }),
  );

  app.use(
    "/img-api",
    createProxyMiddleware({
      target: "http://13.125.57.129:8000",
      changeOrigin: true,
      secure: false,
      // /img-api/ -> /api/v1/ 로 전달
      pathRewrite: { "^/img-api": "/api/v1" },
    }),
  );
};
