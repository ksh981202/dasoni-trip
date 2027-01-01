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

  // 3. 본문 정제: 본문을 중간에 잘라먹는 위험한 indexOf('<aside') 완전 삭제!
  let cleanBody = rawData;

  // 제목/발행일 이전의 쓰레기 태그만 안전하게 시작점 맞추기
  const startIdx = cleanBody.indexOf('<div class="pb-6 mb-8 border-b');
  if (startIdx !== -1) {
    cleanBody = cleanBody.substring(startIdx);
  }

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

  // 4. 메인과 100% 동일한 공식 12그리드 단일 조립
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
    .nav-item {
      padding: 0.5rem 0.85rem;
      border-radius: 0.75rem;
      transition: all 0.2s ease;
    }
    .nav-item:hover {
      background-color: #f1f5f9;
      color: #059669 !important;
    }
    .article-wrap p {
      margin-bottom: 1.25rem;
      line-height: 1.85;
      color: #334155;
      word-break: keep-all;
    }

    /* [핵심 해결] 모바일에서 표 글자가 세로로 찌그러지는 현상 완벽 방지 */
    .article-wrap table {
      width: 100% !important;
      min-width: 580px !important; /* 모바일에서도 표가 최소 580px을 유지하여 글자가 절대 안 찌그러짐 */
      border-collapse: collapse !important;
    }
    .article-wrap th, .article-wrap td {
      white-space: normal !important;
      word-break: keep-all !important; /* 단어가 중간에 끊기지 않고 정상적으로 줄바꿈 */
      padding: 10px 14px !important;
      vertical-align: middle !important;
    }
    .article-wrap .overflow-x-auto {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important; /* 모바일에서 부드러운 가로 스와이프 터치 지원 */
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col justify-between">

  <!-- ================= 01. 메인과 동일한 공식 글로벌 헤더 ================= -->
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

  <!-- ================= 02. 메인과 100% 동일한 단일 12그리드 ================= -->
  <main class="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
      
      <!-- [좌측 8열]: 잘림 없는 온전한 본문 카드 -->
      <article class="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm leading-relaxed article-wrap w-full overflow-hidden">
        ${cleanBody}
      </article>

      <!-- [우측 4열]: 본문 바로 옆에 붙는 사이드바 (추천 여행 + 제휴 배너) -->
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
          <div class="space-y-3.5">
            <a href="/posts/paris-eiffel-tower-photo-spots-halfday-course.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">1</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
                파리 에펠탑 인생샷 동선: 트로카데로부터 센강 유람선까지 실패 없는 반일 코스
              </p>
            </a>
            <a href="/posts/yosemite-falls-mist-trail-1day-itinerary.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">2</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
                요세미티 폭포 1일 트레킹 코스: 로어·어퍼 폭포와 미스트 트레일 최적 동선
              </p>
            </a>
            <a href="/posts/busan-haeundae-gijang-2n3d-itinerary-budget.html" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
              <span class="w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-black flex items-center justify-center flex-shrink-0 border border-brand-200">3</span>
              <p class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug flex-1">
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
