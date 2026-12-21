import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_SERVER } from "next/constants";
import { validateStartup } from "./src/config/startup";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  cacheComponents: true,
  async redirects(){
    const old = {about:"who-we-are/about-us",programs:"what-we-do/programs",careers:"work-with-us/careers",news:"media/news"};
    const shortcuts = {"kuhusu-sisi":old.about,programu:old.programs,ajira:old.careers,habari:old.news,mawasiliano:"contact"};
    return [
      ...Object.entries(old).map(([from,to])=>{
        const tail=["careers","news"].includes(from)?"/:rest*":"";
        return {source:"/:lang(en|sw|fr)/"+from+tail,destination:"/:lang/"+to+tail,permanent:true};
      }),
      ...Object.entries(shortcuts).map(([from,to])=>({source:"/"+from,destination:"/en/"+to,permanent:true})),
      {source:"/:section(who-we-are|what-we-do|projects|impact|work-with-us|media|contact|donate)/:rest*",destination:"/en/:section/:rest*",permanent:true},
    ];
  },
  async headers() {
    return [ ...["/admin/:path*","/auth/:path*","/api/:path*","/dashboard/:path*","/staff-hub","/:lang(en|sw|fr)/work-with-us/careers/:slug/apply"].map(source=>({source,headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]})), {
      source: "/:path*",
      headers: [
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { key: "Content-Security-Policy", value: [
          "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'",
          "form-action 'self'", "img-src 'self' data: blob:", "font-src 'self' data:",
          "frame-src https://www.google.com https://www.youtube-nocookie.com https://player.vimeo.com",
          "style-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline'" +
            (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
          process.env.NODE_ENV === "development" ? "connect-src 'self' ws: wss:" : "connect-src 'self'"
        ].join("; ") },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
  partialPrefetching: true,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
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

export default function config(phase: string) {
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_SERVER) validateStartup();
  return nextConfig;
}
