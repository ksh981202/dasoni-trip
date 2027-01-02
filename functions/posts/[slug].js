// functions/posts/[slug].js
export async function onRequestGet(context) {
  const { params, env } = context;
  const rawSlug = params.slug ? params.slug.replace(/\.html$/, "") : "";

  if (!rawSlug || !env.DASONI_KV) {
    return new Response("글을 찾을 수 없습니다.", { status: 404 });
  }

  // 1. KV에서 글 데이터 조회
  const rawData = await env.DASONI_KV.get(`post:${rawSlug}`);

  if (!rawData) {
    return new Response("<!DOCTYPE html><html lang='ko'><head><meta charset='utf-8'></head><body style='padding:40px;font-family:sans-serif;'><h2>글을 불러오는 중입니다. 잠시 후 새로고침해 주세요.</h2></body></html>", {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // 2. 제목 및 설명 추출
  let titleMatch = rawData.match(/<h1[\s\S]*?>([\s\S]*?)<\/h1>/i);
  let pageTitle = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : "다소니트립 여행 가이드";

  let descMatch = rawData.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/i);
  let pageDesc = descMatch ? descMatch[1].trim() : "신뢰할 수 있는 공식 안내와 검증된 경로 기반의 팩트 여행 가이드";

  // 3. 본문 정제: 제목 하단 밋밋한 회색 설명문은 본문에서 제거하고, 순수 본문(content)을 바로 연결
  let cleanBody = rawData;

  const startIdx = cleanBody.indexOf('<div class="pb-6 mb-8 border-b');
  if (startIdx !== -1) {
    cleanBody = cleanBody.substring(startIdx);
  }

  // [핵심 적용] 제목 바로 밑에 고정 출력되던 회색 description 텍스트 문단만 정확히 화면에서 제거
  // (구글 SEO용 메타태그에는 아래 <head>에서 완벽하게 유지됩니다)
  cleanBody = cleanBody.replace(/<p class="text-sm sm:text-base text-slate-600[^>]*>[\s\S]*?<\/p>/i, "");
  cleanBody = cleanBody.replace(/<p class="text-xs sm:text-sm text-slate-600[^>]*>[\s\S]*?<\/p>/i, "");

  // 외곽 프레임만 정확히 제거 (본문 내부 보호)
  cleanBody = cleanBody.replace(/<!DOCTYPE[\s\S]*?<body[^>]*>/i, "");
  cleanBody = cleanBody.replace(/<header[\s\S]*?<\/header>/gi, "");
  cleanBody = cleanBody.replace(/<footer[\s\S]*?<\/footer>/gi, "");
  cleanBody = cleanBody.replace(/<\/body>[\s\S]*?<\/html>/i, "");
  cleanBody = cleanBody.replace(/<div class="footer[\s\S]*?<\/div>/gi, "");
  cleanBody = cleanBody.replace(/DASONI\s*—\s*Editorial DataLab[\s\S]*?rights reserved\./gi, "");

  // 본문 뒤에 붙은 옛날 사이드바만 특정하여 제거
  cleanBody = cleanBody.replace(/<aside class="lg:col-span-4[\s\S]*?<\/aside>/gi, "");
  cleanBody = cleanBody.replace(/<!--\s*우측 사이드바[\s\S]*?<\/aside>/gi, "");

  // 레이아웃 껍데기 및 폭 제한 태그 해제
  cleanBody = cleanBody.replace(/<main[^>]*>/gi, "");
  cleanBody = cleanBody.replace(/<\/main>/gi, "");
  cleanBody = cleanBody.replace(/<div class="grid grid-cols-1 lg:grid-cols-12[^>]*>/gi, "");
  cleanBody = cleanBody.replace(/max-w-\[[^\]]+\]/gi, "w-full");

  // 4. 공식 로고 이미지가 반영된 단일 12그리드 조립
  const finalHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle} — 다소니트립</title>
  <meta name="description" content="${pageDesc}" />
  <link rel="canonical" href="https://dasonitrip.com/posts/${rawSlug}.html" />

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

  <!-- SUIT 웹폰트 CDN -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sun-typeface/suit@2.2.0/fonts/web/suit.css" />
  <style>
    * {
      font-family: 'SUIT', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif !important;
      letter-spacing: -0.025em;
    }
    .article-wrap p {
      margin-bottom: 1.25rem;
      line-height: 1.85;
      color: #334155;
      word-break: keep-all;
    }

    /* 모바일 표 글자 깨짐 및 찌그러짐 방지 */
    .article-wrap table {
      width: 100% !important;
      min-width: 580px !important;
      border-collapse: collapse !important;
    }
    .article-wrap th, .article-wrap td {
      white-space: normal !important;
      word-break: keep-all !important;
      padding: 10px 14px !important;
      vertical-align: middle !important;
    }
    .article-wrap .overflow-x-auto {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col justify-between">

  <!-- ================= 01. 공식 글로벌 헤더 (정식 나침반 로고 탑재) ================= -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
      
      <!-- 로고 (정식 나침반 이미지 적용) -->
      <a href="/" class="flex items-center flex-shrink-0 group">
        <img src="/logo.png" alt="DASONI TRIP" class="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105" />
      </a>

      <!-- 중앙 검색창 -->
      <div class="hidden md:flex flex-1 max-w-md mx-4">
        <form action="/" method="GET" class="relative w-full">
          <input 
            type="text" 
            name="search"
            placeholder="어디로 떠나세요? (예: 다낭, 오사카, 도쿄)" 
            class="w-full pl-10 pr-4 py-2 bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-xs sm:text-sm rounded-full border border-transparent focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-all placeholder:text-slate-400 font-medium"
          />
          <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </form>
      </div>

      <!-- 우측 카테고리 알약 탭 -->
      <nav class="hidden lg:flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
        <a href="/" class="px-3.5 py-1.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 transition-colors">전체</a>
        <a href="/#category=여행지" class="px-3.5 py-1.5 rounded-full text-slate-600 hover:text-brand-600 hover:bg-slate-100 transition-colors">여행지</a>
        <a href="/#category=여행코스" class="px-3.5 py-1.5 rounded-full text-slate-600 hover:text-brand-600 hover:bg-slate-100 transition-colors">여행코스</a>
        <a href="/#category=여행의 발견" class="px-3.5 py-1.5 rounded-full text-slate-600 hover:text-brand-600 hover:bg-slate-100 transition-colors">여행의 발견</a>
        <a href="/#category=여행 가이드" class="px-3.5 py-1.5 rounded-full text-slate-600 hover:text-brand-600 hover:bg-slate-100 transition-colors">여행 가이드</a>
      </nav>

      <!-- 모바일 전용: 삼선 햄버거 버튼 -->
      <div class="flex lg:hidden items-center">
        <button type="button" onclick="openDetailDrawer()" class="p-2 -mr-1 rounded-xl text-slate-700 hover:text-emerald-600 hover:bg-slate-100 transition-colors focus:outline-none" aria-label="메뉴 열기">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
      </div>

    </div>
  </header>

  <!-- ================= 모바일 슬라이드 드로어 메뉴 ================= -->
  <div id="detail-drawer-backdrop" onclick="closeDetailDrawer()" class="fixed inset-0 bg-slate-900/50 z-50 hidden transition-opacity duration-300 opacity-0"></div>
  <div id="detail-drawer-menu" class="fixed top-0 right-0 bottom-0 w-[280px] bg-white z-50 shadow-2xl flex flex-col justify-between transform translate-x-full transition-transform duration-300 ease-in-out p-6">
    <div>
      <div class="flex items-center justify-between pb-5 border-b border-slate-100">
        <img src="/logo.png" alt="DASONI TRIP" class="h-7 w-auto object-contain" />
        <button type="button" onclick="closeDetailDrawer()" class="p-2 -mr-2 text-slate-400 hover:text-slate-700 focus:outline-none" aria-label="메뉴 닫기">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      <nav class="flex flex-col gap-2 mt-6">
        <a href="/" class="px-4 py-3 rounded-xl font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">전체 가이드</a>
        <a href="/#category=여행지" class="px-4 py-3 rounded-xl font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">여행지</a>
        <a href="/#category=여행코스" class="px-4 py-3 rounded-xl font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">여행코스</a>
        <a href="/#category=여행의 발견" class="px-4 py-3 rounded-xl font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">여행의 발견</a>
        <a href="/#category=여행 가이드" class="px-4 py-3 rounded-xl font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">여행 가이드</a>
      </nav>
    </div>
    <div class="pt-6 border-t border-slate-100">
      <a href="/" class="w-full block py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-center rounded-xl font-bold text-sm shadow-sm transition-colors">
        메인 홈으로 이동
      </a>
    </div>
  </div>

  <!-- ================= 02. 메인과 100% 동일한 단일 12그리드 ================= -->
  <main class="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 sm:py-10 flex-1 w-full">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
      
      <!-- [좌측 8열]: 본문 카드 (제목 바로 아래 회색 문단 삭제 완료) -->
      <article class="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-10 shadow-sm leading-relaxed article-wrap w-full overflow-hidden">
        ${cleanBody}
      </article>

      <!-- [우측 4열]: 사이드바 (추천 여행 + 제휴 배너) -->
      <aside class="lg:col-span-4 flex flex-col gap-6 sticky top-24 w-full">
        
        <!-- 지금 떠나기 좋은 추천 여행 -->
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
          <div class="space-y-3">
            <a href="/posts/paris-eiffel-tower-photo-spots-halfday-course.html" class="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group">
              <span class="w-7 h-7 rounded-full bg-brand-50 text-brand-700 text-xs sm:text-sm font-black flex items-center justify-center flex-shrink-0 border border-brand-200">1</span>
              <p class="text-sm sm:text-[15px] font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-relaxed flex-1">
                파리 에펠탑 인생샷 동선: 트로카데로부터 센강 유람선까지 실패 없는 반일 코스
              </p>
            </a>
            <a href="/posts/yosemite-falls-mist-trail-1day-itinerary.html" class="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group">
              <span class="w-7 h-7 rounded-full bg-brand-50 text-brand-700 text-xs sm:text-sm font-black flex items-center justify-center flex-shrink-0 border border-brand-200">2</span>
              <p class="text-sm sm:text-[15px] font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-relaxed flex-1">
                요세미티 폭포 1일 트레킹 코스: 로어·어퍼 폭포와 미스트 트레일 최적 동선
              </p>
            </a>
            <a href="/posts/busan-haeundae-gijang-2n3d-itinerary-budget.html" class="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group">
              <span class="w-7 h-7 rounded-full bg-brand-50 text-brand-700 text-xs sm:text-sm font-black flex items-center justify-center flex-shrink-0 border border-brand-200">3</span>
              <p class="text-sm sm:text-[15px] font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-relaxed flex-1">
                부산 2박 3일 여행 코스: 해운대·기장 동선과 경비 총정리
              </p>
            </a>
          </div>
        </div>

        <!-- 공식 제휴마케팅 배너 -->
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

  <!-- ================= 03. 공식 글로벌 푸터 ================= -->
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

  <!-- 모바일 드로어 제어 스크립트 -->
  <script>
    function openDetailDrawer() {
      const backdrop = document.getElementById('detail-drawer-backdrop');
      const drawer = document.getElementById('detail-drawer-menu');
      if (backdrop && drawer) {
        backdrop.classList.remove('hidden');
        setTimeout(() => {
          backdrop.classList.remove('opacity-0');
          drawer.classList.remove('translate-x-full');
        }, 10);
      }
    }
    function closeDetailDrawer() {
      const backdrop = document.getElementById('detail-drawer-backdrop');
      const drawer = document.getElementById('detail-drawer-menu');
      if (backdrop && drawer) {
        backdrop.classList.add('opacity-0');
        drawer.classList.add('translate-x-full');
        setTimeout(() => {
          backdrop.classList.add('hidden');
        }, 300);
      }
    }
  </script>

</body>
</html>`;

  return new Response(finalHtml, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60"
    }
  });
}
