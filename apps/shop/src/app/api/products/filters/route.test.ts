import { createClient } from '@/shared/utils/supabase/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

vi.mock('@/shared/utils/supabase/server', () => ({ createClient: vi.fn() }));

const select = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createClient).mockResolvedValue({
    from: () => ({ select }),
  } as unknown as Awaited<ReturnType<typeof createClient>>);
});

function optionsResponse(sizes: string[], error?: Error) {
  const optionList = {
    order: () => ({ throwOnError: () => Promise.resolve({ data: [] }) }),
  };
  const nextPage = vi.fn().mockResolvedValue({ data: [{ size: '280' }] });
  const firstPage = Object.assign(
    Promise.resolve({ data: sizes.map((size) => ({ size })), error }),
    { gt: nextPage },
  );
  const inventory = {
    eq: () => ({ gt: () => ({ order: () => ({ limit: () => firstPage }) }) }),
  };
  select.mockImplementation((columns: string) =>
    columns.includes('products!inner') ? inventory : optionList,
  );
  return nextPage;
}

describe('구매 가능 사이즈 옵션', () => {
  it('같은 사이즈로 첫 페이지가 찬 경우에도 다음 사이즈를 반환한다', async () => {
    const nextPage = optionsResponse(Array(1000).fill('270'));
    const response = await GET();
    expect(response.status).toBe(200);
    expect((await response.json()).sizes).toEqual(['270', '280']);
    expect(nextPage).toHaveBeenCalledExactlyOnceWith('size', '270');
  });

  it('재고 조회 실패를 빈 필터로 반환하지 않는다', async () => {
    optionsResponse([], new Error('inventory unavailable'));
    expect((await GET()).status).toBe(500);
  });
});
