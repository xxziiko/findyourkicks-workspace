'use client';

import type { ProductDetail, SelectedOption } from '@/features/product/types';
import { useCallback, useState } from 'react';

export default function useProductOption({
  productDetail,
}: {
  productDetail: ProductDetail;
}) {
  const [choices, setChoices] = useState<SelectedOption[]>([]);
  const selectedOptions = choices.flatMap(({ size, quantity }) => {
    const item = productDetail.inventory.find((option) => option.size === size);
    return item && item.stock > 0
      ? [{ ...item, quantity: Math.min(quantity, item.stock) }]
      : [];
  });
  const totalQuantity = selectedOptions.reduce(
    (acc, cur) => acc + cur.quantity,
    0,
  );

  const optionPayload = selectedOptions.map(({ size, quantity }) => ({
    product_id: productDetail.productId,
    price: productDetail.price,
    size,
    quantity,
  }));

  const handleSelectSize = useCallback(
    (size: string) => {
      const stock =
        productDetail.inventory.find((item) => item.size === size)?.stock ?? 0;
      if (stock < 1) return;
      setChoices((prev) => {
        const selected = prev.find((item) => item.size === size);
        if (!selected) return [...prev, { size, quantity: 1 }];
        if (selected.quantity >= stock) return prev;
        return prev.map((item) =>
          item === selected ? { ...item, quantity: item.quantity + 1 } : item,
        );
      });
    },
    [productDetail.inventory],
  );

  const handleDeleteButton = useCallback((id: string) => {
    setChoices((prev) => prev.filter((option) => option.size !== id));
  }, []);

  const handleQuantityChange = useCallback(
    (id: string, quantity: number) => {
      const initialStock =
        productDetail.inventory.find((item) => item.size === id)?.stock ?? 0;

      if (quantity >= 1 && quantity <= initialStock) {
        setChoices((prev) =>
          prev.map((option) =>
            option.size === id ? { ...option, quantity } : option,
          ),
        );
      }
    },
    [productDetail],
  );

  const resetOptions = () => {
    setChoices([]);
  };

  return {
    selectedOptions,
    totalQuantity,
    optionPayload,
    handleSelectSize,
    handleDeleteButton,
    handleQuantityChange,
    resetOptions,
  };
}
