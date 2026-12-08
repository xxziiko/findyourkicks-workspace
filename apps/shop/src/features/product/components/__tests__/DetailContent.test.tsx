import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ProductDetail } from '../../types';
import DetailContent from '../DetailContent';

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  push: vi.fn(),
  authenticated: false,
}));
vi.mock('@/features/cart', () => ({
  useCartItemMutation: () => ({ mutate: mocks.mutate }),
}));
vi.mock('@/features/user/hooks', () => ({
  useUser: () => ({ isAuthenticated: mocks.authenticated }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));

const product: ProductDetail = {
  productId: 'sample',
  title: '하이 리이슈',
  brand: 'Vans',
  description: '',
  category: '운동화',
  image: '',
  price: 110902,
  inventory: [
    { size: '270', stock: 2 },
    { size: '260', stock: 0 },
    { size: '280', stock: 1 },
  ],
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.authenticated = false;
});

it('lets a visitor select and remove options before login and prevents overselling', () => {
  render(<DetailContent productDetail={product} />);
  const cart = screen.getByRole('button', {
    name: '로그인 후 장바구니 담기',
  }) as HTMLButtonElement;
  expect(cart.disabled).toBe(true);
  expect(
    (screen.getByRole('button', { name: /260mm 품절/ }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: '270mm' }));
  fireEvent.click(screen.getByRole('button', { name: '270mm 수량 늘리기' }));
  expect(
    (
      screen.getByRole('button', {
        name: '270mm 수량 늘리기',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  const fullSize = screen.getByRole('button', { name: '270mm', pressed: true });
  expect((fullSize as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(fullSize);
  expect(
    screen.getByText('상품 합계 · 2켤레').parentElement?.textContent,
  ).toContain('221,804원');
  fireEvent.click(cart);
  expect(mocks.push).toHaveBeenCalledWith('/login');
  expect(mocks.mutate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '270mm 선택 삭제' }));
  expect(
    screen.getByRole('button', { name: '270mm', pressed: false }),
  ).toBeTruthy();
  expect(cart.disabled).toBe(true);
  expect(screen.queryByRole('list', { name: '선택한 사이즈' })).toBeNull();
});

it('submits selected options with their stock-bounded quantities', () => {
  mocks.authenticated = true;
  const { rerender } = render(<DetailContent productDetail={product} />);
  fireEvent.click(screen.getByRole('button', { name: '270mm' }));
  fireEvent.click(screen.getByRole('button', { name: '270mm', pressed: true }));
  fireEvent.click(screen.getByRole('button', { name: '280mm' }));
  rerender(
    <DetailContent
      productDetail={{ ...product, inventory: [{ size: '270', stock: 1 }] }}
    />,
  );
  const options = screen.getByRole('list', { name: '선택한 사이즈' });
  expect(within(options).getAllByRole('listitem')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: '장바구니 담기' }));
  expect(mocks.mutate).toHaveBeenCalledWith(
    [
      {
        product_id: product.productId,
        size: '270',
        quantity: 1,
        price: product.price,
      },
    ],
    { onSuccess: expect.any(Function) },
  );
});

it('explains when no size can be purchased', () => {
  render(<DetailContent productDetail={{ ...product, inventory: [] }} />);
  expect(screen.getByText('현재 구매 가능한 사이즈가 없습니다.')).toBeTruthy();
  expect(
    (
      screen.getByRole('button', {
        name: '로그인 후 장바구니 담기',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
});
