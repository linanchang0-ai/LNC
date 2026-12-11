-- 精选排序：记录「设为精选」的时间，前台「精选商品」按此倒序（后加的排最前）。
alter table public.products add column if not exists featured_at timestamptz;

comment on column public.products.featured_at is '设为精选的时间；前台精选列表按此列倒序排列';

create index if not exists products_featured_at_idx
  on public.products (featured_at desc nulls last)
  where featured is true;

-- 存量精选商品用创建时间回填，避免一次性打乱现有展示顺序。
update public.products
   set featured_at = coalesce(created_at, now())
 where featured is true
   and featured_at is null;
