export default function robots() {
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/api/", "/cart"] },
    sitemap: (process.env.SITE_URL || "http://localhost:3000") + "/sitemap.xml",
  };
}
