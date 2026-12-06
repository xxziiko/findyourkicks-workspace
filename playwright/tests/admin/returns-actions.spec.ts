import { expect } from '@playwright/test';
import { test } from '../../fixtures/pendingReturn';
import { ReturnsPage } from '../../pages/AdminPage';

test.describe(
  '반품/교환 액션 처리',
  { tag: ['@returns', '@return-actions'] },
  () => {
    for (const { label, action } of [
      { label: '승인', action: 'approve' },
      { label: '거부', action: 'reject' },
    ]) {
      test(`처리 대기 요청을 ${label}하면 결과가 저장된다`, async ({
        page,
        pendingReturn,
      }) => {
        const returns = new ReturnsPage(page);
        await returns.gotoReturns();
        await returns.pendingFilterButton.click();
        const row = page
          .getByRole('row')
          .filter({ hasText: pendingReturn.orderId });
        await expect(
          row.getByRole('cell', { name: '처리 대기', exact: true }),
        ).toBeVisible();

        const result = page.waitForResponse(
          (res) =>
            res.request().method() === 'POST' &&
            new URL(res.url()).pathname.endsWith(
              `/admin/returns/${pendingReturn.returnId}/${action}`,
            ),
        );
        await row.getByRole('button', { name: label, exact: true }).click();
        const response = await result;
        expect(response.status(), await response.text()).toBe(200);
        await expect(row).toHaveCount(0);

        await page.reload();
        await page
          .getByRole('button', { name: label, exact: true })
          .and(page.locator('button:not(table button)'))
          .click();
        await expect(
          row.getByRole('cell', { name: label, exact: true }),
        ).toBeVisible();
        await expect(row.getByText('처리 완료')).toBeVisible();
        await expect(row.getByRole('button')).toHaveCount(0);
      });
    }
  },
);
