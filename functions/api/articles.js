// functions/api/articles.js
export async function onRequestGet(context) {
  const { env } = context;

  try {
    let list = [];
    if (env.DASONI_KV) {
      const raw = await env.DASONI_KV.get("post_list");
      if (raw) {
        list = JSON.parse(raw);
      }
    }

    // 만약 KV가 아직 비어있다면 기본 시드 글 2개 반환
    if (!list || list.length === 0) {
      list = [
        {
          slug: "osaka-first-trip-3n4d-itinerary-hotel-guide",
          title: "오사카 처음이라면 이대로만 가세요! 3박 4일 실패 없는 황금 동선과 숙소 위치 추천",
          category: "여행코스",
          description: "난바와 우메다 숙소 장단점 비교부터 라피트 예매, 1인 경비 총정리까지 실패 없는 오사카 3박 4일 가이드",
          thumbnail: "https://images.unsplash.com/photo-1590559899731-a382839e5549?auto=format&fit=crop&w=800&q=80",
          published_at: "2027년 1월 1일",
          url: "/posts/osaka-first-trip-3n4d-itinerary-hotel-guide.html"
        },
        {
          slug: "gangneung-2n3d-travel-guide",
          title: "강릉 2박 3일 여행지 이렇게 준비 해 보세요: KTX 시간표부터 오션뷰 숙소 총정리",
          category: "여행코스",
          description: "안목해변과 경포대, 초당순두부마을 동선 낭비 없는 2박 3일 힐링 코스",
          thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          published_at: "2027년 1월 1일",
          url: "/posts/gangneung-2n3d-travel-guide.html"
        }
      ];
    }

    return new Response(JSON.stringify(list), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60" // 1분 캐시
      }
    });
  } catch (err) {
    return new Response(JSON.stringify([]), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
}
