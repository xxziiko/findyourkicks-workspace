import {
  DetailContent,
  ProductImage,
  fetchProductById,
} from '@/features/product';
import { formatProductTitle } from '@/features/product/utils/formatProductTitle';
import { ReviewSection } from '@/features/review/components';
import { Suspense } from 'react';
import Loading from './loading';
import styles from './page.module.scss';

export default async function DetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productDetail = await fetchProductById(id);

  return (
    <Suspense fallback={<Loading />}>
      <article className={styles.detail}>
        <div className={styles.detail__top}>
          <div className={styles.image__box}>
            <ProductImage
              src={productDetail.image}
              alt={formatProductTitle(productDetail.title)}
              width="100%"
              height="100%"
              sizes="(min-width: 1280px) 584px, (min-width: 1024px) 48vw, (min-width: 624px) 560px, calc(100vw - 4rem)"
              priority
            />
          </div>
          <DetailContent key={id} productDetail={productDetail} />
        </div>

        <ReviewSection productId={id} rating={productDetail.rating} />
      </article>
    </Suspense>
  );
}
