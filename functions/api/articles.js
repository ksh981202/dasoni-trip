// functions/api/articles.js
export async function onRequestGet(context) {
  const { env } = context;

  try {
    let list = [];
    if (env.DASONI_KV) {
      const raw = await env.DASONI_KV.get("post_list");
      if (raw) {
        list = JSON.parse(raw);
      }
    }

    // 더미 글 코드 영구 삭제 -> KV에 들어있는 실제 글만 정확하게 반환
    return new Response(JSON.stringify(list || []), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-cache" // 즉시 반영을 위해 캐시 해제
      }
    });
  } catch (err) {
    return new Response(JSON.stringify([]), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
}
