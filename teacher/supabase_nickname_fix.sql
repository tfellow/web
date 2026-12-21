-- ======================================================================
-- 실명·학번이 든 닉네임 바꾸기 (2026-12-21, 선생님 결정. supabase_nickname.sql 다음에)
--   규칙에 걸리는 학생만 임시 랜덤 닉네임으로 바꾸고, 안내 창이 뜨도록 nick_todo 에 적어요.
--   전 닉네임은 nick_todo.old_nick 에 남아요. 다시 실행하면 새로 걸리는 학생만 바꿔요.
-- ======================================================================
do $$
declare r record; n text;
begin
  for r in select id, email, nickname from public.profiles where public.nick_bad(email, nickname) is not null order by id loop
    n := public.new_nickname();
    update public.profiles set nickname = n where id = r.id;
    insert into public.nick_todo(id, old_nick, temp_nick) values (r.id, r.nickname, n)
      on conflict (id) do update set old_nick = excluded.old_nick, temp_nick = excluded.temp_nick, made_at = now(), done_at = null;
  end loop;
end $$;

-- 확인: left·mg_diff·bu_diff·cz_diff 는 0 이어야 해요
select jsonb_build_object('todo', (select count(*) from public.nick_todo where done_at is null),
  'left', (select count(*) from public.profiles where public.nick_bad(email, nickname) is not null),
  'mg_diff', (select count(*) from public.mg_players m join public.profiles p using (id) where m.nickname is distinct from p.nickname),
  'bu_diff', (select count(*) from public.bu_profile b join public.profiles p on p.id = b.user_id where b.nickname is distinct from p.nickname),
  'cz_diff', (select count(*) from public.cz_users z join public.profiles p on lower(p.email) = lower(z.id) where z.data ->> 'role' = 'student' and z.data ->> 'nickname' is distinct from p.nickname)) as out;
