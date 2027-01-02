// functions/api/publish.js
export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    // 1. 토큰 인증
    const authHeader = request.headers.get("Authorization");
    const secretKey = env.WEBHOOK_SECRET_KEY || "dasoni_pickle_secret_token_9821";
    if (!authHeader || authHeader.replace("Bearer ", "").trim() !== secretKey) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const payload = await request.json();
    const { title, slug, content, category, description, thumbnail, published_at } = payload;

    if (!title || !content) {
      return new Response(JSON.stringify({ error: "title and content are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const safeSlug = (slug || `post-${Date.now()}`)
      .replace(/[^a-zA-Z0-9-_가-힣]/g, "-")
      .toLowerCase();

    const safeCategory = category || "여행코스";
    const postDate = published_at || new Date().toISOString().split("T")[0];
    const postThumb = thumbnail || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80";
    const postDesc = description || title;

    // 2. [핵심 수정] 바깥에서 자동으로 박던 회색 설명글, 중복 사진, 중복 요약박스 3가지를 완전히 삭제!
    // 제목(H1) 헤더만 깔끔하게 남기고, 그 바로 아래 피클의 6단계 프리미엄 인트로 세트가 단 1번 완벽하게 시작됩니다.
    let bodyOnlyHtml = `
      <div class="pb-6 mb-8 border-b border-slate-100">
        <div class="flex items-center gap-2.5 text-xs font-bold text-emerald-600 mb-3">
          <span class="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200">${safeCategory}</span>
          <span class="text-slate-300">·</span>
          <span class="text-slate-400 font-medium">${postDate} 발행</span>
        </div>
        <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-2 tracking-tight">
          ${title}
        </h1>
      </div>

      <!-- 피클이 조립한 완성형 본문(에디터 리드문 + 와이드 사진 + 감성 서론 + 4대 지표 + FACT SUMMARY) 단일 출력 -->
      <div class="post-article-content text-slate-800 leading-relaxed text-[16px] sm:text-[17px]">
        ${content}
      </div>
    `;

    // 3. 순수 본문만 KV에 영구 저장 (post:${safeSlug})
    if (env.DASONI_KV) {
      await env.DASONI_KV.put(`post:${safeSlug}`, bodyOnlyHtml);

      // 메인 홈 목록(post_list) 메타데이터 업데이트 (설명문과 썸네일은 메인 카드용으로 완벽 보존)
      let currentList = [];
      try {
        const rawList = await env.DASONI_KV.get("post_list");
        if (rawList) currentList = JSON.parse(rawList);
      } catch (e) {
        currentList = [];
      }

      currentList = currentList.filter(item => item.slug !== safeSlug);
      currentList.unshift({
        slug: safeSlug,
        title: title,
        category: safeCategory,
        description: postDesc,
        thumbnail: postThumb,
        published_at: postDate,
        url: `/posts/${safeSlug}.html`
      });

      await env.DASONI_KV.put("post_list", JSON.stringify(currentList.slice(0, 30)));
    }

    return new Response(JSON.stringify({
      success: true,
      slug: safeSlug,
      url: `https://dasonitrip.com/posts/${safeSlug}.html`
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
