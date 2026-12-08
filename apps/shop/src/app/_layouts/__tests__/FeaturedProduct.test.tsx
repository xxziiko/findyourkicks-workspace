import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FeaturedProduct } from '../FeaturedProduct';

const { query } = vi.hoisted(() => ({
  query: {
    select: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    returns: vi.fn(),
  },
}));

vi.mock('@/shared/utils/supabase/server', () => ({
  createClient: async () => ({ from: () => query }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('홈 대표 상품', () => {
  it('각 배너가 해당 상품의 이름, 가격, 사진과 상세 링크를 표시한다', async () => {
    const products = [
      {
        productId: '07b12c7b-0121-4ff6-92be-7319f2667a03',
        brand: 'vans',
        title: '하이 리이슈',
        price: 110902,
        image: '/shoe-a.webp',
      },
      {
        productId: '31f9743c-74d8-46bf-8685-9fb71f81b3d8',
        brand: 'vans',
        title: '하이 플랫폼',
        price: 136954,
        image: '/shoe-b.webp',
      },
    ];
    query.returns.mockResolvedValue({ data: products });

    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(380);
    const { container } = render(await FeaturedProduct());

    expect(query.eq).toHaveBeenCalledWith('status', 'selling');
    expect(query.in).toHaveBeenCalledWith(
      'product_id',
      products.map((p) => p.productId),
    );
    for (const product of products) {
      const link = screen.getByRole('link', {
        name: new RegExp(product.title),
      });
      expect(link.getAttribute('href')).toBe(`/product/${product.productId}`);
      expect(link.textContent).toContain(
        `${product.price.toLocaleString('ko-KR')}원`,
      );
      expect(
        decodeURIComponent(
          link.querySelector('img')?.getAttribute('src') ?? '',
        ),
      ).toContain(product.image);
    }
    expect(container.querySelectorAll('.swiper-slide')).toHaveLength(2);
  });

  it('대표 상품을 조회할 수 없으면 전체 상품 목록으로 안내한다', async () => {
    query.returns.mockResolvedValue({ data: null });

    render(await FeaturedProduct());

    expect(
      screen.getByRole('link', { name: '전체 상품 보기' }).getAttribute('href'),
    ).toBe('/products');
  });
});
