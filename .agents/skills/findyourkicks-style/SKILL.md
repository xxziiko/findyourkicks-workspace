---
name: findyourkicks-style
description: FindYourKicks Shop·Admin의 React 컨트롤과 SCSS를 구현하거나 리뷰할 때 사용한다. 기존 디자인시스템의 컴포넌트와 토큰을 먼저 선택하고 사용자가 요청한 UX 변경 범위를 지킨다.
---

# FindYourKicks 스타일

## 기존 컨트롤부터 선택한다

- 버튼은 [공통 Button](../../../packages/shared/components/Button.tsx)의 variant, size, radius, disabled, isLoading을 사용한다. 예를 들어 사이즈 선택은 primary/secondary와 aria-pressed에 연결한다. 배경·테두리·포커스·비활성 상태를 화면마다 복제하지 않는다.
- Shop 체크박스는 [CheckBox](../../../apps/shop/src/shared/components/CheckBox.tsx)와 label, 수량은 [QuantityController](../../../apps/shop/src/shared/components/QuantityController.tsx)를 먼저 확인한다. 다른 요소는 [공통 컴포넌트 목록](../../../packages/shared/components/index.ts)과 해당 앱의 shared에서 찾는다.
- 링크는 링크로 유지한다. 전체가 링크인 상품 카드나 배너에 Button을 중첩하지 않는다. 네이티브 검색 입력·select에 맞는 공통 컨트롤이 없으면 해당 요소와 기존 토큰을 사용한다. 공통 Carousel은 모달과 스크롤 잠금 동작이 있으므로 일반 홈 배너에 그대로 적용하지 않는다.

## 화면 SCSS의 범위를 지킨다

- 색상·반경·글자 크기는 [variables.scss](../../../packages/shared/styles/variables.scss), 정렬·브레이크포인트는 [mixins.scss](../../../packages/shared/styles/mixins.scss), 버튼 상태는 [Button.module.scss](../../../packages/shared/components/Button.module.scss)를 따른다. 화면 모듈에는 필요한 열 배치·간격·프레임 등 레이아웃을 둔다.
- --background와 --foreground는 [global.scss](../../../packages/shared/styles/global.scss)의 body 테마 변수다. 패널의 $secondary, 글자와 선택 표시의 $primary를 화면 파일에서 임의로 교체하거나 같은 속성에 덧씌우지 않는다. 테마 변경이 목적이면 공통 정의와 소비 화면의 대비를 함께 검토한다.
- 토큰과 같은 색상·반경을 raw 값이나 화면별 변수로 다시 만들지 않는다. 한 화면을 위해 새 스타일 래퍼나 간격 체계를 도입하지 않는다. 합의된 상품 사진 규격과 외부 위젯 옵션은 해당 레이아웃에 둔다.

## 요청된 UX만 바꾼다

- 레퍼런스는 제안의 근거다. 추가 배지·문구·아이콘, 제스처·자동재생·링크 목적지 변경은 사용자 요청 또는 승인 후 구현한다.
- 현재 기준은 홈 배너의 터치 스와이프·반복·3초 자동재생·페이지 점, 상품 이미지의 기존 크기와 cover, 옵션 행의 수량과 하단 합계다. 새 요청이 이 동작을 바꾸면 확인 기준도 함께 갱신한다.
- 변경한 컨트롤의 포커스·선택·품절·비활성과 정상 진입 경로를 확인한다. 이미지 크기는 380/768/1280px에서 실측한다. 코드 수정이나 자동 검사만으로 사용자의 인수검수 진행률을 올리지 않는다.
