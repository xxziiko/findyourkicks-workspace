'use client';
import { Button } from '@findyourkicks/shared';
import { useEffect, useRef, useState } from 'react';
import styles from './SearchBar.module.scss';

interface SearchBarProps {
  defaultValue?: string;
  onSearch: (q: string) => void;
}

export function SearchBar({ defaultValue = '', onSearch }: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const search = useRef(onSearch);

  useEffect(() => {
    search.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    setValue(defaultValue);
    return () => clearTimeout(timer.current);
  }, [defaultValue]);

  return (
    <form
      role="search"
      className={styles.wrapper}
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        if (value.trim() !== defaultValue) onSearch(value.trim());
      }}
    >
      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          clearTimeout(timer.current);
          if (next.trim() !== defaultValue) {
            timer.current = setTimeout(() => search.current(next.trim()), 300);
          }
        }}
        placeholder="브랜드, 상품명 검색"
        aria-label="상품 검색"
      />
      <Button
        type="submit"
        variant="secondary"
        size="medium"
        aria-label="검색하기"
      >
        검색
      </Button>
    </form>
  );
}
