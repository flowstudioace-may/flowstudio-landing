import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// 검색 로봇 안내문 (/robots.txt). 로그인·견적함·개인 견적서는 각 페이지의 noindex가 검색에서 빼 줘요.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
