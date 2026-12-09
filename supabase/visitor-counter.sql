-- Optional production setup after preview approval. Independent of the CMS.
begin;
create schema if not exists private;
create table if not exists private.visitor_counter (
  singleton boolean primary key default true check (singleton),
  browsers bigint not null default 0 check (browsers >= 0),
  secret_hash bytea
);
insert into private.visitor_counter(singleton) values (true) on conflict do nothing;
create table if not exists private.counted_browsers (
  browser_hash text primary key check (browser_hash ~ '^[0-9a-f]{64}$')
);
-- Previous previews did not record arrival order. Assign any legacy rows a
-- stable position once; new rows receive their position at registration.
alter table private.counted_browsers add column if not exists position bigint;
with missing as (
  select browser_hash, coalesce((select max(position) from private.counted_browsers), 0)
    + row_number() over (order by browser_hash) as assigned
  from private.counted_browsers where position is null
)
update private.counted_browsers b set position = m.assigned
from missing m where b.browser_hash = m.browser_hash;
alter table private.counted_browsers alter column position set not null;
create unique index if not exists counted_browsers_position on private.counted_browsers(position);
revoke all on private.visitor_counter, private.counted_browsers from public, anon, authenticated;
alter table private.visitor_counter enable row level security;
alter table private.counted_browsers enable row level security;

create or replace function public.portfolio_visitor_count(counter_secret text, browser_hash text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  n bigint;
begin
  select c.browsers into n from private.visitor_counter c where c.singleton
    and c.secret_hash = sha256(convert_to(counter_secret, 'UTF8'));
  if not found then raise insufficient_privilege; end if;
  if browser_hash is not null then
    select b.position into n from private.counted_browsers b where b.browser_hash = $2;
    if not found then
      perform 1 from private.visitor_counter where singleton for update;
      select b.position into n from private.counted_browsers b where b.browser_hash = $2;
      if not found then
        update private.visitor_counter set browsers = browsers + 1 where singleton returning browsers into n;
        insert into private.counted_browsers(browser_hash,position) values ($2,n);
      end if;
    end if;
  end if;
  return 3333 + greatest(n - 1, 0);
end;
$$;
revoke all on function public.portfolio_visitor_count(text,text) from public, authenticated;
grant execute on function public.portfolio_visitor_count(text,text) to anon;
commit;
