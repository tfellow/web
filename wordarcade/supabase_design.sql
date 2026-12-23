-- MY Word Arcade 기본 화면 테마 (교사 화면 → 설정 → 🎨 기본 화면 테마)
-- mv_layouts 표(teacher/supabase_layouts.sql)에 id 'arcade-theme' 한 줄을 더 쓸 수 있게 해요. data = {"design": "clay"}
-- 앞의 네 id 는 다른 화면이 써요. app/supabase_design.sql 을 다시 실행하면 이 목록이 줄어드니 이 파일을 나중에 실행해요.
-- 읽기는 지금처럼 누구나, 쓰기는 교사(is_admin)만. 여러 번 실행해도 안전하고 지우는 자료는 없어요.

alter policy mv_layouts_insert on public.mv_layouts
  with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme', 'arcade-theme'));

alter policy mv_layouts_update on public.mv_layouts
  using (public.is_admin()) with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme', 'arcade-theme'));
