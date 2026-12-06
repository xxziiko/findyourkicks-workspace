#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────
# Shop 장바구니 시나리오
# ← cart-flow.test.ts
# ─────────────────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "${SCRIPT_DIR}/../../lib.sh"

SESSION="${SESSION:-qa-shop-cart}"
scenario_header "Shop 장바구니 플로우"

# 로그인 먼저
new_session "qa-shop-cart"
ab_login_shop || { fail "Shop 로그인 실패"; summary; exit 1; }

# ── 1. 상품 → 사이즈 선택 → 장바구니 추가 ──
ab_open "${SHOP_URL}/product/07b12c7b-0121-4ff6-92be-7319f2667a03"
ab find role button click --name "270mm" --exact
ab find role button click --name "장바구니 담기" --exact
ab wait --text "장바구니에 담았습니다."
pass "270mm 선택 후 장바구니 추가 성공 응답 확인"

# ── 2. 성공 메시지에서 장바구니로 이동해 실제 담긴 상품 확인 ──
ab find role link click --name "장바구니 보기" --exact
wait_for_url_change "/cart" 10
assert_url "/cart" "장바구니로 이동"
ab wait --text "하이 리이슈"
pass "추가한 상품이 장바구니에 표시됨"

# ── 4. 주문하기 → /checkout 이동 ──
order_ref=$(ab snapshot -i 2>/dev/null | grep -i '주문하기' | grep -o 'ref=e[0-9]*' | head -1 | sed 's/ref=//')
if [ -n "$order_ref" ]; then
  ab click "@$order_ref" 2>/dev/null || true
else
  ab eval "[...document.querySelectorAll('button')].find(b=>b.textContent.includes('주문하기'))?.click()" 2>/dev/null || true
fi
wait_for_url_change "/checkout/" 10 || true
assert_url "/checkout/" "주문하기 → checkout 페이지 이동"

ab_close

# ── 결과 ──
summary
