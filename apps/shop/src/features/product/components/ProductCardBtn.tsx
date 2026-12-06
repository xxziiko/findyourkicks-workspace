import Link from 'next/link';
import { memo } from 'react';
import { formatProductTitle } from '../utils/formatProductTitle';
import styles from './ProductCardBtn.module.scss';
import ProductImage from './ProductImage';

interface ProductCardBtnProps {
  productId: string;
  src: string;
  brand: string;
  title: string;
  price: number;
  onAllImageLoad: () => void;
}

function ProductCardBtn({
  productId,
  title,
  src,
  brand,
  price,
  onAllImageLoad,
}: ProductCardBtnProps) {
  return (
    <Link className={styles.card} href={`/product/${productId}`}>
      <ProductImage src={src} alt="" priority onLoad={onAllImageLoad} />
      <p className={styles.brand}>{brand}</p>
      <p className={styles.title}>{formatProductTitle(title)}</p>
      <p className={styles.price}>{price.toLocaleString('ko-KR')}원</p>
    </Link>
  );
}

export default memo(ProductCardBtn);
