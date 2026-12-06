import type { InventoryItem, SelectedOption } from '@/features/product/types';
import Option from './Option';

export default function OptionList({
  selectedOptions,
  onQuantityChange,
  onDelete,
  price,
}: {
  selectedOptions: (InventoryItem & SelectedOption)[];
  onQuantityChange: (id: string, quantity: number) => void;
  onDelete: (id: string) => void;
  price: number;
}) {
  return (
    <ul aria-label="선택한 사이즈">
      {selectedOptions.map((option) => (
        <Option
          key={option.size}
          size={option.size}
          quantity={option.quantity}
          inventory={option}
          price={price}
          onDelete={onDelete}
          onQuantityChange={onQuantityChange}
        />
      ))}
    </ul>
  );
}
