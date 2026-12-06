import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FeaturedProduct } from '../FeaturedProduct';

const { query } = vi.hoisted(() => ({
  query: {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn(),
  },
}));

vi.mock('@/shared/utils/supabase/server', () => ({
  createClient: async () => ({ from: () => query }),
}));

afterEach(cleanup);

describe('홈 대표 상품', () => {
  it('판매 중인 대표 상품의 이름, 가격과 상세 링크를 표시한다', async () => {
    query.maybeSingle.mockResolvedValue({
      data: {
        brand: 'vans',
        title: '하이 리이슈',
        price: 110902,
        image: '/shoe.webp',
      },
    });

    render(await FeaturedProduct());

    expect(query.eq).toHaveBeenCalledWith('status', 'selling');
    expect(screen.getByRole('heading', { name: '하이 리이슈' })).toBeTruthy();
    expect(screen.getByText('110,902원')).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/product/07b12c7b-0121-4ff6-92be-7319f2667a03',
    );
  });

  it('대표 상품을 조회할 수 없으면 전체 상품 목록으로 안내한다', async () => {
    query.maybeSingle.mockResolvedValue({ data: null });

    render(await FeaturedProduct());

    expect(
      screen.getByRole('link', { name: '전체 상품 보기' }).getAttribute('href'),
    ).toBe('/products');
  });
});
