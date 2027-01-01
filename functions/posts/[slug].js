// functions/posts/[slug].js
export async function onRequestGet(context) {
  const { params, env } = context;
  const rawSlug = params.slug ? params.slug.replace(/\.html$/, "") : "";

  if (!rawSlug || !env.DASONI_KV) {
    return new Response("글을 찾을 수 없습니다.", { status: 404 });
  }

  // KV에서 피클이 저장한 완성형 HTML 원본 그대로 가져오기
  const html = await env.DASONI_KV.get(`post:${rawSlug}`);

  if (!html) {
    return new Response(`
      <!DOCTYPE html>
      <html lang="ko">
      <head><meta charset="utf-8"><title>다소니트립</title></head>
      <body style="display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;background:#f8fafc;">
        <p style="color:#64748b;font-size:16px;">글을 불러오는 중입니다. 잠시 후 새로고침해 주세요.</p>
      </body>
      </html>
    `, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // 일체의 가공/정규식 조작 없이 피클이 만든 온전한 페이지 원본 100% 반환
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60"
    }
  });
}
