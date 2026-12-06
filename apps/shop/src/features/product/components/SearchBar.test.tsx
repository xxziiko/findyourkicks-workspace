import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('상품 검색어와 URL 동기화', () => {
  it('초기값과 뒤로가기로 바뀐 값을 다시 검색하지 않는다', () => {
    vi.useFakeTimers();
    const search = vi.fn();
    const { rerender } = render(
      <SearchBar defaultValue="하이" onSearch={search} />,
    );
    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: '하이 플랫폼' } });
    rerender(<SearchBar defaultValue="" onSearch={search} />);
    vi.advanceTimersByTime(300);
    expect(search).not.toHaveBeenCalled();
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('입력 대기 중 정렬이나 필터가 바뀌면 최신 조건으로 검색한다', () => {
    vi.useFakeTimers();
    const original = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<SearchBar onSearch={original} />);
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: ' 하이 ' },
    });
    rerender(<SearchBar onSearch={latest} />);
    vi.advanceTimersByTime(300);
    expect(original).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledExactlyOnceWith('하이');
  });
});
