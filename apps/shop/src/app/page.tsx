import {
  ProductListLoading,
  ProductSectionList,
  SECTION_TITLE,
  productQueries,
} from '@/features/product';
import { fetchProductsByBrandServer } from '@/features/product/actions.server';
import { getServerQueryClient } from '@/shared/utils/query/getServerQueryClient';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { FeaturedProduct } from './_layouts/FeaturedProduct';

export default function Home() {
  return (
    <>
      <FeaturedProduct />
      <Suspense fallback={<ProductListLoading />}>
        <HomeCollections />
      </Suspense>
    </>
  );
}

async function HomeCollections() {
  const queryClient = getServerQueryClient();
  const [vansProducts, nikeProducts] = await Promise.all([
    fetchProductsByBrandServer('vans'),
    fetchProductsByBrandServer('nike'),
    queryClient.prefetchInfiniteQuery(productQueries.list()),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductSectionList
        sections={[
          { title: SECTION_TITLE.VANS, products: vansProducts },
          { title: SECTION_TITLE.NIKE, products: nikeProducts },
        ]}
      />
    </HydrationBoundary>
  );
}
