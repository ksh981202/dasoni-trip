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
    const { title, slug, content, category, description, thumbnail, summary, published_at } = payload;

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

    // 2. 피클이 보낸 순수 본문 HTML 조립 (외곽 헤더/푸터/사이드바 일체 배제)
    let bodyOnlyHtml = `
      <div class="pb-6 mb-8 border-b border-slate-100">
        <div class="flex items-center gap-2.5 text-xs font-bold text-emerald-600 mb-3">
          <span class="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200">${safeCategory}</span>
          <span class="text-slate-300">·</span>
          <span class="text-slate-400 font-medium">${postDate} 발행</span>
        </div>
        <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4 tracking-tight">
          ${title}
        </h1>
        ${postDesc ? `<p class="text-sm sm:text-base text-slate-500 leading-relaxed font-normal">${postDesc}</p>` : ""}
      </div>
    `;

    // 3줄 요약 박스가 있는 경우
    if (summary && Array.isArray(summary) && summary.length > 0) {
      bodyOnlyHtml += `
        <div class="my-8 p-6 rounded-2xl bg-slate-900 text-white shadow-md border border-slate-800">
          <div class="text-[11px] font-extrabold text-emerald-400 tracking-widest uppercase mb-3 flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>DASONI FACT SUMMARY</span>
          </div>
          <ul class="text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2">
            ${summary.map(item => `<li class="flex items-start gap-2.5"><span class="text-emerald-400 font-bold shrink-0">✓</span><span>${item}</span></li>`).join("")}
          </ul>
        </div>
      `;
    }

    // 대표 썸네일
    if (postThumb) {
      bodyOnlyHtml += `
        <figure class="my-8 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <img src="${postThumb}" alt="${title}" class="w-full aspect-[16/9] object-cover" loading="lazy" />
        </figure>
      `;
    }

    // 피클 작성 순수 본문 내용
    bodyOnlyHtml += `
      <div class="post-article-content text-slate-800 leading-relaxed text-[16px] sm:text-[17px]">
        ${content}
      </div>
    `;

    // 3. 순수 본문만 KV에 영구 저장 (post:${safeSlug})
    if (env.DASONI_KV) {
      await env.DASONI_KV.put(`post:${safeSlug}`, bodyOnlyHtml);

      // 메인 홈 목록(post_list) 메타데이터 업데이트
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
