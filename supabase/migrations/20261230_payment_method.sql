alter table public.jobs add column if not exists payment_method text;
alter table public.jobs drop constraint if exists jobs_payment_method_check;
alter table public.jobs add constraint jobs_payment_method_check
  check (payment_method is null or payment_method in ('cash','transfer','pos'));

create or replace function public.jobs_set_payment_method()
returns trigger language plpgsql set search_path to 'public' as $$
declare v text;
begin
  if new.record_type = 'sale' and new.payment_method is null then
    v := lower(nullif(trim(current_setting('app.payment_method', true)), ''));
    if v is not null then new.payment_method := v; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_jobs_payment_method on public.jobs;
create trigger trg_jobs_payment_method
before insert on public.jobs
for each row execute function public.jobs_set_payment_method();

create or replace function public.record_sale_pm(
  p_catalogue_item_id uuid, p_quantity integer, p_unit_price numeric,
  p_payment_method text, p_reason text default 'Sale')
returns table(job_id bigint, updated boolean, new_quantity integer,
              reorder_level integer, crossed_threshold boolean)
language plpgsql set search_path to 'public' as $$
declare v_method text := lower(trim(coalesce(p_payment_method, '')));
begin
  if v_method not in ('cash','transfer','pos') then
    raise exception 'Invalid payment method';
  end if;
  perform set_config('app.payment_method', v_method, true);
  return query select * from public.record_sale(
    p_catalogue_item_id, p_quantity, p_unit_price, p_reason);
  perform set_config('app.payment_method', '', true);
end;
$$;

create or replace function public.record_sale_cart_v3(
  p_client_id uuid, p_lines jsonb, p_payment_method text,
  p_reason text default 'Sale', p_occurred_at timestamptz default null,
  p_offline boolean default false)
returns table(out_group_id uuid, out_line_count integer, out_total numeric,
              out_already_synced boolean, out_review text)
language plpgsql set search_path to 'public' as $$
declare v_method text := lower(trim(coalesce(p_payment_method, '')));
begin
  if v_method not in ('cash','transfer','pos') then
    raise exception 'Invalid payment method';
  end if;
  perform set_config('app.payment_method', v_method, true);
  return query select * from public.record_sale_cart_v2(
    p_client_id, p_lines, p_reason, p_occurred_at, p_offline);
  perform set_config('app.payment_method', '', true);
end;
$$;

revoke all on function public.record_sale_pm(uuid, integer, numeric, text, text) from public, anon;
grant execute on function public.record_sale_pm(uuid, integer, numeric, text, text) to authenticated;
revoke all on function public.record_sale_cart_v3(uuid, jsonb, text, text, timestamptz, boolean) from public, anon;
grant execute on function public.record_sale_cart_v3(uuid, jsonb, text, text, timestamptz, boolean) to authenticated;