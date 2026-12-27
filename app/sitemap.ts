import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/posts";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

// 검색엔진에 알려줄 페이지 목록 (/sitemap.xml). 프로젝트나 블로그 글을 추가하면 저절로 들어가요.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/portfolio",
    ...PROJECTS.map((p) => `/portfolio/${p.slug}`),
    "/blog",
    ...POSTS.map((p) => `/blog/${p.slug}`),
    "/quote",
    "/contract",
    "/class",
    "/class/designer",
    "/privacy",
  ].map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));
}
