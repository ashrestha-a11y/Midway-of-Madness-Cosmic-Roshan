begin;
create table if not exists public.midway_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 hero text not null check (length(hero) between 1 and 64),
 kind text not null check(kind in ('clear','build')),
 value jsonb not null,
 primary key(user_id,hero,kind),
 check(case when kind='clear' then jsonb_typeof(value)='boolean'
 when jsonb_typeof(value)='array' then jsonb_array_length(value)<=6 else false end)
);
alter table public.midway_progress enable row level security;
revoke all on public.midway_progress from public, anon, authenticated;
grant select,insert,update on public.midway_progress to authenticated;
drop policy if exists owner_only on public.midway_progress;
create policy owner_only on public.midway_progress for all to authenticated
 using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
