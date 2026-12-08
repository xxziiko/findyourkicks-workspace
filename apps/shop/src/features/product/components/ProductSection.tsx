import { ProductCardBtn } from '@/features/product';
import type { ProductItem } from '@/features/product/types';
import cardStyles from './ProductCardBtn.module.scss';
import styles from './ProductSection.module.scss';

export function ProductSection({
  title,
  products,
  onAllImageLoad,
}: { title: string; products: ProductItem[]; onAllImageLoad: () => void }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>{title}</h3>
      <div className={cardStyles.sectionGrid}>
        {products.map(({ productId, image, brand, title, price }) => (
          <ProductCardBtn
            key={productId}
            productId={productId}
            src={image}
            brand={brand}
            title={title}
            price={price}
            onAllImageLoad={onAllImageLoad}
          />
        ))}
      </div>
    </section>
  );
}
