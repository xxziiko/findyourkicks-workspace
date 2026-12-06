import { createClient } from '@/shared/utils/supabase/server';
import { NextResponse } from 'next/server';

async function getAvailableSizes(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const sizes = new Set<string>();
  let lastSize: string | undefined;

  // 같은 사이즈가 한 페이지를 채워도 다음 사이즈부터 계속 조회한다.
  while (true) {
    let query = supabase
      .from('inventory')
      .select('size, products!inner()')
      .eq('products.status', 'selling')
      .gt('stock', 0)
      .order('size')
      .limit(1000);
    if (lastSize !== undefined) query = query.gt('size', lastSize);

    const { data, error } = await query;
    if (error) throw error;
    for (const row of data) sizes.add(String(row.size));
    if (data.length < 1000) break;
    lastSize = String(data[data.length - 1].size);
  }

  return [...sizes].sort((a, b) => Number(a) - Number(b));
}

export async function GET() {
  const supabase = await createClient();

  try {
    const [brands, categories, sizes] = await Promise.all([
      supabase
        .from('brands')
        .select('id:brand_id, name')
        .order('name')
        .throwOnError(),
      supabase
        .from('categories')
        .select('id:category_id, name')
        .order('name')
        .throwOnError(),
      getAvailableSizes(supabase),
    ]);

    return NextResponse.json({
      brands: brands.data,
      categories: categories.data,
      sizes,
    });
  } catch {
    return NextResponse.json({ error: '필터 옵션 조회 실패' }, { status: 500 });
  }
}
