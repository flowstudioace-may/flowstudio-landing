import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 클래스 페이지는 public/class 안의 HTML 파일 그대로 보여줘요
  async rewrites() {
    return {
      beforeFiles: [
        // 원데이클래스 전용 주소로 들어오면 첫 화면이 원데이클래스
        {
          source: "/",
          has: [{ type: "host", value: "flowstudio-designer.vercel.app" }],
          destination: "/class/designer/index.html",
        },
      ],
      afterFiles: [
        { source: "/class", destination: "/class/index.html" },
        { source: "/class/designer", destination: "/class/designer/index.html" },
      ],
      fallback: [],
    };
  },
  // 다른 사이트가 화면을 안에 넣어 클릭을 가로채지 못하게 해요. 같은 사이트의 개인정보 창은 그대로 열려요
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // 예전 클래스 주소로 들어와도 길을 잃지 않게
  async redirects() {
    return [{ source: "/designer", destination: "/class/designer", permanent: false }];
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
