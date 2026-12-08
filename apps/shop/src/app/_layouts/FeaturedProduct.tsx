import type { ProductItem } from '@/features/product/types';
import { PATH } from '@/shared/constants/path';
import { createClient } from '@/shared/utils/supabase/server';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import styles from './FeaturedProduct.module.scss';
import { HomeBanners } from './HomeBanners';

const FEATURED_PRODUCT_IDS = [
  '07b12c7b-0121-4ff6-92be-7319f2667a03',
  '31f9743c-74d8-46bf-8685-9fb71f81b3d8',
];

export async function FeaturedProduct() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('product_with_details')
    .select('productId:product_id, brand, title, price, image')
    .in('product_id', FEATURED_PRODUCT_IDS)
    .eq('status', 'selling')
    .order('product_id')
    .returns<Omit<ProductItem, 'category'>[]>();

  const products = (data ?? []).filter((product) => product.image);
  if (!products.length) {
    return (
      <section className={styles.fallback}>
        <h1>스니커즈</h1>
        <Link className={styles.action} href={PATH.product}>
          전체 상품 보기 <ArrowUpRight aria-hidden size={18} />
        </Link>
      </section>
    );
  }

  return <HomeBanners products={products} />;
}
