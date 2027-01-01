export async function onRequestGet(context) {
  const { env } = context;
  const baseUrl = "https://dasonitrip.com";

  let posts = [];
  try {
    const raw = await env.DASONI_KV.get("post_list");
    if (raw) {
      posts = JSON.parse(raw);
    }
  } catch (e) {
    posts = [];
  }

  const today = new Date().toISOString().split("T")[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // 메인 홈페이지
  xml += `  <url>\n`;
  xml += `    <loc>${baseUrl}/</loc>\n`;
  xml += `    <lastmod>${today}</lastmod>\n`;
  xml += `    <changefreq>daily</changefreq>\n`;
  xml += `    <priority>1.0</priority>\n`;
  xml += `  </url>\n`;

  // 개별 발행 게시글 동적 추가
  if (Array.isArray(posts)) {
    posts.forEach((post) => {
      const postSlug = post.slug ? post.slug.replace(/\.html$/, "") : "";
      if (postSlug) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/posts/${postSlug}.html</loc>\n`;
        xml += `    <lastmod>${post.published_at || today}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      }
    });
  }

  xml += `</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800",
    },
  });
}
