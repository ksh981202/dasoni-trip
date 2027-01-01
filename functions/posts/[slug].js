/**
 * Cloudflare Pages Function: /posts/[slug]
 * 피클이 저장한 글을 실시간 꺼내서 방문자에게 렌더링
 */
export async function onRequestGet(context) {
  const { params, env } = context;
  const slug = params.slug.replace(/\.html$/, ""); // .html 확장자 대응

  // KV에서 피클이 저장한 완성형 HTML 조회
  if (env.DASONI_KV) {
    const postHtml = await env.DASONI_KV.get(`post:${slug}`);
    if (postHtml) {
      return new Response(postHtml, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }
  }

  // 글이 아직 없거나 배포 중일 때 안내
  return new Response("<h1>글을 불러오는 중입니다. 잠시 후 새로고침해 주세요.</h1>", {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" }
  });
}
