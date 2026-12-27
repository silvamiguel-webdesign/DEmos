import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/painel", "/cv", "/entrevistas", "/recursos", "/subscricao", "/definicoes"] } };
}
