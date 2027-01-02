/**
 * DASONI TRIP — Central Affiliate Banner Manager (V8.0 소프트 틴트 & 설명문 폰트 최적화 엔진)
 */
async function renderAffiliateBanners(slotId = 'affiliate-banner-slot') {
  const slot = document.getElementById(slotId);
  if (!slot) return;

  try {
    const res = await fetch('/affiliate/banners.json?v=' + Date.now());
    if (!res.ok) throw new Error('banners.json 로드 실패');
    const banners = await res.json();

    const activeBanners = banners.filter(b => b.active !== false);
    if (activeBanners.length === 0) {
      slot.innerHTML = '';
      return;
    }

    const cardsHtml = activeBanners.map(banner => {
      const isBlue = banner.theme === 'blue' || banner.id === 'agoda';

      // 포근하고 부드러운 소프트 파스텔 틴트 배경
      const cardBg = isBlue
        ? 'bg-gradient-to-br from-blue-50/60 via-white to-slate-50/50 border-blue-100/90 !border-l-blue-600 shadow-[0_2px_8px_rgba(37,99,235,0.04)]'
        : 'bg-gradient-to-br from-emerald-50/60 via-white to-slate-50/50 border-emerald-100/90 !border-l-emerald-600 shadow-[0_2px_8px_rgba(5,150,105,0.04)]';

      const badgeClass = isBlue
        ? 'bg-blue-100/70 text-blue-700 border-blue-200/60'
        : 'bg-emerald-100/70 text-emerald-800 border-emerald-200/60';

      const titleHoverClass = isBlue ? 'group-hover:text-blue-600' : 'group-hover:text-emerald-700';
      const btnStyle = isBlue ? 'background-color: #2563eb;' : 'background-color: #059669;';
      const btnHoverClass = isBlue ? 'hover:bg-blue-700' : 'hover:bg-emerald-700';

      const chipsHtml = (banner.chips || []).map(chip => `
        <span class="px-2.5 py-1 rounded-md bg-white text-slate-600 text-[11px] font-medium border border-slate-200/70 shadow-2xs">
          ${chip}
        </span>
      `).join('');

      return `
        <div class="rounded-2xl border border-l-4 ${cardBg} p-5 hover:shadow-md transition-all duration-300 group">
          <!-- 상단 배지 & 브랜드 영문명 -->
          <div class="flex items-center justify-between mb-3">
            <span class="px-2.5 py-0.5 rounded-full ${badgeClass} text-[11px] font-bold border shadow-2xs">
              ${banner.badge || '제휴 파트너'}
            </span>
            <span class="text-[11px] font-black tracking-wider text-slate-400">
              ${banner.sub_badge || (isBlue ? 'AGODA' : 'KLOOK')}
            </span>
          </div>

          <!-- 타이틀 -->
          <h4 class="text-[15px] sm:text-base font-black text-slate-900 leading-snug mb-1.5 ${titleHoverClass} transition-colors">
            ${banner.title}
          </h4>

          <!-- [요청사항 완벽 반영] 설명문 폰트 크기 확대: text-[13px] sm:text-sm -->
          <p class="text-[13px] sm:text-sm text-slate-600 leading-relaxed mb-4 font-normal">
            ${banner.description}
          </p>

          <!-- 포근한 화이트 안심 칩 태그 -->
          <div class="flex flex-wrap gap-1.5 mb-4">
            ${chipsHtml}
          </div>

          <!-- 풀 너비 액션 버튼 -->
          <a href="${banner.url}" target="${banner.target || '_blank'}" rel="${banner.rel || 'sponsored nofollow'}"
             style="${btnStyle}"
             class="w-full py-2.5 px-4 rounded-xl ${btnHoverClass} text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all duration-200 group-hover:scale-[1.01]">
            <span>${banner.btn_text || '바로가기'}</span>
            <span class="text-sm">→</span>
          </a>
        </div>
      `;
    }).join('');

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
