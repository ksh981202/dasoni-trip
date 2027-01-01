/**
 * Cloudflare Pages Function: /api/publish
 * 피클(Pickle) AI Webhook 수신, HTML 조립 및 메인 피드 자동 동기화
 */
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    // 1. 보안 토큰 검증
    const authHeader = request.headers.get("Authorization") || "";
    const expectedToken = env.WEBHOOK_SECRET_KEY || "dasoni_pickle_secret_token_9821";
    
    if (!authHeader.endsWith(expectedToken)) {
      return new Response(JSON.stringify({ error: "인증 실패: 유효하지 않은 토큰입니다." }), {
        status: 401,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // 2. 피클 원고 데이터 수신
    const payload = await request.json();
    const {
      title,
      slug,
      category = "여행 가이드",
      description = "",
      thumbnail = "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
      summary = [],
      content = "",
      map_query = "Danang Vietnam",
      published_at = new Date().toISOString().split("T")[0]
    } = payload;

    if (!title || !content) {
      return new Response(JSON.stringify({ error: "필수 데이터 누락" }), {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // 3. 3줄 요약 HTML
    const summaryHtml = Array.isArray(summary) && summary.length > 0
      ? summary.map((item, idx) => `
        <li class="flex items-start gap-2">
          <span class="text-brand-600 font-bold">${idx + 1}.</span>
          <span>${item}</span>
        </li>`).join("")
      : `<li class="flex items-start gap-2"><span class="text-brand-600 font-bold">1.</span><span>${description || title}</span></li>`;

    const safeSlug = slug || `post-${Date.now()}`;

    // 4. 완성형 글 HTML 조립
    const fullHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — 다소니트립</title>
  <meta name="description" content="${description}">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdn.jsdelivr.net/gh/sun-typeface/suit@2.2.0/fonts/web/suit.css" rel="stylesheet">
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: { sans: ['SUIT', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'] },
          colors: { brand: { 50: '#f0fdf4', 100: '#dcfce7', 500: '#10b981', 600: '#059669', 700: '#047857', 900: '#064e3b' } }
        }
      }
    }
  </script>
  <style>
    body { font-family: 'SUIT', sans-serif; letter-spacing: -0.025em; background-color: #f8fafc; color: #0f172a; -webkit-font-smoothing: antialiased; }
    .article-body h2 { font-size: 1.45rem; font-weight: 800; color: #0f172a; margin-top: 3rem; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 2px solid #e2e8f0; line-height: 1.35; letter-spacing: -0.03em; }
    .article-body h3 { font-size: 1.2rem; font-weight: 700; color: #1e293b; margin-top: 2.25rem; margin-bottom: 1rem; line-height: 1.4; }
    .article-body p { font-size: 1.05rem; line-height: 1.9; color: #334155; margin-bottom: 1.4rem; word-break: keep-all; }
    .article-body ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1.5rem; color: #334155; font-size: 1.02rem; line-height: 1.85; }
    .article-body strong { color: #0f172a; font-weight: 700; }
    .article-body table { width: 100%; text-align: left; font-size: 0.875rem; border-collapse: collapse; margin: 1.75rem 0; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1rem; overflow: hidden; display: block; overflow-x: auto; }
    .article-body th { background-color: #f8fafc; padding: 0.85rem 1rem; font-weight: 700; color: #334155; border-bottom: 2px solid #e2e8f0; white-space: nowrap; }
    .article-body td { padding: 0.85rem 1rem; color: #475569; border-bottom: 1px solid #f1f5f9; vertical-align: top; line-height: 1.6; }
    .article-body tr:hover td { background-color: #f8fafc; }
    .article-body .tip-box { margin: 1.75rem 0; padding: 1.25rem; background-color: #f1f5f9; border-left: 4px solid #10b981; border-radius: 0 0.75rem 0.75rem 0; font-size: 0.925rem; line-height: 1.75; color: #334155; }
  </style>
</head>
<body class="min-h-screen flex flex-col justify-between">
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
      <a href="https://dasonitrip.com" class="flex items-center flex-shrink-0"><span class="text-2xl sm:text-3xl font-black text-brand-600 tracking-tight">DASONI</span></a>
      <nav class="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold text-slate-700">
        <a href="https://dasonitrip.com" class="hover:text-brand-600 transition-colors">여행지</a>
        <a href="https://dasonitrip.com" class="hover:text-brand-600 transition-colors">여행코스</a>
        <a href="https://dasonitrip.com" class="hover:text-brand-600 transition-colors">여행의 발견</a>
        <a href="https://dasonitrip.com" class="hover:text-brand-600 transition-colors">여행 가이드</a>
      </nav>
    </div>
  </header>

  <main class="flex-1 max-w-[860px] mx-auto w-full px-4 sm:px-6 py-6 sm:py-10">
    <nav class="flex items-center gap-2 text-xs text-slate-400 mb-4 font-medium">
      <a href="https://dasonitrip.com" class="hover:text-brand-600 transition-colors">홈</a><span>/</span>
      <span>여행지</span><span>/</span>
      <span class="text-slate-600 font-semibold">${category}</span>
    </nav>
    <header class="mb-6 sm:mb-8">
      <h1 class="text-2xl sm:text-3xl md:text-[2.25rem] font-black text-slate-900 leading-tight tracking-tight mb-4">${title}</h1>
      <div class="flex items-center justify-between py-3 border-y border-slate-200 text-xs sm:text-sm text-slate-400 font-medium">
        <span>발행일: ${published_at}</span>
        <span>읽는 시간 약 3분</span>
      </div>
    </header>
    <div class="relative aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden mb-8 shadow-sm bg-slate-100">
      <img src="${thumbnail}" alt="${title}" class="w-full h-full object-cover">
    </div>
    <section class="bg-brand-50/60 border border-brand-200 rounded-2xl p-5 sm:p-6 mb-10 shadow-sm">
      <div class="flex items-center gap-2 mb-3">
        <span class="w-2 h-2 rounded-full bg-brand-500"></span>
        <span class="text-sm sm:text-base font-bold text-brand-900 tracking-tight">이 글의 핵심 3줄 팩트 요약</span>
      </div>
      <ul class="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium list-none p-0 m-0">
        ${summaryHtml}
      </ul>
    </section>
    <article class="article-body">
      ${content}
      <div class="my-8 p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div class="flex items-center gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
          </div>
          <div>
            <h4 class="text-sm font-bold text-slate-900">${category} 중심부 좌표 및 길찾기</h4>
            <p class="text-xs text-slate-500">Google Maps 공식 경로 및 대중교통 동선 확인</p>
          </div>
        </div>
        <a href="https://maps.google.com/?q=${encodeURIComponent(map_query)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap">구글 지도에서 위치 보기 ↗</a>
      </div>
    </article>
    <section class="my-10 p-6 bg-slate-900 rounded-2xl text-white shadow-md border border-slate-800">
      <h3 class="text-base sm:text-lg font-bold text-white mb-2">실시간 숙소 & 투어 시크릿 특가 확인</h3>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">아고다 공식 제휴 코드가 자동 적용되어 최대 12% 추가 할인을 받으실 수 있습니다.</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a href="https://www.agoda.com" target="_blank" rel="sponsored nofollow" class="py-3 px-4 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs sm:text-sm font-bold text-center transition-colors">아고다에서 최저가 숙소 조회 ↗</a>
        <a href="https://www.klook.com" target="_blank" rel="sponsored nofollow" class="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs sm:text-sm font-bold text-center transition-colors border border-slate-700">현지 투어 & 티켓 할인 예약 ↗</a>
      </div>
      <p class="text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-800 text-center sm:text-left">※ 본 포스팅은 제휴마케팅 활동의 일환으로 일정액의 수수료를 제공받을 수 있습니다.</p>
    </section>
  </main>

  <footer class="bg-white border-t border-slate-200 mt-12 py-8 text-center text-xs text-slate-400">
    <p class="font-bold text-slate-600">DASONI — Editorial DataLab</p>
    <p class="pt-1">© 2027 Dasoni. All rights reserved.</p>
  </footer>
</body>
</html>`;

    // 5. Cloudflare KV에 글 저장
    if (env.DASONI_KV) {
      await env.DASONI_KV.put(`post:${safeSlug}`, fullHtml);
      
      // 메인 홈 피드용 목록 데이터도 KV에 최신순 누적 저장
      try {
        const rawList = await env.DASONI_KV.get("post_list");
        let list = rawList ? JSON.parse(rawList) : [];
        list = list.filter(item => item.slug !== safeSlug);
        list.unshift({
          slug: safeSlug,
          title,
          category,
          description,
          thumbnail,
          published_at,
          url: `https://dasonitrip.com/posts/${safeSlug}.html`
        });
        await env.DASONI_KV.put("post_list", JSON.stringify(list.slice(0, 30)));
      } catch (e) {}
    }

    // 6. 정확한 공식 도메인 URL로 성공 응답 반환
    return new Response(JSON.stringify({
      success: true,
      message: "성공적으로 글이 조립되어 배포되었습니다.",
      url: `https://dasonitrip.com/posts/${safeSlug}.html`,
      slug: safeSlug
    }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: "발행 처리 중 오류: " + error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
}
