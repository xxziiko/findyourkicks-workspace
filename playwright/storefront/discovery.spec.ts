import { type Locator, expect, test } from '@playwright/test';

const productA = '/product/07b12c7b-0121-4ff6-92be-7319f2667a03';
const productB = '/product/31f9743c-74d8-46bf-8685-9fb71f81b3d8';

test('공개 스토어에서 재고를 기준으로 상품을 찾고 수량과 금액을 확인한다', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const card = (path: string) => page.locator(`a[href="${path}"]`);
  const search = page.getByRole('searchbox', { name: '상품 검색' });

  async function activate(control: Locator) {
    await expect(control).toBeEnabled();
    if (testInfo.project.name === 'mobile') {
      await control.tap();
    } else {
      await control.focus();
      await control.press('Enter');
    }
  }

  await test.step('홈의 대표 상품이 사진과 같은 모델 상세로 연결된다', async () => {
    await page.goto('/');
    const hero = page
      .locator('.swiper-slide-active')
      .getByRole('link', { name: /하이 리이슈.*상품 상세 보기/ });
    await expect(hero).toHaveAttribute('href', productA);
    await hero
      .locator('img')
      .evaluate((image: HTMLImageElement) => image.decode());
    await activate(hero);
    await expect(
      page.getByRole('heading', { level: 1, name: '하이 리이슈' }),
    ).toBeVisible();
    await page
      .locator('article img')
      .first()
      .evaluate((image: HTMLImageElement) => image.decode());
  });

  await test.step('검색어와 브랜드·사이즈를 적용하면 실제 재고가 있는 두 상품이 남는다', async () => {
    await expect(page.locator('header').getByRole('link', { name: 'SHOP', exact: true })).toHaveCount(0);
    await page.goto('/products');
    await search.fill('하이');
    await search.press('Enter');
    await expect(page).toHaveURL(/q=/);
    await activate(button('필터 열기'));
    const brand = page.getByRole('checkbox', { name: 'vans', exact: true });
    if (testInfo.project.name === 'mobile') {
      await brand.tap();
    } else {
      await brand.focus();
      await brand.press('Space');
    }
    await expect(page).toHaveURL(/brand=vans/);
    await expect(brand).toBeChecked();
    await activate(button('270'));
    await expect(button('270')).toHaveAttribute('aria-pressed', 'true');
    await expect(card(productA)).toBeVisible();
    await expect(card(productB)).toBeVisible();
  });
  const filteredUrl = page.url();
  const add = button('로그인 후 장바구니 담기');

  await test.step('품절·수량 상한·합계·삭제가 기준 상품의 실제 데이터와 일치한다', async () => {
    await activate(card(productA));
    await expect(button('260mm 품절')).toBeDisabled();
    await expect(add).toBeDisabled();
    await activate(button('270mm'));
    const summary = page
      .locator('[aria-live="polite"]')
      .filter({ hasText: '상품 합계' });
    await expect(summary).toContainText('110,902원');
    const increase = button('270mm 수량 늘리기');
    await activate(increase);
    await expect(summary).toContainText('221,804원');
    await activate(increase);
    await expect(summary).toContainText('332,706원');
    await expect(increase).toBeDisabled();
    await activate(button('270mm 수량 줄이기'));
    await expect(summary).toContainText('221,804원');
    await activate(button('270mm 선택 삭제'));
    await expect(summary).toContainText('0켤레');
    await expect(add).toBeDisabled();
  });

  await test.step('뒤로 가면 조건이 복원되고, 260mm 품절인 A만 결과에서 제외된다', async () => {
    await page.goBack();
    await expect(page).toHaveURL(filteredUrl);
    await expect(search).toHaveValue('하이');
    await expect(button('270')).toHaveAttribute('aria-pressed', 'true');
    await activate(button('270'));
    await expect(button('270')).toHaveAttribute('aria-pressed', 'false');
    await activate(button('260'));
    await expect(button('260')).toHaveAttribute('aria-pressed', 'true');
    await expect(card(productB)).toBeVisible();
    await expect(card(productA)).toHaveCount(0);
  });

  await test.step('검색 결과가 비면 조건을 해제해 실제 목록으로 복귀한다', async () => {
    await search.fill('fyk-no-matching-model-03148');
    await search.press('Enter');
    await expect(
      page.getByText('검색 결과가 없습니다.', { exact: true }),
    ).toBeVisible();
    await activate(button('조건 해제하고 전체 상품 보기'));
    await expect(page).toHaveURL(/\/products$/);
    await expect(search).toHaveValue('');
    await expect(page.locator('a[href^="/product/"]').first()).toBeVisible();
  });

  await test.step('비로그인 고객은 옵션 선택 후 로그인으로 이동한다', async () => {
    await page.goto(productA);
    await activate(button('270mm'));
    await activate(add);
    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(
      page.getByRole('button', { name: /카카오계정으로 로그인/ }),
    ).toBeVisible();
    expect(errors, '사용자 경로의 브라우저 예외').toEqual([]);
  });
});
