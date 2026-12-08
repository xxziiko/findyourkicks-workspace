'use client';

import { useCartItemMutation } from '@/features/cart';
import type { ProductDetail } from '@/features/product/types';
import { useUser } from '@/features/user/hooks';
import { PATH } from '@/shared/constants';
import { Button } from '@findyourkicks/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useProductOption from '../hooks/useProductOption';
import Description from './Description';
import styles from './DetailContent.module.scss';
import OptionList from './OptionList';

export default function DetailContent({
  productDetail,
}: {
  productDetail: ProductDetail;
}) {
  const {
    selectedOptions,
    totalQuantity,
    optionPayload,
    handleSelectSize,
    handleDeleteButton,
    handleQuantityChange,
    resetOptions,
  } = useProductOption({ productDetail });
  const { price, inventory } = productDetail;
  const { mutate, reset, isPending, isSuccess, isError } =
    useCartItemMutation();
  const { isAuthenticated } = useUser();
  const router = useRouter();
  const hasStock = inventory.some(({ stock }) => stock > 0);
  const sizes = [...inventory].sort((a, b) =>
    a.size.localeCompare(b.size, 'ko', { numeric: true }),
  );

  function handleAddToCart() {
    if (!isAuthenticated) {
      router.push(PATH.login);
      return;
    }
    mutate(optionPayload, { onSuccess: resetOptions });
  }

  return (
    <section className={styles.content}>
      <Description {...productDetail} />

      <fieldset className={styles.purchase} disabled={isPending}>
        <legend>사이즈 선택</legend>
        {sizes.length > 0 && (
          <div className={styles.sizes}>
            {sizes.map(({ size, stock }) => {
              const quantity =
                selectedOptions.find((item) => item.size === size)?.quantity ??
                0;
              const atStockLimit = quantity >= stock;
              return (
                <Button
                  key={size}
                  type="button"
                  variant={quantity > 0 ? 'primary' : 'secondary'}
                  size="medium"
                  aria-pressed={quantity > 0}
                  aria-disabled={atStockLimit}
                  disabled={stock <= 0}
                  onClick={() => {
                    if (atStockLimit) return;
                    if (isSuccess || isError) reset();
                    handleSelectSize(size);
                  }}
                >
                  {size}mm{stock <= 0 && ' 품절'}
                </Button>
              );
            })}
          </div>
        )}
        {!hasStock && (
          <p className={styles.notice}>현재 구매 가능한 사이즈가 없습니다.</p>
        )}

        {totalQuantity > 0 && (
          <OptionList
            selectedOptions={selectedOptions}
            onQuantityChange={handleQuantityChange}
            onDelete={handleDeleteButton}
            price={price}
          />
        )}
        <div className={styles.summary} aria-live="polite" aria-atomic="true">
          <span>상품 합계 · {totalQuantity}켤레</span>
          <strong>{(price * totalQuantity).toLocaleString('ko-KR')}원</strong>
        </div>
        <Button
          type="button"
          disabled={totalQuantity === 0 || isPending}
          isLoading={isPending}
          onClick={handleAddToCart}
          width="100%"
        >
          {isAuthenticated ? '장바구니 담기' : '로그인 후 장바구니 담기'}
        </Button>
        {isSuccess && totalQuantity === 0 && (
          <p role="status" className={styles.notice}>
            장바구니에 담았습니다. <Link href={PATH.cart}>장바구니 보기</Link>
          </p>
        )}
        {isError && (
          <p role="alert" className={styles.notice}>
            장바구니에 담지 못했습니다. 다시 시도해 주세요.
          </p>
        )}
      </fieldset>

      <details className={styles.delivery}>
        <summary>배송 · 교환 안내</summary>
        <p>배송비를 포함한 결제 금액은 주문서에서 확인할 수 있습니다.</p>
        <p>
          교환 가능 여부와 신청은 배송 완료 후 주문 상세에서 확인할 수 있습니다.
        </p>
      </details>
    </section>
  );
}
