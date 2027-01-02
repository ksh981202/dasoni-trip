/**
 * DASONI TRIP — Central Affiliate Banner Manager
 * banners.json 데이터를 기반으로 메인 및 상세페이지에 제휴 배너를 동적으로 렌더링합니다.
 */
async function renderAffiliateBanners(slotId = 'affiliate-banner-slot') {
  const slot = document.getElementById(slotId);
  if (!slot) return;

  try {
    const res = await fetch('/affiliate/banners.json');
    if (!res.ok) throw new Error('banners.json 로드 실패');
    const banners = await res.json();

    // 활성화된 배너만 필터링
    const activeBanners = banners.filter(b => b.active !== false);
    if (activeBanners.length === 0) {
      slot.innerHTML = '';
      return;
    }

    slot.innerHTML = activeBanners.map(banner => {
      // 테마별 색상 클래스 분기
      const isEmerald = banner.theme === 'emerald';
      const isBlue = banner.theme === 'blue';
      
      const cardBg = isEmerald 
        ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 border-emerald-500/30' 
        : (isBlue ? 'bg-gradient-to-br from-blue-950 via-slate-900 to-slate-900 border-blue-500/30' : 'bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700/60');
      
      const badgeBg = isEmerald 
        ? 'text-emerald-400 bg-emerald-950/80 border-emerald-500/30' 
        : (isBlue ? 'text-blue-400 bg-blue-950/80 border-blue-500/30' : 'text-emerald-400 bg-emerald-950/80 border-emerald-500/30');

      const btnBg = isEmerald
        ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
        : (isBlue ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600');

      return `
        <div class="${cardBg} rounded-3xl p-5 sm:p-6 text-white shadow-md border transition-all duration-300 hover:shadow-lg">
          <div class="flex items-center justify-between mb-3">
            <span class="text-[10px] font-extrabold uppercase tracking-wider ${badgeBg} px-2 py-0.5 rounded border">
              ${banner.badge || 'EXCLUSIVE PARTNERSHIP'}
            </span>
            <span class="text-[11px] text-slate-400 font-medium">공식 제휴 특가</span>
          </div>
          <h4 class="text-base sm:text-lg font-black tracking-tight mb-1.5 leading-snug">
            ${banner.title}
          </h4>
          <p class="text-xs text-slate-300 leading-relaxed mb-5 font-normal">
            ${banner.description}
          </p>
          <div>
            <a href="${banner.url}" target="${banner.target || '_blank'}" rel="${banner.rel || 'sponsored nofollow'}" 
               class="w-full py-2.5 px-4 rounded-xl ${btnBg} font-black text-xs text-center transition-colors flex items-center justify-center gap-1 shadow-sm">
              <span>${banner.btn_text || '할인 혜택 확인하기'}</span>
              <span class="text-[10px]">↗</span>
            </a>
          </div>
        </div>
      `;
    }).join('');

  } catch (err) {
    console.error('[AffiliateManager] 배너 렌더링 실패:', err);
  }
}

// DOM 로드 즉시 슬롯에 주입
document.addEventListener('DOMContentLoaded', () => {
  renderAffiliateBanners('affiliate-banner-slot');
});
