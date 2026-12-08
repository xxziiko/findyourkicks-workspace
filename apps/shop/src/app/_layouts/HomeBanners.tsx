'use client';

import type { ProductItem } from '@/features/product/types';
import { formatProductTitle } from '@/features/product/utils/formatProductTitle';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import styles from './FeaturedProduct.module.scss';

export function HomeBanners({
  products,
}: { products: Omit<ProductItem, 'category'>[] }) {
  const canSwipe = products.length > 1;

  return (
    <Swiper
      className={styles.banners}
      aria-label="추천 상품"
      slidesPerView={1}
      loop={canSwipe}
      modules={[Autoplay, Pagination]}
      autoplay={canSwipe && { delay: 3000, disableOnInteraction: false }}
      pagination={canSwipe}
    >
      {products.map((product, index) => {
        const Heading = index === 0 ? 'h1' : 'h2';
        return (
          <SwiperSlide key={product.productId}>
            <Link
              className={styles.feature}
              href={`/product/${product.productId}`}
            >
              <Image
                className={styles.photo}
                src={product.image}
                alt=""
                fill
                priority={index === 0}
                sizes="(max-width: 1280px) 100vw, 1216px"
              />
              <div className={styles.info}>
                <p className={styles.brand}>{product.brand}</p>
                <Heading className={styles.title}>
                  {formatProductTitle(product.title)}
                </Heading>
                <p className={styles.price}>
                  {product.price.toLocaleString('ko-KR')}원
                </p>
                <span className={styles.action}>
                  상품 상세 보기 <ArrowUpRight aria-hidden size={18} />
                </span>
              </div>
            </Link>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
}
