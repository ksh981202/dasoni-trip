/**
 * DASONI TRIP — Central Affiliate Banner Manager (V2.0 고품질 매거진 디자인)
 */
async function renderAffiliateBanners(slotId = 'affiliate-banner-slot') {
  const slot = document.getElementById(slotId);
  if (!slot) return;

  try {
    const res = await fetch('/affiliate/banners.json');
    if (!res.ok) throw new Error('banners.json 로드 실패');
    const banners = await res.json();

    const activeBanners = banners.filter(b => b.active !== false);
    if (activeBanners.length === 0) {
      slot.innerHTML = '';
      return;
    }

    slot.innerHTML = activeBanners.map(banner => {
      // 테마별 감각적인 비주얼 에셋 분기
      const isAgoda = banner.id === 'agoda';

      if (isAgoda) {
        // [아고다 / 숙소 테마]: 신뢰감 있는 딥 슬레이트 & 에메랄드 포인트
        return `
          <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 text-white shadow-sm border border-slate-700/80 transition-all duration-300 hover:shadow-md hover:border-emerald-500/40 group">
            <!-- 은은한 배경 글로우 장식 -->
            <div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-emerald-500/10 blur-xl group-hover:bg-emerald-500/20 transition-all duration-500"></div>
            
            <div class="flex items-center justify-between mb-2.5">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 text-[11px] font-bold border border-emerald-500/30">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ${banner.badge || '숙소 단독 특가'}
              </span>
              <span class="text-xs text-slate-400 font-semibold tracking-wide">호텔 & 리조트</span>
            </div>

            <h4 class="text-[15px] font-black tracking-tight text-white mb-1 leading-snug">
              ${banner.title}
            </h4>
            <p class="text-xs text-slate-300 mb-4 font-normal leading-relaxed">
              ${banner.description}
            </p>

            <a href="${banner.url}" target="${banner.target || '_blank'}" rel="${banner.rel || 'sponsored nofollow'}" 
               class="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs text-center transition-all flex items-center justify-center gap-1.5 shadow-sm group-hover:scale-[1.01]">
              <span>${banner.btn_text || '아고다 쿠폰 받기'}</span>
              <svg class="w-3.5 h-3.5 text-slate-600 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </a>
          </div>
        `;
      } else {
        // [클룩 / 투어 테마]: 산뜻하고 생동감 있는 에메랄드 메인 카드
        return `
          <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 p-5 text-white shadow-sm border border-emerald-500/30 transition-all duration-300 hover:shadow-md hover:border-emerald-500/60 group">
            <!-- 은은한 배경 글로우 장식 -->
            <div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-emerald-400/10 blur-xl group-hover:bg-emerald-400/20 transition-all duration-500"></div>

            <div class="flex items-center justify-between mb-2.5">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-400/30">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>
                ${banner.badge || '투어 단독 특가'}
              </span>
              <span class="text-xs text-emerald-300/70 font-semibold tracking-wide">입장권 & 투어</span>
            </div>

            <h4 class="text-[15px] font-black tracking-tight text-white mb-1 leading-snug">
              ${banner.title}
            </h4>
            <p class="text-xs text-slate-300 mb-4 font-normal leading-relaxed">
              ${banner.description}
            </p>

            <a href="${banner.url}" target="${banner.target || '_blank'}" rel="${banner.rel || 'sponsored nofollow'}" 
               class="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs text-center transition-all flex items-center justify-center gap-1.5 shadow-sm group-hover:scale-[1.01]">
              <span>${banner.btn_text || '클룩 할인 예약하기'}</span>
              <svg class="w-3.5 h-3.5 text-slate-950 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </a>
          </div>
        `;
      }
    }).join('');

  } catch (err) {
    console.error('[AffiliateManager] 배너 렌더링 실패:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderAffiliateBanners('affiliate-banner-slot');
});
