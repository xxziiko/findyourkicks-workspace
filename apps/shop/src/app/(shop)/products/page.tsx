import { ProductSearchPage } from '@/features/product/components/ProductSearchPage';
import { Suspense } from 'react';

export default function ProductsPage() {
  return (
    <Suspense fallback={<p role="status">상품을 불러오는 중입니다.</p>}>
      <ProductSearchPage />
    </Suspense>
  );
}
