-- MY Brain Up: 학생 오류 제보 반영 (2026-12-22)
-- '소나기'를 쓴 소설가 문제: 정답이 ① 박완서로 되어 있던 것을 황순원으로 바로잡아요.
-- 보기의 '이청조'는 '이청준'의 오타라 함께 고쳐요. 여러 번 실행해도 괜찮아요.
-- Supabase → SQL Editor 에 전체를 붙여 넣고 Run.

update public.bu_questions
set answer  = array_position(choices, '황순원')::text,
    choices = array_replace(choices, '이청조', '이청준')
where qtype = 'mc'
  and question like '%소나기%소설가%'
  and '황순원' = any (choices);

-- 확인: 맨 위 '고친 문제' 줄의 정답이 황순원이면 성공이에요.
-- '점검 필요' 줄은 해설에 정답은 없고 다른 보기가 나오는 문제예요.
-- (틀린 문제라는 뜻은 아니니 눈으로 확인해요. 이 부분은 아무것도 바꾸지 않아요.)
select x.kind as "구분", x.id, x.question as "문제", x.choices as "보기",
       x.answer as "정답 번호", x.answer_text as "정답", x.explain as "해설"
from (
  select case when q.question like '%소나기%소설가%' and '황순원' = any (q.choices)
              then '고친 문제' else '점검 필요' end as kind,
         q.id, q.question, q.choices, q.answer, a.answer_text, q.explain,
         exists (
           select 1 from unnest(q.choices) c
           where char_length(trim(c)) >= 2
             and c <> a.answer_text
             and position(trim(c) in q.explain) > 0
         ) and position(trim(a.answer_text) in q.explain) = 0 as suspect
  from public.bu_questions q
  cross join lateral (
    select c as answer_text
    from unnest(q.choices) with ordinality u(c, n)
    where n::text = trim(q.answer)
  ) a
  where q.qtype = 'mc'
) x
where x.kind = '고친 문제' or x.suspect
order by (x.kind = '고친 문제') desc, x.id;
