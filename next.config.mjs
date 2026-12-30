export default {
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": ["./content/**"] },
  allowedDevOrigins: [
    "192.168.0.*",
    "192.168.1.*",
    "192.168.29.*",
    "10.0.0.*",
    "172.16.*",
    "localhost",
  ],
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] }];
  },
};
