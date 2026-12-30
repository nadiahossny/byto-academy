import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve Firebase's sign-in helper pages from our own domain. When the site and the
  // auth domain differ, browsers (Edge, Safari) block the storage the redirect result
  // is saved in, so Google sign-in "works" but the learner stays signed out.
  // Pair with NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = this site's own domain.
  async rewrites() {
    const authHost =
      process.env.FIREBASE_AUTH_PROXY_HOST || "byto-academy.firebaseapp.com";
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${authHost}/__/auth/:path*`,
      },
      {
        source: "/__/firebase/:path*",
        destination: `https://${authHost}/__/firebase/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
