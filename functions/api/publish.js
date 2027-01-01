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
    const { title, slug, category, description, thumbnail, summary, content, published_at } = payload;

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

    const summaryListHtml = Array.isArray(summary) && summary.length > 0
      ? summary.map(item => `<li class="flex items-start gap-2.5 mb-2"><span class="text-emerald-400 font-bold shrink-0">✓</span><span>${item}</span></li>`).join("")
      : `<li class="flex items-start gap-2.5 mb-2"><span class="text-emerald-400 font-bold shrink-0">✓</span><span>${description || title}</span></li>`;

    // 메인 홈과 100% 동일한 헤더 + 우측 롤링 추천 사이드바 + 공식 다크 푸터 조립
    const fullHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — 다소니트립</title>
  <meta name="description" content="${description || title}" />
  <link rel="canonical" href="https://dasonitrip.com/posts/${safeSlug}.html" />

  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            brand: {
              50: '#ecfdf5',
              100: '#d1fae5',
              500: '#10b981',
              600: '#059669',
              700: '#047857',
              900: '#064e3b'
            }
          }
        }
      }
    }
  </script>

  <!-- SUIT 웹폰트 공식 CDN -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sun-typeface/suit@2.2.0/fonts/web/suit.css" />
  <style>
    * {
      font-family: 'SUIT', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif !important;
      letter-spacing: -0.025em;
    }
    .nav-item {
      position: relative;
      padding: 0.5rem 0.85rem;
      border-radius: 0.75rem;
      transition: all 0.2s ease;
    }
    .nav-item:hover {
      background-color: #f1f5f9;
      color: #059669 !important;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col justify-between">

  <!-- ================= 01. 공식 글로벌 헤더 ================= -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between gap-6">
      <a href="/" class="flex items-center flex-shrink-0 group">
        <span class="text-2xl sm:text-[1.75rem] font-black tracking-tighter text-slate-900 group-hover:text-brand-600 transition-colors">
          DASONI
        </span>
      </a>

      <nav class="hidden lg:flex items-center gap-1 text-sm font-extrabold text-slate-700">
        <a href="/" class="nav-item">전체</a>
        <a href="/" class="nav-item">여행지</a>
        <a href="/" class="nav-item">여행코스</a>
        <a href="/" class="nav-item">여행의 발견</a>
        <a href="/" class="nav-item">여행 가이드</a>
      </nav>

      <div>
        <a href="/" class="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-200 transition-colors">
          ← 메인 홈으로 가기
        </a>
      </div>
    </div>
  </header>

  <!-- ================= 02. 상세 본문 2단 레이아웃 ================= -->
  <main class="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      
      <!-- [좌측 8열]: 글 본문 영역 -->
      <article class="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm leading-relaxed">
        <div class="pb-6 mb-8 border-b border-slate-100">
          <div class="flex items-center gap-2.5 text-xs font-bold text-emerald-600 mb-3">
            <span class="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200">${safeCategory}</span>
            <span class="text-slate-300">·</span>
            <span class="text-slate-400 font-medium">${safeDate} 발행</span>
          </div>
          <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4 tracking-tight">
            ${title}
          </h1>
          <p class="text-sm sm:text-base text-slate-500 leading-relaxed font-normal">
            ${description || ""}
          </p>
        </div>

        <div class="my-8 p-6 rounded-2xl bg-slate-900 text-white shadow-md border border-slate-800">
          <div class="text-[11px] font-extrabold text-emerald-400 tracking-widest uppercase mb-3 flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>DASONI FACT SUMMARY</span>
          </div>
          <ul class="text-xs sm:text-sm text-slate-200 leading-relaxed space-y-1.5">
            ${summaryListHtml}
          </ul>
        </div>

        <figure class="my-8 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <img src="${safeThumb}" alt="${title}" class="w-full aspect-[16/9] object-cover" loading="lazy">
        </figure>

        <div class="article-body text-slate-800 leading-relaxed text-[16px] sm:text-[17px] space-y-4">
          ${content}
        </div>
      </article>

      <!-- [우측 4열]: 고정 사이드바 (추천 여행 + 제휴 배너) -->
      <aside class="lg:col-span-4 flex flex-col gap-6 sticky top-24">
        <div class="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <div class="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
            <h3 class="text-sm font-black text-slate-900 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              지금 떠나기 좋은 추천 여행
            </h3>
            <span class="text-[11px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              PICK 5
            </span>
          </div>
          <div class="space-y-3.5">
            <a href="/posts/danang-mykhe-oceanview-hotel-guide.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">1</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
                다낭 숙소 어디로 잡을까요? 미케비치·한강·호이안 가성비 오션뷰 리조트 스펙 완벽 비교
              </p>
            </a>
            <a href="/posts/gangneung-2n3d-travel-guide.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">2</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
                강릉 2박 3일 여행지 이렇게 준비 해 보세요: KTX 시간표부터 오션뷰 숙소 총정리
              </p>
            </a>
            <a href="/posts/osaka-first-trip-3n4d-itinerary-hotel-guide.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">3</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
                오사카 처음이라면 이대로만 가세요! 3박 4일 실패 없는 황금 동선과 숙소 위치 추천
              </p>
            </a>
          </div>
        </div>

        <div class="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-5 sm:p-6 text-white shadow-md border border-slate-700/60">
          <div class="flex items-center justify-between mb-3">
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
              EXCLUSIVE PARTNERSHIP
            </span>
            <span class="text-[11px] text-slate-400 font-medium">공식 제휴 특가</span>
          </div>
          <h4 class="text-base sm:text-lg font-black tracking-tight mb-1.5">
            전 세계 숙소 & 투어 시크릿 할인
          </h4>
          <p class="text-xs text-slate-300 leading-relaxed mb-5 font-normal">
            다소니 독자 전용 아고다 최대 12% 추가 할인 및 클룩 현지 액티비티 즉시 할인 쿠폰팩을 제공합니다.
          </p>
          <div class="grid grid-cols-2 gap-2">
            <a href="https://www.agoda.com" target="_blank" rel="sponsored nofollow" class="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs text-center transition-colors flex items-center justify-center gap-1 shadow-sm">
              <span>아고다 쿠폰</span>
              <span class="text-[10px]">↗</span>
            </a>
            <a href="https://www.klook.com" target="_blank" rel="sponsored nofollow" class="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs text-center transition-colors border border-slate-600 flex items-center justify-center gap-1">
              <span>클룩 투어할인</span>
              <span class="text-[10px]">↗</span>
            </a>
          </div>
        </div>
      </aside>

    </div>
  </main>

  <!-- ================= 03. 공식 글로벌 다크 푸터 ================= -->
  <footer class="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 px-4 sm:px-6 mt-16 w-full">
    <div class="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
      <div>
        <span class="text-xl font-black tracking-tight text-white">DASONI</span>
      </div>
      <div class="flex items-center gap-6 text-xs text-slate-300 font-medium">
        <a href="/terms.html" class="hover:text-emerald-400 transition-colors">이용약관</a>
        <span class="text-slate-700">|</span>
        <a href="/privacy.html" class="hover:text-emerald-400 transition-colors">개인정보처리방침</a>
        <span class="text-slate-700">|</span>
        <a href="mailto:contact@dasonitrip.com" class="hover:text-emerald-400 transition-colors">문의하기</a>
      </div>
    </div>
    <div class="max-w-[1240px] mx-auto mt-6 pt-6 border-t border-slate-800/80 text-center text-xs text-slate-500 leading-relaxed font-normal">
      <p class="mb-1 text-slate-400">
        ※ 본 사이트에 게시된 콘텐츠는 제휴마케팅 활동의 일환으로 예약 링크 경유 시 일정액의 수수료를 제공받을 수 있으며, 예약자에게 추가 비용은 발생하지 않습니다.
      </p>
      <p>© 2027 DASONI TRIP. All rights reserved.</p>
    </div>
  </footer>

</body>
</html>`;

    // 3. KV 저장 및 목록 동기화
    if (env.DASONI_KV) {
      await env.DASONI_KV.put(`post:${safeSlug}`, fullHtml);

      let currentList = [];
      try {
        const rawList = await env.DASONI_KV.get("post_list");
        if (rawList) currentList = JSON.parse(rawList);
      } catch (e) {}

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
      message: "성공적으로 글이 조립되어 배포되었습니다.",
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
