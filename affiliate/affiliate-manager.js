/**
 * DASONI TRIP — Central Affiliate Banner Manager (V5.0 실전형 화이트 라인 카드 엔진)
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

    const cardsHtml = activeBanners.map(banner => {
      const isBlue = banner.theme === 'blue';

      const borderLine = isBlue ? 'border-l-blue-600' : 'border-l-emerald-600';
      const badgeBg = isBlue ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100';
      const titleHover = isBlue ? 'group-hover:text-blue-600' : 'group-hover:text-emerald-700';
      const btnBg = isBlue ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700';

      const chipsHtml = (banner.chips || []).map(chip => `
        <span class="px-2 py-1 rounded-md bg-slate-100/80 text-slate-600 text-[11px] font-medium">
          ${chip}
        </span>
      `).join('');

      return `
        <div class="bg-white rounded-2xl border border-slate-200/90 border-l-4 ${borderLine} p-5 shadow-sm hover:shadow-md transition-all duration-300 group">
          <!-- 상단 배지 & 브랜드 영문명 -->
          <div class="flex items-center justify-between mb-3">
            <span class="px-2 py-0.5 rounded ${badgeBg} text-[11px] font-bold border">
              ${banner.badge || '제휴 파트너'}
            </span>
            <span class="text-[11px] font-black tracking-wider text-slate-400">
              ${banner.sub_badge || ''}
            </span>
          </div>

          <!-- 타이틀 -->
          <h4 class="text-[15px] sm:text-base font-black text-slate-900 leading-snug mb-1.5 ${titleHover} transition-colors">
            ${banner.title}
          </h4>

          <!-- 설명문 -->
          <p class="text-xs text-slate-500 leading-relaxed mb-3.5 font-normal">
            ${banner.description}
          </p>

          <!-- 안심 칩 태그 -->
          <div class="flex flex-wrap gap-1.5 mb-4">
            ${chipsHtml}
          </div>

          <!-- 풀 너비 액션 버튼 -->
          <a href="${banner.url}" target="${banner.target || '_blank'}" rel="${banner.rel || 'sponsored nofollow'}"
             class="w-full py-2.5 px-4 rounded-xl ${btnBg} text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all duration-200 group-hover:scale-[1.01]">
            <span>${banner.btn_text || '바로가기'}</span>
            <span class="text-sm">→</span>
          </a>
        </div>
      `;
    }).join('');

    // 하단 은은한 면책 문구 자동 동봉
    slot.innerHTML = `
      <div class="space-y-4">
        ${cardsHtml}
        <p class="text-[11px] text-slate-400 text-center leading-normal pt-1">
          ※ 제휴 링크 예약 시 소정의 수수료가 지원되며, 결제 금액은 동일합니다.
        </p>
      </div>
    `;

  } catch (err) {
    console.error('[AffiliateManager] 배너 렌더링 실패:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderAffiliateBanners('affiliate-banner-slot');
});
