import type { ProductItem } from '@/features/product/types';
import { formatProductTitle } from '@/features/product/utils/formatProductTitle';
import { PATH } from '@/shared/constants/path';
import { createClient } from '@/shared/utils/supabase/server';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './FeaturedProduct.module.scss';

const FEATURED_PRODUCT_ID = '07b12c7b-0121-4ff6-92be-7319f2667a03';

export async function FeaturedProduct() {
  const supabase = await createClient();
  const { data: product } = await supabase
    .from('product_with_details')
    .select('brand, title, price, image')
    .eq('product_id', FEATURED_PRODUCT_ID)
    .eq('status', 'selling')
    .maybeSingle<Pick<ProductItem, 'brand' | 'title' | 'price' | 'image'>>();

  if (!product?.image) {
    return (
      <section className={styles.fallback}>
        <h1>스니커즈</h1>
        <Link className={styles.action} href={PATH.product}>
          전체 상품 보기 <ArrowUpRight aria-hidden size={18} />
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="featured-product-title">
      <Link className={styles.feature} href={`/product/${FEATURED_PRODUCT_ID}`}>
        <div className={styles.info}>
          <p className={styles.brand}>{product.brand}</p>
          <h1 id="featured-product-title" className={styles.title}>
            {formatProductTitle(product.title)}
          </h1>
          <p className={styles.price}>
            {product.price.toLocaleString('ko-KR')}원
          </p>
          <span className={styles.action}>
            상품 상세 보기 <ArrowUpRight aria-hidden size={18} />
          </span>
        </div>
        <div className={styles.photo}>
          <Image
            src={product.image}
            alt=""
            fill
            priority
            sizes="(max-width: 767px) 100vw, (max-width: 1280px) 60vw, 760px"
          />
        </div>
      </Link>
    </section>
  );
}
