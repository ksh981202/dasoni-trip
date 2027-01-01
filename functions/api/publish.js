// functions/api/publish.js
export async function onRequestPost(context) {
  const { request, env } = context;

  // 1. Bearer 토큰 인증 검증
  const authHeader = request.headers.get("Authorization");
  const expectedToken = env.WEBHOOK_SECRET_KEY || "dasoni_pickle_secret_token_9821";

  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return new Response(JSON.stringify({ error: "인증 실패: 유효하지 않은 토큰입니다." }), {
      status: 401,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  try {
    const payload = await request.json();
    const { title, slug, category, description, thumbnail, summary, content, map_query, published_at } = payload;

    if (!title || !content) {
      return new Response(JSON.stringify({ error: "필수 항목(title, content)이 누락되었습니다." }), {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const safeSlug = slug ? slug.trim() : `post-${Date.now()}`;
    const safeCategory = category || "여행 가이드";
    const safeDate = published_at || "2027년 1월 1일";
    const safeThumb = thumbnail || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80";

    // 2. 상세 HTML 템플릿 조립
    const summaryListHtml = Array.isArray(summary) && summary.length > 0
      ? summary.map(item => `<li class="flex items-start gap-2.5 mb-2"><span class="text-emerald-500 font-bold shrink-0">✓</span><span>${item}</span></li>`).join("")
      : `<li class="flex items-start gap-2.5 mb-2"><span class="text-emerald-500 font-bold shrink-0">✓</span><span>${description || title}</span></li>`;

    const fullHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — 다소니트립</title>
  <meta name="description" content="${description || title}">
  <link rel="canonical" href="https://dasonitrip.com/posts/${safeSlug}.html">
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sun-typeface/suit@2.2.0/fonts/web/suit.css">
  <style>
    * { font-family: 'SUIT', -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important; letter-spacing: -0.025em; }
  </style>
</head>
<body class="bg-[#f8fafc] text-[#0f172a] antialiased min-h-screen flex flex-col justify-between">
  <!-- Header -->
  <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <a href="/" class="flex items-center gap-2">
        <span class="text-2xl font-black tracking-tighter text-slate-900">DASONI</span>
        <span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Editorial</span>
      </a>
      <a href="/" class="text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors">← 홈으로 돌아가기</a>
    </div>
  </header>

  <!-- Main Article -->
  <main class="max-w-[800px] mx-auto px-4 sm:px-6 py-10 w-full flex-1">
    <div class="mb-8">
      <div class="flex items-center gap-2 text-xs font-bold text-emerald-600 mb-3">
        <span class="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200">${safeCategory}</span>
        <span class="text-slate-400">·</span>
        <span class="text-slate-500">${safeDate}</span>
      </div>
      <h1 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${title}</h1>
      <p class="text-base sm:text-lg text-slate-600 leading-relaxed">${description || ""}</p>
    </div>

    <!-- Summary Box -->
    <div class="my-8 p-6 rounded-2xl bg-slate-900 text-white shadow-md">
      <div class="text-xs font-extrabold text-emerald-400 tracking-wider uppercase mb-3">DASONI TRIP FACT SUMMARY</div>
      <ul class="text-sm text-slate-200 leading-relaxed">
        ${summaryListHtml}
      </ul>
    </div>

    <!-- Thumbnail -->
    <figure class="my-8 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <img src="${safeThumb}" alt="${title}" class="w-full aspect-[16/9] object-cover">
    </figure>

    <!-- Body -->
    <div class="article-body text-slate-800 leading-relaxed text-[16px] sm:text-[17px]">
      ${content}
    </div>
  </main>

  <!-- Footer -->
  <footer class="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 text-center text-xs">
    <p>© 2027 DASONI TRIP. All rights reserved.</p>
  </footer>
</body>
</html>`;

    // 3. 개별 글 본문 KV 저장
    if (env.DASONI_KV) {
      await env.DASONI_KV.put(`post:${safeSlug}`, fullHtml);

      // 4. [핵심!] 메인화면용 최신 글 목록 동기화
      let currentList = [];
      try {
        const rawList = await env.DASONI_KV.get("post_list");
        if (rawList) currentList = JSON.parse(rawList);
      } catch (e) {}

      // 중복 슬러그 제거 후 맨 앞에 새 글 추가 (최신 30개 유지)
      currentList = currentList.filter(item => item.slug !== safeSlug);
      currentList.unshift({
        slug: safeSlug,
        title: title,
        category: safeCategory,
        description: description || "",
        thumbnail: safeThumb,
        published_at: safeDate,
        url: `/posts/${safeSlug}.html`
      });

      await env.DASONI_KV.put("post_list", JSON.stringify(currentList.slice(0, 30)));
    }

    return new Response(JSON.stringify({
      success: true,
      message: "성공적으로 글이 발행되어 메인 피드와 동기화되었습니다.",
      url: `https://dasonitrip.com/posts/${safeSlug}.html`,
      slug: safeSlug
    }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
}
