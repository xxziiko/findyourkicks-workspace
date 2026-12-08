import { chromium, expect } from '@playwright/test';

const baseURL = process.env.SHOP_URL || 'http://localhost:3000';
const productId = '07b12c7b-0121-4ff6-92be-7319f2667a03';
const browser = await chromium.launch();

try {
  const page = await browser.newPage({ baseURL });
  page.setDefaultTimeout(30_000);
  await page.goto('/login');
  await page.getByRole('button', { name: '테스트 계정으로 로그인' }).click();
  await page.waitForURL(new URL('/', baseURL).href);

  await page.goto(`/product/${productId}`);
  await page.getByRole('button', { name: '270mm', exact: true }).click();
  const cartRequest = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname === '/api/cart/items',
  );
  await page
    .getByRole('button', { name: '장바구니 담기', exact: true })
    .click();
  const cartResponse = await cartRequest;
  expect(cartResponse.status()).toBe(200);
  await page.getByRole('link', { name: '장바구니 보기', exact: true }).click();
  await expect(page).toHaveURL(new URL('/cart', baseURL).href);

  const item = page
    .getByRole('listitem')
    .filter({ has: page.getByText('하이 리이슈', { exact: true }) })
    .filter({ has: page.getByText('270', { exact: true }) });
  await expect(item).toHaveCount(1);
  const sheetRequest = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname === '/api/order-sheets',
  );
  await item.getByRole('button', { name: '주문하기', exact: true }).click();
  const sheet = await sheetRequest;
  expect(sheet.ok()).toBe(true);
  const { orderSheetId } = await sheet.json();
  expect(orderSheetId).toBeTruthy();
  await expect(page).toHaveURL(
    new URL(`/checkout/${orderSheetId}`, baseURL).href,
  );
  console.log('PASS · 테스트 로그인 → 270mm 장바구니 저장 → 같은 상품 주문서');
} finally {
  await browser.close();
}
