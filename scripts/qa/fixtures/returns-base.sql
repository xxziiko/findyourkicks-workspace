-- 저장소의 반품 마이그레이션보다 먼저 존재해야 하는 카탈로그·주문 테이블.
-- 실제 반품 테이블, RLS 및 승인 RPC는 supabase/migrations에서 로드한다.
CREATE TABLE public.products (
  product_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL
);
CREATE TABLE public.orders (
  order_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  order_date timestamptz NOT NULL DEFAULT now(),
  total_amount integer NOT NULL,
  status text NOT NULL
);
CREATE TABLE public.order_items (
  order_item_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(order_id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(product_id),
  size text NOT NULL,
  quantity integer NOT NULL,
  price integer NOT NULL
);
CREATE TABLE public.inventory (
  product_id uuid NOT NULL REFERENCES public.products(product_id),
  size text NOT NULL,
  stock integer NOT NULL,
  PRIMARY KEY (product_id, size)
);
