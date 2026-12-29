-- ============================================================
-- 讀心派對：遊玩統計後台（放在雞塊同一個 Supabase 專案，不動雞塊原本的東西）
-- 用法：Supabase → SQL Editor → 貼上整份 → 先把最下面的 Email 換成你的 → Run。
--       重複執行沒關係（會覆蓋函式、不會刪資料）。
-- 遊戲只用公開金鑰（publishable key）呼叫 submit_game_stats；這份不需要也不能放 service_role 金鑰。
-- ============================================================

-- 1. 統計資料表：只能透過函式寫入；任何人都不能直接讀、改、刪
create table if not exists public.game_stats (
  gid        text primary key,
  created_at timestamptz not null default now(),
  app        text,
  v          int,
  stats      jsonb not null
);
create index if not exists game_stats_created_idx on public.game_stats (created_at);
alter table public.game_stats enable row level security;
revoke all on public.game_stats from anon, authenticated;

-- 2. 頻率限制用：只存「IP 加當天日期」的雜湊（看不出原本的 IP），超過一天自動刪掉；統計資料表本身不存 IP
create table if not exists public.game_stats_rate (
  iph text not null,
  at  timestamptz not null default now()
);
create index if not exists game_stats_rate_idx on public.game_stats_rate (iph, at);
alter table public.game_stats_rate enable row level security;
revoke all on public.game_stats_rate from anon, authenticated;

-- 3. 管理員名單（只給解碼 App 讀資料用）
create table if not exists public.game_stats_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.game_stats_admins enable row level security;
revoke all on public.game_stats_admins from anon, authenticated;

-- 4. 寫入函式：遊戲結束時房主那台呼叫；只寫入，不回傳任何資料
create or replace function public.submit_game_stats(p jsonb)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_hdr json;
  v_ip  text;
  v_iph text;
  v_gid text;
begin
  -- 格式檢查（不符合就拒絕）
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad_format'; end if;
  if octet_length(p::text) > 32768 then raise exception 'too_big'; end if;           -- 32 KB（真實一場約 5～15 KB）
  v_gid := p->>'gid';
  if v_gid is null or length(v_gid) < 8 or length(v_gid) > 40 or v_gid !~ '^[A-Za-z0-9._-]+$' then raise exception 'bad_gid'; end if;
  if jsonb_typeof(p->'v') <> 'number' or (p->>'v')::numeric not between 1 and 100 then raise exception 'bad_v'; end if;
  if jsonb_typeof(p->'app') <> 'string' or length(p->>'app') > 20 then raise exception 'bad_app'; end if;
  if jsonb_typeof(p->'cfg'->'np') <> 'number' or (p->'cfg'->>'np')::numeric not between 2 and 20 then raise exception 'bad_np'; end if;
  if jsonb_typeof(p->'qs') <> 'array' or jsonb_array_length(p->'qs') > 200 then raise exception 'bad_qs'; end if;
  if p ? 'pl' and (jsonb_typeof(p->'pl') <> 'array' or jsonb_array_length(p->'pl') > 20) then raise exception 'bad_pl'; end if;
  if p ? 'bot' then raise exception 'bot_data'; end if;                                -- 自動跑的資料不收

  -- 同一場已經收過：直接結束（不算錯）
  if exists (select 1 from public.game_stats s where s.gid = v_gid) then return; end if;

  -- 頻率限制
  if (select count(*) from public.game_stats where created_at > now() - interval '1 minute') >= 30 then raise exception 'rate_minute'; end if;
  if (select count(*) from public.game_stats where created_at > now() - interval '1 day') >= 2000 then raise exception 'rate_day'; end if;
  if (select count(*) from public.game_stats) >= 200000 then raise exception 'full'; end if;

  begin v_hdr := current_setting('request.headers', true)::json; exception when others then v_hdr := null; end;
  v_ip := coalesce(nullif(v_hdr->>'cf-connecting-ip', ''), nullif(split_part(coalesce(v_hdr->>'x-forwarded-for', ''), ',', 1), ''), 'unknown');
  v_iph := encode(sha256(convert_to(trim(v_ip) || '|' || current_date::text, 'UTF8')), 'hex');
  delete from public.game_stats_rate where at < now() - interval '1 day';
  if (select count(*) from public.game_stats_rate r where r.iph = v_iph and r.at > now() - interval '1 hour') >= 20 then raise exception 'rate_ip'; end if;
  insert into public.game_stats_rate (iph) values (v_iph);

  insert into public.game_stats (gid, app, v, stats)
  values (v_gid, p->>'app', (p->>'v')::int, p)
  on conflict (gid) do nothing;
end;
$$;
revoke all on function public.submit_game_stats(jsonb) from public;
grant execute on function public.submit_game_stats(jsonb) to anon, authenticated;

-- 5. 管理員讀取函式：解碼 App 用 Email＋密碼登入後呼叫；不在管理員名單就拒絕；只讀
create or replace function public.admin_export_game_stats(since timestamptz default null)
returns json
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not exists (select 1 from public.game_stats_admins a where a.user_id = auth.uid()) then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  return coalesce((
    select json_agg(json_build_object('gid', s.gid, 'created_at', s.created_at, 'app', s.app, 'v', s.v, 'stats', s.stats) order by s.created_at)
    from public.game_stats s
    where since is null or s.created_at >= since
  ), '[]'::json);
end;
$$;
revoke all on function public.admin_export_game_stats(timestamptz) from public, anon;
grant execute on function public.admin_export_game_stats(timestamptz) to authenticated;

-- 6. 把你的帳號加進管理員名單：把下面的 Email 換成你在 Supabase Authentication 建的帳號（跟雞塊解碼 App 同一個也可以）
insert into public.game_stats_admins (user_id)
select id from auth.users where email = '你的Email@example.com'
on conflict do nothing;

-- ============================================================
-- 執行完請到 Supabase 再確認：
--   ① Authentication → Sign In / Providers → 關掉「Allow new users to sign up」（不讓別人自己註冊）
--   ② 付費方案的話：Settings → Billing → 打開 Spend Cap（花費上限）
-- 檢查（可以在 SQL Editor 跑）：
--   select count(*) from public.game_stats;                 -- 收到幾場
--   select * from public.game_stats_admins;                 -- 有沒有一筆（你的帳號）
-- ============================================================
