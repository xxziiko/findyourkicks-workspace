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
  sizes = '(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw',
  ...props
}: ProductImageProps) => {
  return (
    <figure className={styles.image} style={{ width, height }}>
      <Image {...props} fill sizes={sizes} />
    </figure>
  );
};

export default memo(ProductImage);
