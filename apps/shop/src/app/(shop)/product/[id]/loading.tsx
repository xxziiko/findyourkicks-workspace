import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import contentStyles from '@/features/product/components/DetailContent.module.scss';
import styles from './page.module.scss';

export default function DetailLoading() {
  return (
    <div className={styles.detail} aria-busy="true" aria-label="상품 로딩 중">
      <div className={styles.detail__top}>
        <Skeleton containerClassName={styles.image__box} height="100%" inline />
        <div className={contentStyles.content}>
          <div>
            <Skeleton width="24%" />
            <Skeleton width="85%" height="2rem" />
            <Skeleton width="32%" />
          </div>
          <Skeleton height="3rem" />
        </div>
      </div>
    </div>
  );
}
