// functions/posts/[slug].js
export async function onRequestGet(context) {
  const { params, env } = context;
  const rawSlug = params.slug ? params.slug.replace(/\.html$/, "") : "";

  if (!rawSlug || !env.DASONI_KV) {
    return new Response("글을 찾을 수 없습니다.", { status: 404 });
  }

  // KV에 저장된 글 원본을 아무런 가공/포장 없이 그대로 내보냅니다.
  const html = await env.DASONI_KV.get(`post:${rawSlug}`);

  if (!html) {
    return new Response("글을 불러오는 중입니다. 잠시 후 새로고침해 주세요.", { status: 404 });
  }

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache"
    }
  });
}
