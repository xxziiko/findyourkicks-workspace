// CI 전용. 앱 서버에 로그인 엔드포인트를 추가하지 않고 테스트 세션을 준비한다.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createServerClient } from '@supabase/ssr';

export async function shopQaState() {
  const origin = new URL(process.env.SHOP_URL || 'http://localhost:3000');
  if (!['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)) {
    throw new Error('인증 QA는 로컬 Shop 서버에서 실행하세요.');
  }
  const {
    SHOP_QA_EMAIL: email,
    SHOP_QA_PASSWORD: password,
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: key,
  } = process.env;
  if (!email || !password || !url || !key)
    throw new Error('비공개 QA 프로젝트와 테스트 사용자 설정이 필요합니다.');
  const jar = new Map();
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => Array.from(jar.values()),
      setAll: (entries) => {
        for (const { name, value, options } of entries) {
          if (!value || options.maxAge === 0) jar.delete(name);
          else
            jar.set(name, {
              name,
              value,
              path: '/',
              domain: origin.hostname,
              expires: -1,
              httpOnly: false,
              secure: origin.protocol === 'https:',
              sameSite: 'Lax',
            });
        }
      },
    },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error('비공개 QA 사용자 인증 실패');
  return { cookies: Array.from(jar.values()), origins: [] };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await writeFile(process.argv[2], JSON.stringify(await shopQaState()), {
    mode: 0o600,
  });
}
