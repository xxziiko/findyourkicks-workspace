import '@findyourkicks/shared/styles/global.scss';

import type { Metadata } from 'next';
import { ClientLayout } from './_layouts/ClientLayout';

export const metadata: Metadata = {
  title: 'FindYourKicks | 스니커즈 편집숍',
  description: '브랜드와 사이즈로 스니커즈를 찾아보세요.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
