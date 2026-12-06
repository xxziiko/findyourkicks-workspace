'use client';

import { CartNavBtn } from '@/shared/components';
import { PATH } from '@/shared/constants/path';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Header.module.scss';
import { useHeader } from './useHeader';

export function Header() {
  const { userEmail, handleLogout } = useHeader();
  const router = useRouter();

  return (
    <header className={styles.header}>
      <Link href={PATH.home} aria-label="FindYourKicks 홈">
        <Image
          src="/images/findyourkicks.png"
          width={200}
          height={30}
          alt=""
          className={styles.logo}
        />
      </Link>
      <nav aria-label="쇼핑 메뉴" className={styles.nav}>
        <Link className={styles.browse} href={PATH.product}>
          전체 상품
        </Link>
        {userEmail ? (
          <>
            <span className={styles.user}>{userEmail.split('@')[0]}님</span>
            <Link href={PATH.myOrders}>내 주문</Link>
            <CartNavBtn />
            <button
              onClick={async () => {
                await handleLogout();
                router.push(PATH.home);
              }}
              type="button"
            >
              로그아웃
            </button>
          </>
        ) : (
          <Link href={PATH.login}>로그인</Link>
        )}
      </nav>
    </header>
  );
}
