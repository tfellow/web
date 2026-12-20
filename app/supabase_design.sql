-- MY Reading Passport 기본 화면 디자인 (교사 화면 → 설정 → 🎨 기본 화면 디자인)
-- mv_layouts 표(teacher/supabase_layouts.sql)에 id 'passport-theme' 한 줄을 더 쓸 수 있게 해요. data = {"design": "journal"}
-- id 'knowledge-theme' 은 MY Knowledge Passport(reading2/app)의 기본 화면 디자인이에요.
-- 읽기는 지금처럼 누구나(로그인 화면에도 적용해야 해서), 쓰기는 교사(is_admin)만. 여러 번 실행해도 안전해요.

alter policy mv_layouts_insert on public.mv_layouts
  with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme'));

alter policy mv_layouts_update on public.mv_layouts
  using (public.is_admin()) with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme'));
