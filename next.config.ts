import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_SERVER } from "next/constants";
import { validateStartup } from "./src/config/startup";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  cacheComponents: true,
  async redirects(){
    const old = {
      about:"who-we-are/about-us", "about-us":"who-we-are/about-us",
      "mission-vision":"who-we-are/mission-vision",
      programs:"what-we-do/programs", "our-approach":"what-we-do/our-approach",
      partnerships:"what-we-do/partnerships", safeguarding:"what-we-do/safeguarding",
      news:"media/news", newsletters:"media/newsletters",
      careers:"work-with-us/careers", procurement:"work-with-us/procurement",
    };
    const shortcuts = {"kuhusu-sisi":old.about,programu:old.programs,ajira:old.careers,habari:old.news,mawasiliano:"contact"};
    return [
      ...Object.entries(old).flatMap(([from,to])=>{
        // Newsletter assets live under /newsletters/<issue>/<file>.
        if (from === "newsletters") return ["", "/:issue"].flatMap(suffix => [
          {source:"/:lang(en|sw|fr)/newsletters"+suffix,destination:"/:lang/"+to+suffix,permanent:true},
          {source:"/newsletters"+suffix,destination:"/en/"+to+suffix,permanent:true},
        ]);
        const tail=["careers","news","procurement"].includes(from)?"/:rest*":"";
        return [
          {source:"/:lang(en|sw|fr)/"+from+tail,destination:"/:lang/"+to+tail,permanent:true},
          {source:"/"+from+tail,destination:"/en/"+to+tail,permanent:true},
        ];
      }),
      ...Object.entries(shortcuts).map(([from,to])=>({source:"/"+from,destination:"/en/"+to,permanent:true})),
      {source:"/:section(site-map|who-we-are|what-we-do|projects|impact|work-with-us|media|contact|donate)/:rest*",destination:"/en/:section/:rest*",permanent:true},
    ];
  },
  async headers() {
    return [ ...["/admin/:path*","/candidate/:path*","/auth/:path*","/api/:path*","/dashboard/:path*","/staff-hub","/:lang(en|sw|fr)/work-with-us/careers/:slug/apply"].map(source=>({source,headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]})), {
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
      // Preserve CSS Modules scoping by transforming only the Tailwind entry.
      "globals.css": {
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
