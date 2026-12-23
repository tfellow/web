-- MY Word Arcade 통합판 (7종 → 16종) : 새 게임 저장 허용 + 랭킹
-- supabase_wordarcade.sql 다음에 실행해요. 여러 번 실행해도 안전하고, 지우는 기록은 없어요.

-- 1) 새 게임 9종도 저장할 수 있게
alter table public.wa_plays drop constraint if exists wa_plays_game_check;
alter table public.wa_plays add constraint wa_plays_game_check check (game in (
  'match','spell','order','listen','cross','battle','crypto',
  'meaning','wordpick','define','write','memory','anagram','ox','connect','wordle'));

-- 2) 랭킹: 게임마다 최고 점수 1개만 세요 (같은 게임을 반복해도 계속 오르지 않아요). p_game = 'all' 이면 게임별 최고 점수의 합
--    이름은 who_label: 학생에게는 닉네임만, 관리자에게는 닉네임 · 이름 · 학번. 관리자 기록은 순위에서 빼요.
create or replace function public.wa_rank(p_game text default 'all', p_week boolean default true) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  res jsonb;
begin
  if v_uid is null or not public.wa_allowed() then raise exception 'WA_DENIED'; end if;
  with b as (
    select user_id, min(lower(email)) email, game, max(score) best, count(*) plays
    from public.wa_plays
    where (p_game = 'all' or game = p_game)
      and (not p_week or created_at >= now() - interval '7 days')
      and not public.is_admin_email(email)
    group by user_id, game
  ), s as (
    select user_id, min(email) email, sum(best)::int score, sum(plays)::int plays, count(*)::int games from b group by user_id
  ), r as (
    select s.*, rank() over (order by score desc) rk from s where score > 0
  )
  select jsonb_build_object(
    'n', (select count(*) from r),
    'me', (select jsonb_build_object('rank', rk, 'score', score) from r where user_id = v_uid),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', public.who_label(t.email), 'score', score,
        'plays', plays, 'games', games, 'me', user_id = v_uid) order by rk, plays)
      from (select * from r order by rk, plays limit 30) t), '[]'::jsonb)) into res;
  return res;
end $$;
revoke all on function public.wa_rank(text, boolean) from public, anon;
grant execute on function public.wa_rank(text, boolean) to authenticated;
