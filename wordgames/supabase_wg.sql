-- 단어 게임 다섯 앱(MY Word Search · MY Crossword · MY Hangman · MY Word Dice · MY Mind Reader)의 표 (2026-12-28, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 기록을 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, is_admin_email, roster, nick_of, who_label)을 써요.

-- 0) 교사 설정: 앱마다 따로. app = '*' 은 다섯 앱 공통 (학교 밖 계정 허용, 기본 꺼짐)
create table if not exists public.wg_settings (
  app   text not null,
  key   text not null,
  value jsonb,
  primary key (app, key)
);
insert into public.wg_settings (app, key, value) values ('*', 'allow_external', 'false') on conflict (app, key) do nothing;

create or replace function public.wg_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.wg_settings where app = '*' and key = 'allow_external'), false)
$$;

-- 1) 한 판 = 1행. items = [{id:단어 id, w:단어, ok, hint}], extra = 앱마다 다른 자료
create table if not exists public.wg_sessions (
  user_id     uuid not null default auth.uid(),
  id          text not null check (length(id) between 1 and 80),
  app         text not null check (app in ('wordsearch', 'crossword', 'hangman', 'worddice', 'mindreader')),
  email       text not null,
  day         date not null default (now() at time zone 'Asia/Seoul')::date,
  mode        text not null default 'play',
  book        text,
  lessons     jsonb not null default '[]',
  clue        text not null default '',
  level       int  not null default 0,
  score       int  not null default 0 check (score between 0 and 1000000),
  total       int  not null default 0 check (total between 0 and 500),
  ok          int  not null default 0 check (ok between 0 and 500),
  hints       int  not null default 0,
  sec         int  not null default 0,
  items       jsonb not null default '[]' check (pg_column_size(items) < 60000),
  extra       jsonb not null default '{}' check (pg_column_size(extra) < 60000),
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists wg_sessions_app_day_idx on public.wg_sessions (app, day);
create index if not exists wg_sessions_email_idx on public.wg_sessions (email, app, created_at desc);

-- 시각: 인터넷이 끊겨 늦게 보낸 판은 기기 시각을 믿되, 앞으로 5분·뒤로 14일을 벗어나면 지금으로. 다시 보낸 판은 처음 시각 그대로.
create or replace function public.wg_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at; new.app := old.app; new.user_id := old.user_id; new.email := old.email;
  elsif new.created_at is null or new.created_at > now() + interval '5 minutes' or new.created_at < now() - interval '14 days' then
    new.created_at := now();
  end if;
  new.day := (new.created_at at time zone 'Asia/Seoul')::date;
  new.email := lower(new.email);
  return new;
end $$;
drop trigger if exists wg_stamp on public.wg_sessions;
create trigger wg_stamp before insert or update on public.wg_sessions for each row execute function public.wg_stamp();

-- 2) 학생이 보낸 새 낱말 제안
create table if not exists public.wg_suggestions (
  id          uuid primary key default gen_random_uuid(),
  app         text not null,
  user_id     uuid not null default auth.uid(),
  email       text not null,
  kind        text not null default '',
  text        text not null default '',
  data        jsonb not null default '{}',
  created_at  timestamptz not null default now()
);
create index if not exists wg_suggestions_app_idx on public.wg_suggestions (app, created_at desc);

alter table public.wg_settings    enable row level security;
alter table public.wg_sessions    enable row level security;
alter table public.wg_suggestions enable row level security;

drop policy if exists wg_set_read on public.wg_settings;
create policy wg_set_read on public.wg_settings for select to authenticated using (true);
drop policy if exists wg_set_write on public.wg_settings;
create policy wg_set_write on public.wg_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists wg_ses_read on public.wg_sessions;
create policy wg_ses_read on public.wg_sessions for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wg_ses_insert on public.wg_sessions;
create policy wg_ses_insert on public.wg_sessions for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.wg_can());
drop policy if exists wg_ses_update on public.wg_sessions;
create policy wg_ses_update on public.wg_sessions for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.wg_can());
drop policy if exists wg_ses_delete on public.wg_sessions;
create policy wg_ses_delete on public.wg_sessions for delete to authenticated using (public.is_admin());

-- 제안은 함수로만 보내고(하루 20개), 교사만 읽고 지워요
drop policy if exists wg_sug_read on public.wg_suggestions;
create policy wg_sug_read on public.wg_suggestions for select to authenticated using (public.is_admin());
drop policy if exists wg_sug_delete on public.wg_suggestions;
create policy wg_sug_delete on public.wg_suggestions for delete to authenticated using (public.is_admin());

revoke all on public.wg_settings, public.wg_sessions, public.wg_suggestions from anon, authenticated;
grant select, insert, update, delete on public.wg_settings, public.wg_sessions to authenticated;
grant select, delete on public.wg_suggestions to authenticated;
revoke all on function public.wg_can() from public, anon;
grant execute on function public.wg_can() to authenticated;

-- 3) 내 정보: 이메일 · 닉네임 · 명단(이름·학년·반·번호) · 교사 여부 · 이용 가능 여부
create or replace function public.wg_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(),
    'can', public.wg_can(),
    'nick', public.nick_of(lower(coalesce(auth.jwt() ->> 'email', ''))),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.wg_me() from public, anon;
grant execute on function public.wg_me() to authenticated;

-- 4) 교사 통계에서 뺄 관리자 이메일 (교사만 실행)
create or replace function public.wg_admin_emails() returns text[]
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then return array[]::text[]; end if;
  return array(select lower(email) from public.admins union select lower(email) from public.mg_admins);
end $$;
revoke all on function public.wg_admin_emails() from public, anon;
grant execute on function public.wg_admin_emails() to authenticated;

-- 5) 이번 주(월요일부터, 한국 시간) 순위: 앱마다 점수 합 상위 30명 + 나. 관리자는 빼고, 학생에게는 닉네임만 보내요.
create or replace function public.wg_rank(p_app text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_week date := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
  res jsonb;
begin
  if auth.uid() is null or not public.wg_can() then raise exception 'WG_DENIED'; end if;
  with s as (
    select email, sum(score)::bigint score from public.wg_sessions
    where app = p_app and day >= v_week and not public.is_admin_email(email)
    group by email having sum(score) > 0
  ), r as (select email, score, rank() over (order by score desc) rk from s)
  select coalesce(jsonb_agg(jsonb_build_object('rank', rk, 'nick', public.who_label(email), 'score', score, 'me', email = v_me) order by rk, email = v_me desc, md5(email)), '[]'::jsonb)
    into res from r where rk <= 30 or email = v_me;
  return res;
end $$;
revoke all on function public.wg_rank(text) from public, anon;
grant execute on function public.wg_rank(text) to authenticated;

-- 6) 제안 보내기 (학생 1명 하루 20개까지) / 교사용 목록
create or replace function public.wg_suggest(p_app text, p_kind text, p_text text, p_data jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.wg_can() then raise exception 'WG_DENIED'; end if;
  if p_app not in ('wordsearch', 'crossword', 'hangman', 'worddice', 'mindreader') or pg_column_size(p_data) > 8000 then raise exception 'WG_BAD'; end if;
  if (select count(*) from public.wg_suggestions where user_id = auth.uid() and created_at > now() - interval '1 day') >= 20 then raise exception 'WG_LIMIT'; end if;
  insert into public.wg_suggestions (app, email, kind, text, data)
  values (p_app, lower(auth.jwt() ->> 'email'), left(coalesce(p_kind, ''), 40), left(coalesce(p_text, ''), 300), coalesce(p_data, '{}'));
end $$;
revoke all on function public.wg_suggest(text, text, text, jsonb) from public, anon;
grant execute on function public.wg_suggest(text, text, text, jsonb) to authenticated;

create or replace function public.wg_suggestion_list(p_app text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'WG_DENIED'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'text', text, 'data', data, 'at', created_at, 'nick', public.who_label(email)) order by created_at desc)
                   from (select * from public.wg_suggestions where app = p_app order by created_at desc limit 500) t), '[]'::jsonb);
end $$;
revoke all on function public.wg_suggestion_list(text) from public, anon;
grant execute on function public.wg_suggestion_list(text) to authenticated;

select 'wg ok' as result;
