import { MetadataRoute } from "next";

/**
 * Robots.txt for SEO
 * Controls how search engines crawl the site
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/dashboard/",
          "/habits/",
          "/analytics/",
          "/profile/",
          "/partners/",
          "/share/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

