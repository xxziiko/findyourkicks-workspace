import { randomUUID } from 'node:crypto';
import { test as base } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

export const test = base.extend<{
  pendingReturn: { orderId: string; returnId: string };
}>({
  pendingReturn: async ({}, use) => {
    const {
      VITE_SUPABASE_URL: url,
      VITE_API_URL: edge,
      E2E_SERVICE_ROLE_KEY: key,
    } = process.env;
    if (
      !url ||
      !key ||
      new URL(url).hostname !== '127.0.0.1' ||
      edge !== `${url}/functions/v1`
    ) {
      throw new Error('반품 액션은 로컬 Supabase에서만 실행합니다.');
    }
    const db = createClient(url, key, { auth: { persistSession: false } });
    const orderId = randomUUID();
    const returnId = randomUUID();
    await db
      .from('orders')
      .insert({
        order_id: orderId,
        status: 'return_requested',
        total_amount: 0,
      })
      .throwOnError();
    try {
      await db
        .from('order_returns')
        .insert({
          return_id: returnId,
          order_id: orderId,
          return_type: 'return',
          reason: 'E2E 테스트',
          status: 'requested',
        })
        .throwOnError();
      await use({ orderId, returnId });
    } finally {
      // order_returns는 order_id 외래 키의 ON DELETE CASCADE로 정리된다.
      await db.from('orders').delete().eq('order_id', orderId).throwOnError();
    }
  },
});
