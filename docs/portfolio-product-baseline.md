# 1.1 상품·사진 검수 기준

2026-12-06 19:45 KST에 Shop과 같은 Supabase 프로젝트에서 공개 카탈로그를 읽었다. 조회된 256개 상품 중 판매 중인 상품은 242개였다. 대표 상품과 비교 상품은 브랜드 `vans`, 공통 검색어 `하이`로 찾을 수 있다. 같은 이름의 상품도 있어 화면 검수에는 아래 ID를 사용한다.

| 구분 | 상품 ID | 카탈로그 모델명 | 가격 | 사이즈별 기준 재고 |
|---|---|---|---:|---|
| A · 조건 충족 | `07b12c7b-0121-4ff6-92be-7319f2667a03` | 하이 리이슈 | 110,902원 | 260mm 0개, 270mm 3개, 280mm 3개 |
| 시각 비교용 · B 후보 | `31f9743c-74d8-46bf-8685-9fb71f81b3d8` | 하이 플랫폼 | 136,954원 | 220~310mm, 10mm 단위 모두 3개 |

**B의 실제 재고 조건은 미충족이다.** 전체 조회 결과에서 270mm 재고가 0개이면서 다른 사이즈 재고가 양수인 상품은 0개였다. 현재 실제 카탈로그에서 270mm 필터를 적용하면 표의 두 상품 모두 결과에 남아야 한다. 1.3의 'A만 남는' 흐름을 개발 중 검증하려면 로컬 테스트 응답에서만 B 후보의 270mm를 0개로 둔다. 공개 스토어의 A/B 통과 판정은 조건을 충족하는 별도 검수 상품이 준비된 뒤 진행한다.

## 사진과 표기

| 상품 | 촬영자와 원본 | Shop이 읽는 사진 | 실물 사진 확인 |
|---|---|---|---|
| 하이 리이슈 | [Lucas Doddema · Unsplash 원본](https://unsplash.com/photos/person-wearing-white-and-blue-nike-sneakers-mrzz_1dNi6c) | [Supabase WebP](https://jrigsmyeoxklbottbscz.supabase.co/storage/v1/object/public/products/lucas-doddema-mrzz_1dNi6c-unsplash_11_11zon.webp?width=380&height=380&quality=80&format=webp) | 200 · 6000×4000. 체크 패턴 운동화 착용 장면 |
| 하이 플랫폼 | [Chelsea Massengill · Unsplash 원본](https://unsplash.com/photos/person-wearing-black-and-white-high-top-sneakers-KBgL_QA11xQ) | [Supabase WebP](https://jrigsmyeoxklbottbscz.supabase.co/storage/v1/object/public/products/chelsea-massengill-KBgL_QA11xQ-unsplash_1_11zon.webp?width=380&height=380&quality=80&format=webp) | 200 · 3872×2592. 흑백 하이톱 착용 장면 |

두 이미지 모두 Unsplash 원본 ID와 촬영자를 조회해 무료 사진임을 확인했고, 동일 비율로 축소해 카탈로그 파일과 대조했다. 상업적 사용을 포함하는 사진 이용 조건은 [Unsplash License](https://unsplash.com/license)에서 확인할 수 있다. 카탈로그 모델명은 DB 값이며 촬영자 설명은 브랜드 수준이다. 두 사진을 각 모델의 공식 제품컷으로 소개하거나, 이미지에서 추정한 색상을 공식 컬러명으로 단정하지 않는다.

## 실제 화면 검증

2026-12-06에 로컬 프로덕션 빌드와 실제 공개 카탈로그를 연결해 Chromium 380px·1280px에서 확인했다. 목록 카드로 두 모델의 상세를 각각 열고 상품명·원화 가격 일치, 이미지 디코딩, 사진 전체 표시와 가로 넘침 없음을 확인했다. 두 모델의 270mm 버튼은 선택 가능했고, 하이 리이슈의 260mm는 비활성 상태였다. 홈 카드에서도 같은 이름의 상품 상세가 열렸다.

내부 비교 자료는 [A 카드](qa/storefront-1-1/card-a-380.jpg), [B 후보 카드](qa/storefront-1-1/card-b-380.jpg), [모바일 상세](qa/storefront-1-1/detail-a-380.jpg), [데스크톱 상세](qa/storefront-1-1/detail-b-1280.jpg)에 보관한다.

홈의 다른 상품 이미지 요청 중 HTTP 400도 관찰했다. 위 두 기준 상품 이미지는 정상 로드됐으며 홈 전체 이미지 점검은 1.2·1.5에서 진행한다.
