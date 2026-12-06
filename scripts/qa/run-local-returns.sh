#!/usr/bin/env bash
set -euo pipefail

root=$(git rev-parse --show-toplevel)
cd "$root"
workdir=$(mktemp -d)
supabase init --workdir "$workdir"
trap 'supabase stop --workdir "$workdir" --no-backup >/dev/null' EXIT
config="$workdir/supabase"
mkdir -p "$config/migrations" "$config/functions"
cp scripts/qa/fixtures/returns-base.sql "$config/migrations/20260301000000_returns_test_base.sql"
cp supabase/migrations/20260302000002_add_cancel_return_flow.sql supabase/migrations/20260302000004_add_transaction_rpc.sql "$config/migrations/"
cp -R supabase/functions/admin supabase/functions/_shared "$config/functions/"
supabase start --workdir "$workdir" --exclude realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,logflare,vector,supavisor >/dev/null
supabase status --workdir "$workdir" -o json > "$workdir/status.json"
node --input-type=module - "$workdir/status.json" <<'JS'
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
const { API_URL: url, ANON_KEY: anon, SERVICE_ROLE_KEY: key } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (new URL(url).hostname !== '127.0.0.1' || !anon || !key) throw new Error('로컬 Supabase 설정 확인 실패');
const db = createClient(url, key);
const { error } = await db.auth.admin.createUser({
  email: 'admin@example.com', password: 'admin123', email_confirm: true,
});
if (error) throw error;
const result = spawnSync('pnpm', ['exec', 'playwright', 'test', '--grep', '@return-actions'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anon,
    VITE_API_URL: url + '/functions/v1', E2E_SERVICE_ROLE_KEY: key },
});
process.exitCode = result.status ?? 1;
JS
