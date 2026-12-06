import type { InventoryItem, SelectedOption } from '@/features/product/types';
import { QuantityController } from '@/shared/components';
import { X } from 'lucide-react';
import { memo } from 'react';
import styles from './Option.module.scss';

interface OptionProps extends SelectedOption {
  price: number;
  inventory: InventoryItem;
  onDelete: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
}

function Option({
  size,
  quantity,
  price,
  inventory,
  onDelete,
  onQuantityChange,
}: OptionProps) {
  return (
    <li className={styles.option}>
      <strong className={styles.size}>{size}mm</strong>
      <QuantityController
        id={size}
        quantity={quantity}
        inventory={inventory}
        onQuantityChange={onQuantityChange}
      />
      <span className={styles.price}>
        {(price * quantity).toLocaleString('ko-KR')}원
      </span>
      <button
        type="button"
        className={styles.remove}
        aria-label={`${size}mm 선택 삭제`}
        onClick={() => onDelete(size)}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

export default memo(Option);
