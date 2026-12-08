'use client';

import Image from 'next/image';
import { memo } from 'react';
import styles from './ProductImage.module.scss';

interface ProductImageProps {
  src: string;
  alt: string;
  width?: string;
  height?: string;
  onLoad?: () => void;
  priority?: boolean;
  sizes?: string;
}

const ProductImage = ({
  width,
  height,
  sizes = width ?? '(min-width: 1024px) 230px, (min-width: 768px) 200px, 180px',
  ...props
}: ProductImageProps) => {
  return (
    <figure className={styles.image} style={{ width, height }}>
      <Image {...props} fill sizes={sizes} />
    </figure>
  );
};

export default memo(ProductImage);
