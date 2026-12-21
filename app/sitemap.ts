import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

// 검색엔진에 알려줄 페이지 목록 (/sitemap.xml). 프로젝트를 추가하면 저절로 들어가요.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/portfolio",
    ...PROJECTS.map((p) => `/portfolio/${p.slug}`),
    "/quote",
    "/class",
    "/class/designer",
    "/privacy",
  ].map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));
}
