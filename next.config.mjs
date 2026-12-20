export default {
  devIndicators: false, outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: process.env.SUPABASE_URL
      ? [
          {
            protocol: "https",
            hostname: new URL(process.env.SUPABASE_URL).hostname,
            port: "",
            pathname: "/storage/v1/object/public/catalog/**",
            search: "",
          },
        ]
      : [],
  },
  experimental: { cpus: 2 },
};
