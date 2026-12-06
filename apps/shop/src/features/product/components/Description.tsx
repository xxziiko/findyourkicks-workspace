import { formatProductTitle } from '@/features/product/utils/formatProductTitle';
import { StarRating } from '@/features/review/components';
import type { RatingSummary } from '@/features/review/types';
import styles from './Description.module.scss';

export default function Description({
  brand,
  price,
  title,
  description,
  category,
  rating,
}: {
  brand: string;
  price: number;
  title: string;
  description: string;
  category: string;
  rating?: RatingSummary;
}) {
  return (
    <div className={styles.description}>
      <p className={styles.description__brand}>{brand}</p>
      <h1 className={styles.description__title}>{formatProductTitle(title)}</h1>
      <p className={styles.description__price}>
        {price.toLocaleString('ko-KR')}원
      </p>
      {rating && rating.count > 0 && (
        <div className={styles.description__rating}>
          <StarRating value={rating.average} readonly size="sm" />
          <span>{rating.average.toFixed(1)}</span>
          <span>리뷰 {rating.count}개</span>
        </div>
      )}
      {category && <p className={styles.description__category}>{category}</p>}
      {description && <p className={styles.description__text}>{description}</p>}
    </div>
  );
}
