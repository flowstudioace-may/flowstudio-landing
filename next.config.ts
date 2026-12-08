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
