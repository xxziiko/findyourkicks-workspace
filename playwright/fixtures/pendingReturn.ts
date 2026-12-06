import { randomUUID } from 'node:crypto';
import { test as base } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

export const test = base.extend<{
  pendingReturn: { orderId: string; returnId: string };
}>({
  pendingReturn: async ({}, use) => {
    const {
      VITE_SUPABASE_URL: url,
      VITE_SUPABASE_ANON_KEY: anon,
      E2E_SERVICE_ROLE_KEY: key,
      TEST_ACCOUNT_PW: password,
    } = process.env;
    if (!url || !anon || !key || !password) {
      throw new Error('반품 E2E에 필요한 테스트 DB 환경변수가 없습니다.');
    }
    const auth = { persistSession: false, autoRefreshToken: false };
    const customer = createClient(url, anon, { auth });
    const {
      data: { user },
      error,
    } = await customer.auth.signInWithPassword({
      email: 'test@test.com',
      password,
    });
    if (error || !user) throw new Error('반품 E2E 고객 계정 로그인 실패');

    const db = createClient(url, key, { auth });
    const { data: address } = await db
      .from('user_addresses')
      .select('address_id')
      .eq('user_id', user.id)
      .limit(1)
      .single()
      .throwOnError();
    const orderId = randomUUID();
    const returnId = randomUUID();
    const { data: sheet } = await db
      .from('order_sheets')
      .insert({
        user_id: user.id,
        user_address_id: address.address_id,
        status: 'pending',
      })
      .select('order_sheet_id')
      .single()
      .throwOnError();

    try {
      await db
        .from('orders')
        .insert({
          order_id: orderId,
          user_id: user.id,
          address_id: address.address_id,
          order_sheet_id: sheet.order_sheet_id,
          total_amount: 0,
          status: 'return_requested',
          order_date: new Date().toISOString(),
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
        await db
          .from('order_returns')
          .delete()
          .eq('return_id', returnId)
          .eq('order_id', orderId)
          .throwOnError();
        await db
          .from('orders')
          .delete()
          .eq('order_id', orderId)
          .eq('user_id', user.id)
          .throwOnError();
      }
    } finally {
      await db
        .from('order_sheets')
        .delete()
        .eq('order_sheet_id', sheet.order_sheet_id)
        .eq('user_id', user.id)
        .throwOnError();
      await customer.auth.signOut({ scope: 'local' });
    }
  },
});
