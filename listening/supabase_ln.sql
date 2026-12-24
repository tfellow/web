-- MY Listening (영어 듣기 연습) 표 (2026-12-24, Claude)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.
-- 기출 문제지 그림은 비공개 저장소 ln-exam 에만, 기출 정답은 교사만 읽는 ln_keys 에만 둬요. 학생은 ln_grade 로 채점만 받아요.

create table if not exists public.ln_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.ln_settings (key, value) values ('open', 'true'), ('allow_external', 'false'), ('past_open', 'true')
on conflict (key) do nothing;

create or replace function public.ln_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or (coalesce((select value <> 'false'::jsonb from public.ln_settings where key = 'open'), true)
          and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
               or coalesce((select value = 'true'::jsonb from public.ln_settings where key = 'allow_external'), false)))
$$;
create or replace function public.ln_past_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or (public.ln_can() and lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
          and coalesce((select value <> 'false'::jsonb from public.ln_settings where key = 'past_open'), true))
$$;
revoke all on function public.ln_can(), public.ln_past_can() from public, anon;
grant execute on function public.ln_can(), public.ln_past_can() to authenticated;

-- 연습·실전 결과 (한 번 마칠 때마다 1행)
create table if not exists public.ln_results (
  user_id    uuid not null default auth.uid(),
  id         text not null,                    -- 앱이 만든 id: 다시 보내도 한 번만 저장
  email      text not null,
  lv         text not null check (lv in ('m1','m2','m3','h1','h2','h3')),
  kind       text not null check (kind in ('type','mock','past')),
  key        text not null,                    -- 유형 id, k1/k2, 기출 id
  total      int  not null check (total between 1 and 100),
  correct    int  not null check (correct between 0 and total),
  secs       int,
  detail     jsonb not null default '[]',      -- [{id, ty, ok, pick, plays}]
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists ln_results_email_idx on public.ln_results (email, created_at desc);
create index if not exists ln_results_time_idx  on public.ln_results (created_at desc);

-- 기출 (문제지 정보 / 정답)
create table if not exists public.ln_papers (
  id    text primary key,                      -- '2026-2-m1'
  lv    text not null,
  title text not null,
  sort  int  not null default 0,
  data  jsonb not null default '{}'            -- {pages, audio, source, paper, types, n}
);
create table if not exists public.ln_keys (
  id  text primary key references public.ln_papers(id) on delete cascade,
  ans jsonb not null                           -- [1~5, ...]
);

alter table public.ln_settings enable row level security;
alter table public.ln_results  enable row level security;
alter table public.ln_papers   enable row level security;
alter table public.ln_keys     enable row level security;

drop policy if exists ln_set_read on public.ln_settings;
create policy ln_set_read on public.ln_settings for select to authenticated using (true);
drop policy if exists ln_set_write on public.ln_settings;
create policy ln_set_write on public.ln_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ln_res_read on public.ln_results;
create policy ln_res_read on public.ln_results for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ln_res_insert on public.ln_results;
create policy ln_res_insert on public.ln_results for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ln_can());
drop policy if exists ln_res_delete on public.ln_results;
create policy ln_res_delete on public.ln_results for delete to authenticated using (public.is_admin());

drop policy if exists ln_pap_read on public.ln_papers;
create policy ln_pap_read on public.ln_papers for select to authenticated using (public.ln_past_can());
drop policy if exists ln_pap_write on public.ln_papers;
create policy ln_pap_write on public.ln_papers for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists ln_key_admin on public.ln_keys;
create policy ln_key_admin on public.ln_keys for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.ln_settings, public.ln_results, public.ln_papers, public.ln_keys from anon;
grant select, insert, update, delete on public.ln_settings, public.ln_papers, public.ln_keys to authenticated;
grant select, insert, delete on public.ln_results to authenticated;
revoke truncate, references, trigger on public.ln_settings, public.ln_results, public.ln_papers, public.ln_keys from authenticated;

-- 기출 채점: 정답표는 답을 모두 낸 뒤에만 돌려줘요
create or replace function public.ln_grade(p_id text, p_ans jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k jsonb;
begin
  if not public.ln_past_can() then raise exception 'not allowed'; end if;
  select ans into k from public.ln_keys where id = p_id;
  if k is null then raise exception 'no paper'; end if;
  if jsonb_typeof(p_ans) is distinct from 'array' or jsonb_array_length(p_ans) <> jsonb_array_length(k) then raise exception 'bad answers'; end if;
  return k;
end $$;
revoke all on function public.ln_grade(text, jsonb) from public, anon;
grant execute on function public.ln_grade(text, jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ln-exam', 'ln-exam', false, 2097152, array['image/webp'])
on conflict (id) do nothing;
drop policy if exists ln_img_read on storage.objects;
create policy ln_img_read on storage.objects for select to authenticated using (bucket_id = 'ln-exam' and public.ln_past_can());
drop policy if exists ln_img_insert on storage.objects;
create policy ln_img_insert on storage.objects for insert to authenticated with check (bucket_id = 'ln-exam' and public.is_admin());
drop policy if exists ln_img_update on storage.objects;
create policy ln_img_update on storage.objects for update to authenticated
  using (bucket_id = 'ln-exam' and public.is_admin()) with check (bucket_id = 'ln-exam' and public.is_admin());

create or replace function public.ln_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')), 'admin', public.is_admin(), 'can', public.ln_can(), 'past', public.ln_past_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.ln_me() from public, anon;
grant execute on function public.ln_me() to authenticated;

select 'ln ok' as result;
