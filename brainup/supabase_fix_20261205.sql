-- MY Brain Up: 학생 오류 제보 2건 반영 (2026-12-05)
-- 1) 직유법 문제(#755): 보기 ④ "세월이 화살처럼 날아간다"도 '~처럼'을 쓴 직유법이라 정답이 2개였어요.
--    → ④를 의인법 구절로 바꿔 정답이 ② 하나가 되게 하고, 해설을 보완해요.
--    앞으로를 위해 객관식 복수정답('1|3', 하나만 골라도 정답)도 채점되게 bu_grade·bu_fifty를 바꿨어요.
-- 2) 화폐 단위 문제(#108): '₩'도 정답으로 인정해요. bu_norm은 ₩·￦를 '원'으로 바꿔서 비교해요.
-- supabase_brainup.sql 전체를 다시 실행해도 같은 함수가 들어가요. 이 파일은 바뀐 부분만 담았어요.

create or replace function public.bu_norm(t text) returns text
language sql immutable as $$
  -- ₩·￦ 기호는 '원'으로 바꿔요 (문장부호로 지워지지 않게, 2026-12-05 학생 제보)
  select regexp_replace(lower(translate(coalesce(t, ''), '₩￦', '원원')), '[[:space:][:punct:]·“”‘’…]', '', 'g')
$$;

create or replace function public.bu_grade(p_uid uuid, t public.bu_ticket, p_given text, p_timeout boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  q public.bu_questions; d date := public.bu_today(); okb boolean := false; oki int; v_pts int := 0;
  em text := lower(coalesce(auth.jwt() ->> 'email', '')); d10len int := 0; dbl boolean := false;
  mset jsonb; mon boolean := false; mpts int := 0; kst timestamp := now() at time zone 'Asia/Seoul';
begin
  select * into q from public.bu_questions where id = t.qid;
  if q.id is null then
    delete from public.bu_ticket where user_id = p_uid;
    return jsonb_build_object('ok', false, 'gone', true);
  end if;
  if not p_timeout then
    if q.qtype = 'mc' then
      -- 복수정답 '1|3' 이면 그중 하나만 골라도 정답 (2026-12-05)
      okb := trim(coalesce(p_given, '')) = any (string_to_array(replace(q.answer, ' ', ''), '|'));
    else
      okb := exists (select 1 from unnest(string_to_array(q.answer, '|')) a
                     where public.bu_norm(a) <> '' and public.bu_norm(a) = public.bu_norm(p_given));
    end if;
  end if;
  oki := okb::int;
  if okb then
    v_pts := case when q.qtype = 'sa' then 2 else 1 end + case when q.lang = 'en' and not t.hint then 1 else 0 end;
  end if;
  -- 👑 왕관 찬스를 받았으면 이번 문제 점수 2배 (맞혀도 틀려도 한 번 쓰면 끝)
  update public.bu_profile set double_next = false where user_id = p_uid and double_next returning true into dbl;
  dbl := coalesce(dbl, false);
  if dbl then v_pts := v_pts * 2; end if;

  insert into public.bu_qstate as s (user_id, qid, tries, correct, last_ok, last_at)
  values (p_uid, q.id, 1, oki, okb, now())
  on conflict (user_id, qid) do update
    set tries = s.tries + 1, correct = s.correct + oki, last_ok = okb, last_at = now();

  insert into public.bu_daily (user_id, email, day) values (p_uid, em, d) on conflict do nothing;
  update public.bu_daily b set
    n = b.n + 1, ok = b.ok + oki,
    mc_n = b.mc_n + (q.qtype = 'mc')::int, mc_ok = b.mc_ok + (q.qtype = 'mc' and okb)::int,
    sa_n = b.sa_n + (q.qtype = 'sa')::int, sa_ok = b.sa_ok + (q.qtype = 'sa' and okb)::int,
    en_n = b.en_n + (q.lang = 'en')::int,  en_ok = b.en_ok + (q.lang = 'en' and okb)::int,
    cats = jsonb_set(b.cats, array[q.category], jsonb_build_array(
             coalesce((b.cats -> q.category ->> 0)::int, 0) + 1,
             coalesce((b.cats -> q.category ->> 1)::int, 0) + oki)),
    d10 = case when t.mode = 'daily' then b.d10 || to_jsonb(oki) else b.d10 end
  where b.user_id = p_uid and b.day = d
  returning jsonb_array_length(b.d10) into d10len;

  -- 오늘의 10문제를 다 풀면 +3
  if t.mode = 'daily' and d10len = 10 then
    v_pts := v_pts + 3;
    -- 🌅 아침 보너스: 선생님이 정한 시간(한국 시간) 안에 10문제를 끝내면 + 보너스
    mset := public.bu_set('morning');
    if coalesce((mset ->> 'on')::boolean, false)
       and (not coalesce((mset ->> 'weekdays')::boolean, true) or extract(isodow from kst) <= 5)
       and kst::time >= coalesce(mset ->> 'from', '06:00')::time
       and kst::time < coalesce(mset ->> 'to', '08:55')::time + interval '1 minute' then
      mon := true; mpts := greatest(0, least(10, coalesce((mset ->> 'pts')::int, 3)));
      v_pts := v_pts + mpts;
    end if;
    update public.bu_daily b set d10_at = now(), morning = mon where b.user_id = p_uid and b.day = d;
  end if;
  if v_pts > 0 then
    update public.bu_daily b set pts = b.pts + v_pts,
      d10_pts = b.d10_pts + case when t.mode = 'daily' then v_pts else 0 end
    where b.user_id = p_uid and b.day = d;
  end if;

  delete from public.bu_ticket where user_id = p_uid;
  return jsonb_build_object(
    'ok', okb, 'timeout', p_timeout, 'points', v_pts, 'qid', q.id, 'qtype', q.qtype, 'lang', q.lang,
    'category', q.category, 'answer', q.answer, 'choices', to_jsonb(q.choices),
    'explain', q.explain, 'ko', q.ko, 'double', dbl, 'mode', t.mode, 'd10len', d10len,
    'morning', mon, 'morning_pts', mpts);
end $$;

create or replace function public.bu_fifty() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); t public.bu_ticket; q public.bu_questions; rm int[]; left_ int;
begin
  select * into t from public.bu_ticket where user_id = uid for update;
  if t.user_id is null or t.crown then raise exception 'BU_NO_TICKET'; end if;
  if t.fifty_rm is not null then return jsonb_build_object('removed', to_jsonb(t.fifty_rm)); end if;
  select * into q from public.bu_questions where id = t.qid;
  if q.qtype <> 'mc' then raise exception 'BU_NOT_MC'; end if;
  left_ := public.bu_use_item('fifty');
  select array_agg(i) into rm from (
    select i from generate_series(1, coalesce(array_length(q.choices, 1), 0)) i
    where not (i::text = any (string_to_array(replace(q.answer, ' ', ''), '|')))
    order by random()
    limit greatest(0, least(2, coalesce(array_length(q.choices, 1), 0) - cardinality(string_to_array(replace(q.answer, ' ', ''), '|')) - 1))) z;
  update public.bu_ticket set fifty_rm = rm where user_id = uid;
  return jsonb_build_object('removed', to_jsonb(rm), 'left', left_);
end $$;

-- ======================================================================
-- 문제 데이터 수정
-- ======================================================================
update public.bu_questions
set choices = array['내 마음은 호수요.', '구름이 솜사탕처럼 피어오른다.', '밤하늘의 보석이 반짝인다.', '바람이 나뭇잎에게 속삭인다.'],
    answer  = '2',
    explain = '''~처럼''이라는 연결어로 구름을 솜사탕에 직접 견주었으니 직유법입니다. ①·③은 은유법, ④는 의인법입니다.'
where id = 755 and question like '%직유법%';

update public.bu_questions
set answer = answer || '|₩'
where id = 108 and qtype = 'sa' and answer not like '%₩%';

-- 확인
select id, choices, answer, explain from public.bu_questions where id in (755, 108);
