'use client';
import {
  ProductSection,
  SECTION_TITLE,
  useProductList,
} from '@/features/product';
import type { ProductItem } from '@/features/product/types';
import { Loader } from 'lucide-react';
import { ImpressionArea } from 'react-simplikit';
import styles from './ProductSectionList.module.scss';

interface ProductSectionListProps {
  sections: {
    title: (typeof SECTION_TITLE)[keyof typeof SECTION_TITLE];
    products: ProductItem[];
  }[];
}

export function ProductSectionList({ sections }: ProductSectionListProps) {
  const {
    handleImageLoad,
    handleFetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    productList,
  } = useProductList();

  return (
    <>
      {sections
        .filter(({ products }) => products.length > 0)
        .map(({ title, products }) => (
          <ProductSection
            key={title}
            title={title}
            products={products}
            onAllImageLoad={handleImageLoad}
          />
        ))}

      <ProductSection
        title={SECTION_TITLE.ALL}
        products={productList}
        onAllImageLoad={handleImageLoad}
      />

      {hasNextPage && (
        <ImpressionArea
          onImpressionStart={handleFetchNextPage}
          areaThreshold={0.2}
          className={styles.loading}
        >
          {isFetchingNextPage && (
            <Loader
              aria-label="상품 불러오는 중"
              className={styles.loading__loader}
            />
          )}
        </ImpressionArea>
      )}
    </>
  );
}
