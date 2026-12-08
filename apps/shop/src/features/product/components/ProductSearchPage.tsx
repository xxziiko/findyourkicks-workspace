'use client';
import { productQueries } from '@/features/product/hooks/queries/productQueries';
import useProductList from '@/features/product/hooks/useProductList';
import type { ProductFilters } from '@/features/product/types';
import { Button } from '@findyourkicks/shared';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { FilterChips } from './FilterChips';
import { FilterPanel } from './FilterPanel';
import ProductCardBtn from './ProductCardBtn';
import cardStyles from './ProductCardBtn.module.scss';
import styles from './ProductSearchPage.module.scss';
import { SearchBar } from './SearchBar';
import { SortSelect } from './SortSelect';

export function ProductSearchPage() {
  const {
    productList,
    filters,
    setFilters,
    clearFilters,
    activeFilterCount,
    isFetchingNextPage,
    handleFetchNextPage,
    hasNextPage,
    handleImageLoad,
  } = useProductList();
  const options = useQuery(productQueries.filterOptions());
  const [showFilter, setShowFilter] = useState(false);

  const handleRemoveChip = (key: keyof ProductFilters, value?: string) => {
    if (key === 'brand' || key === 'category' || key === 'size') {
      setFilters({
        ...filters,
        [key]: filters[key]?.filter((item) => item !== value),
      });
    } else {
      setFilters({ ...filters, [key]: undefined });
    }
  };

  return (
    <section className={styles.page} aria-labelledby="catalog-title">
      <header className={styles.heading}>
        <h1 id="catalog-title">전체 상품</h1>
        <SearchBar
          defaultValue={filters.q ?? ''}
          onSearch={(q) => setFilters({ ...filters, q: q || undefined })}
        />
      </header>

      <div className={styles.filters}>
        <fieldset className={styles.sizes}>
          <legend>
            구매 가능한 사이즈 <span>(mm)</span>
          </legend>
          {options.data ? (
            <div className={styles.sizeList}>
              {options.data.sizes.map((size) => {
                const selected = filters.size?.includes(size) ?? false;
                return (
                  <Button
                    type="button"
                    key={size}
                    variant={selected ? 'primary' : 'secondary'}
                    size="medium"
                    aria-pressed={selected}
                    onClick={() =>
                      selected
                        ? handleRemoveChip('size', size)
                        : setFilters({
                            ...filters,
                            size: [...(filters.size ?? []), size],
                          })
                    }
                  >
                    {size}
                  </Button>
                );
              })}
              {options.data.sizes.length === 0 && (
                <p>선택 가능한 사이즈가 없습니다.</p>
              )}
            </div>
          ) : options.isError ? (
            <div className={styles.sizeList} role="status">
              <p>필터를 불러오지 못했습니다.</p>
              <Button
                type="button"
                variant="secondary"
                size="small"
                onClick={() => void options.refetch()}
              >
                다시 시도
              </Button>
            </div>
          ) : (
            <p role="status">사이즈를 불러오는 중입니다.</p>
          )}
        </fieldset>

        <div className={styles.toolbar}>
          <Button
            type="button"
            variant={showFilter ? 'primary' : 'secondary'}
            size="medium"
            icon={<SlidersHorizontal size={16} aria-hidden="true" />}
            aria-expanded={showFilter}
            aria-controls="catalog-filters"
            disabled={!options.data}
            onClick={() => setShowFilter((open) => !open)}
          >
            필터 {showFilter ? '닫기' : '열기'}
          </Button>
          <SortSelect
            value={filters.sort ?? 'latest'}
            onChange={(sort) => setFilters({ ...filters, sort })}
          />
        </div>
        <div id="catalog-filters" hidden={!showFilter}>
          {showFilter && options.data && (
            <FilterPanel
              filterOptions={options.data}
              filters={filters}
              onChange={setFilters}
            />
          )}
        </div>
        <FilterChips
          filters={filters}
          onRemove={handleRemoveChip}
          onClear={clearFilters}
        />
      </div>

      {productList.length > 0 ? (
        <div className={cardStyles.grid}>
          {productList.map(({ productId, image, brand, title, price }) => (
            <ProductCardBtn
              key={productId}
              productId={productId}
              src={image}
              brand={brand}
              title={title}
              price={price}
              onAllImageLoad={handleImageLoad}
            />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <p role="status">
            {activeFilterCount
              ? '검색 결과가 없습니다.'
              : '판매 중인 상품이 없습니다.'}
          </p>
          {activeFilterCount > 0 && (
            <Button type="button" variant="secondary" onClick={clearFilters}>
              조건 해제하고 전체 상품 보기
            </Button>
          )}
        </div>
      )}

      {hasNextPage && (
        <div className={styles.loadMore}>
          <Button
            type="button"
            variant="secondary"
            onClick={handleFetchNextPage}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? '불러오는 중...' : '더 보기'}
          </Button>
        </div>
      )}
    </section>
  );
}
