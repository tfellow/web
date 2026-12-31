-- MY Planet 별과 상점, 내 옷장 (2026-12-26, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전해요. 기록을 지우지 않아요.
-- 먼저 실행되어 있어야 하는 것: supabase_planet.sql, daily/supabase_md.sql
--
-- 별은 화면이 아니라 서버가 줘요. pl_settle(학생) 이 여러 앱에 남은 기록을 보고 장부(pl_stars)에 한 번씩만 적어요.
--   · 같은 책·단원·퍼즐은 처음 한 번만. 앱마다 하루 한도가 있고, 모두 합쳐 하루 10개(pl_config.day_cap)까지예요.
--   · 한도를 넘은 기록은 0개로 적어 두어서 나중에 다시 세지 않아요.
--   · 한 주(월~일)에 3일 공부하면 보너스 3개, 처음 들어오면 환영 별 10개.
-- 남은 별 = 받은 별 전부 - 산 값 전부. 받은 별 줄은 줄지 않아요 (밤하늘에는 모은 별 전부가 보여요).
-- 산 옷은 pl_own(내 옷장)에 계속 남아요. 갈아입을 때는 별이 들지 않아요.
-- 상점은 처음에 닫혀 있어요(pl_config.shop_open = false). 닫혀 있는 동안은 지금처럼 모든 옷이 자유예요.
--   교사 화면에서 열면 그때 입고 있던 옷이 모두 선물로 옷장에 들어가고, 그 뒤로는 가진 옷만 저장돼요.
-- 새 옷을 그림(parts2.json)에 넣으면 pl_items 에도 한 줄을 넣어요 (id = '성별.칸.이름', price 0 = 기본 옷).
--   ★Claude★/MY Planet/별 상점 시안/items.mjs 가 아래 값 줄을 만들어요. 값은 이 표에서 바꾸면 바로 바뀌어요.

-- ======================================================================
-- 1) 표 (모두 함수로만 읽고 써요)
-- ======================================================================
alter table public.pl_config add column if not exists shop_open boolean not null default false;
alter table public.pl_config add column if not exists day_cap int not null default 10 check (day_cap between 1 and 100);

create table if not exists public.pl_items (
  id     text primary key check (id ~ '^[a-z0-9.]{3,40}$'),
  price  int not null check (price between 0 and 500),
  active boolean not null default true
);
-- 한 번 사면 모든 색을 별 없이 바꾸는 아이템 (2026-12-29 선생님 결정: 슬리퍼)
alter table public.pl_items add column if not exists anycolor boolean not null default false;
create table if not exists public.pl_own (
  user_id uuid not null references auth.users(id) on delete cascade,
  item    text not null references public.pl_items(id),
  color   int not null default 0 check (color between 0 and 30),
  price   int not null check (price >= 0),          -- 0 = 선물
  at      timestamptz not null default now(),
  primary key (user_id, item, color)
);
create table if not exists public.pl_stars (
  user_id uuid not null references auth.users(id) on delete cascade,
  key     text not null,                            -- 무엇으로 받았는지 (같은 것은 한 번만)
  app     text not null,
  n       int not null,
  day     date not null,
  at      timestamptz not null default now(),
  note    text,
  by_email text,                                    -- 선생님 별을 준 사람
  primary key (user_id, key)
);
-- 별자리: 별을 하나씩 순서대로 켜요. 별 하나 = price 개. 별의 위치와 이야기는 화면(sky-data.js)에 있고 여기에는 별 수만 있어요
create table if not exists public.pl_cons (
  id text primary key, stars int not null check (stars between 1 and 40), price int not null default 1 check (price between 0 and 50), sort int not null
);
insert into public.pl_cons (id, stars, sort) select v.id, v.n, v.s from (values
  ('dipper',7,1), ('orion',8,2), ('cassiopeia',5,3), ('littledipper',7,4), ('cygnus',6,5), ('lyra',5,6), ('aquila',7,7), ('pegasus',8,8),
  ('aries',4,9), ('taurus',8,10), ('gemini',11,11), ('cancer',5,12), ('leo',9,13), ('virgo',12,14), ('libra',6,15), ('scorpius',14,16),
  ('sagittarius',8,17), ('capricornus',9,18), ('aquarius',10,19), ('pisces',15,20)) v(id, n, s) on conflict (id) do nothing;
create table if not exists public.pl_lit (
  user_id uuid not null references auth.users(id) on delete cascade,
  con     text not null references public.pl_cons(id),
  n       int not null check (n > 0),               -- 켠 별 수
  price   int not null default 0 check (price >= 0), -- 지금까지 쓴 별
  at      timestamptz not null default now(),       -- 마지막으로 켠 때
  primary key (user_id, con)
);
-- 내 행성의 하늘에 띄울지 (완성한 별자리만 떠요). 새로 완성하면 저절로 떠요
alter table public.pl_lit add column if not exists up boolean not null default true;
create index if not exists pl_stars_day_idx on public.pl_stars (user_id, day);
create table if not exists public.pl_star_apps (
  app text primary key, name text not null, rule text not null, sort int not null, is_on boolean not null default false
);
insert into public.pl_star_apps (app, name, rule, sort, is_on) values
  ('read', 'MY Reading Passport', '새 책·글 퀴즈 60점 이상 2개 (하루 2권)', 0, true),
  ('know', 'MY Knowledge Passport', '새 책·글 퀴즈 60점 이상 2개 (하루 2권)', 1, true),
  ('grammar', 'MY Grammar', '새 단원 도장 2개 (하루 3단원)', 2, true),
  ('forest', 'MY Word Forest', '하루 목표 1개, 새 단원 테스트 80점 넘기 2개 (하루 2과)', 3, true),
  ('brain', 'MY Brain Up', '오늘의 10문제 1개', 4, true),
  ('puzzle', 'MY Puzzle Lab', '처음 푸는 퍼즐 3개마다 1개 (하루 2개)', 5, true),
  ('daily', 'MY Daily', '코너 하나마다 1개 (하루 4개)', 6, true),
  ('listen', 'MY Listening', '새 유형 70점 넘기 1개 (하루 2개), 모의고사 한 회 3개', 7, true),
  ('story', 'MY Story Choice', '새 결말 1개 (하루 2개)', 8, true),
  ('arcade', 'MY Word Arcade', '단어 5개 이상 게임 한 판 1개 (하루 1개)', 9, true),
  ('board', 'MY Board', '게시판마다 첫 카드 1개, 다음 날에 (하루 2개)', 10, true),
  ('cinquain', 'MY Cinquain', '전시된 시 3개 (하루 1편)', 11, true),
  ('battle', 'MY Quiz Battle', '게임에서 10등 안에 들기 1개 (하루 1개)', 12, true),
  ('chain', 'MY Word Chain', '대결에서 10등 안에 들기 1개 (하루 1개)', 13, true),
  ('splash', 'MY Word Splash', '게임에서 10등 안에 들기 1개 (하루 1개)', 14, true),
  ('voyage', 'MY Word Voyage', '그날의 새 단어와 복습 모두 마치기 1개 (하루 1개)', 15, true)
on conflict (app) do nothing;
-- 2026-12-28 규칙이 바뀌었어요 (전에는 끝까지 참여하기). 켜고 끄는 것은 교사 화면에서 해요
update public.pl_star_apps set rule = '게임에서 10등 안에 들기 1개 (하루 1개)' where app = 'battle';
-- 2026-12-28 두 여권을 따로 세요: 각각 하루 2권 (전에는 합쳐서 3권). 그전에 받은 지식 여권 별은 장부에 app = 'read', 열쇠 'K:'로 남아 있어요
update public.pl_star_apps set name = 'MY Reading Passport', rule = '새 책·글 퀴즈 60점 이상 2개 (하루 2권)', sort = 0 where app = 'read';

insert into public.pl_items (id, price) values
  ('girl.top.hoodie',0), ('girl.top.cardigan',4), ('girl.top.blouse',4), ('girl.top.sweat',0), ('girl.top.denimjk',4), ('girl.top.puffer',4),
  ('girl.top.stripe',4), ('girl.top.vest',4), ('girl.bottom.pleats',0), ('girl.bottom.longskirt',4), ('girl.bottom.jeans',0), ('girl.bottom.jogger',0),
  ('girl.one.pantsuit',6), ('girl.one.tweed',6), ('girl.one.office',6), ('girl.one.trench',6), ('girl.one.shirtdress',6), ('girl.one.pinafore',6),
  ('girl.one.hanbok',8), ('girl.one.dangui',8), ('girl.one.saekdong',8), ('girl.one.flowerhb',8), ('girl.one.baeja',8), ('girl.one.dailyhb',7),
  ('girl.one.wonsam',10), ('girl.one.knitdress',6), ('girl.top.blazer',4), ('girl.top.summer',4), ('girl.bottom.check',4), ('girl.bottom.slacks',4),
  ('girl.shoes.loafers',0), ('girl.shoes.boots',3), ('girl.shoes.mary',3), ('girl.shoes.hightop',3), ('girl.hat.beret',3), ('girl.hat.bucket',3),
  ('girl.hat.cap',3), ('girl.hat.beanie',3), ('girl.face.round',0), ('girl.face.square',0), ('girl.face.sunglass',2), ('girl.face.cateye',2),
  ('girl.face.halfrim',2), ('girl.face.heart',2), ('girl.neck.scarf',2), ('girl.socks.crew',0), ('girl.socks.knee',1), ('girl.socks.stripesock',1),
  ('girl.socks.tights',1), ('girl.shoes.sneakers',0), ('girl.shoes.slipper',3), ('girl.socks.ankle',0), ('girl.shoes.sandal',3),
  ('girl.one.ballgown',10), ('girl.one.evening',10), ('girl.one.party',8), ('girl.one.lace',8), ('girl.one.star',10), ('girl.one.flower',8),
  ('girl.one.velvet',10), ('girl.one.royal',12), ('girl.one.win',0), ('girl.one.sum',0), ('girl.shoes.kkotsin',3), ('girl.shoes.danghye',3),
  ('girl.shoes.gomusin',3), ('girl.shoes.furshoe',3), ('girl.shoes.pumps',3), ('girl.shoes.ribbonflat',3), ('girl.shoes.strap',3),
  ('girl.shoes.oxford',3), ('boy.top.hoodie',0), ('boy.top.sweat',0), ('boy.top.shirt',0), ('boy.top.vest',4), ('boy.top.denimjk',4),
  ('boy.top.puffer',4), ('boy.top.varsity',4), ('boy.bottom.jeans',0), ('boy.bottom.slacks',0), ('boy.bottom.jogger',0), ('boy.bottom.cargo',4),
  ('boy.top.blazer',4), ('boy.top.summer',4), ('boy.top.track',4), ('boy.one.hanbok',8), ('boy.one.dopo',8), ('boy.one.gonryong',10),
  ('boy.one.kwaeja',8), ('boy.one.cheollik',8), ('boy.one.magoja',8), ('boy.one.dailyhb',7), ('boy.shoes.loafers',0), ('boy.shoes.dress',3),
  ('boy.shoes.boots',3), ('boy.shoes.hightop',3), ('boy.hat.cap',3), ('boy.hat.beanie',3), ('boy.hat.bucket',3), ('boy.neck.scarf',2),
  ('boy.face.round',0), ('boy.face.square',0), ('boy.face.sunglass',2), ('boy.face.cateye',2), ('boy.face.halfrim',2), ('boy.face.heart',2),
  ('boy.hat.phones',3), ('boy.top.dshirt',4), ('boy.top.checkl',4), ('boy.top.checks',4), ('boy.shoes.slipper',3), ('boy.tie.tie',2),
  ('boy.tie.bowtie',2), ('boy.outer.suitjk',5), ('boy.outer.suitopen',5), ('boy.outer.cardi',5), ('boy.outer.suitvest',5), ('boy.socks.crew',0),
  ('boy.socks.stripesock',1), ('boy.shoes.sneakers',0), ('boy.socks.ankle',0), ('boy.shoes.sandal',3), ('boy.shoes.runner',3), ('boy.shoes.rainboots',3),
  ('boy.one.three',6), ('boy.one.double',6), ('boy.one.tux',8), ('boy.one.checksuit',6), ('boy.one.turtle',6), ('boy.one.longcoat',6),
  ('boy.one.tailcoat',10), ('boy.one.prince',12), ('boy.one.win',0), ('boy.one.sum',0), ('boy.shoes.taesahye',3), ('boy.shoes.mokhwa',3),
  ('boy.shoes.gomusin',3), ('boy.shoes.jipsin',3), ('boy.shoes.wingtip',3), ('boy.shoes.monk',3), ('boy.shoes.chelsea',3), ('boy.shoes.tassel',3),
  ('hair.black',0), ('hair.dark',0), ('hair.brown',0), ('hair.light',4), ('hair.blond',4), ('hair.silver',4), ('hair.red',4), ('hair.pink',4),
  ('hair.purple',4), ('hair.blue',4), ('hair.mint',4), ('pet.cat',12), ('pet.puppy',12), ('pet.rabbit',12), ('pet.hamster',12), ('pet.hedgehog',12),
  ('pet.turtle',12), ('pet.tuxcat',12), ('pet.poodle',12)
on conflict (id) do nothing;
-- 2026-12-26 새 모자·아래옷·목도리
insert into public.pl_items (id, price) values
  ('girl.hat.strawhat',3), ('girl.hat.fedora',3), ('girl.hat.newsboy',3), ('girl.hat.visor',3), ('girl.hat.pompom',3), ('girl.hat.trapper',3),
  ('girl.hat.sailor',3), ('girl.hat.earmuffs',3), ('girl.hat.crown',6), ('girl.hat.flowercrown',5), ('girl.hat.bunny',3), ('girl.hat.catear',3),
  ('girl.hat.santa',4), ('girl.hat.gradcap',4), ('girl.hat.witch',5), ('girl.hat.partyhat',3), ('girl.hat.gat',5), ('girl.hat.bokgeon',4),
  ('girl.hat.ikseon',6), ('girl.hat.jokduri',6), ('girl.hat.ayam',4), ('girl.hat.baetssi',3), ('girl.hat.ribbonband',3), ('girl.hat.headscarf',3),
  ('girl.neck.checkmuf',2), ('girl.neck.stripemuf',2), ('girl.neck.snood',2), ('girl.neck.furmuf',3), ('girl.neck.silk',2), ('girl.neck.neckerchief',2),
  ('girl.neck.cable',2), ('girl.neck.shawl',3), ('girl.bottom.denimskirt',4), ('girl.bottom.tiered',4), ('girl.bottom.tutu',5), ('girl.bottom.button',4),
  ('girl.bottom.sailorskirt',4), ('girl.bottom.bowskirt',4), ('girl.bottom.denimshorts',4), ('girl.bottom.culottes',4), ('girl.bottom.flare',4),
  ('girl.bottom.widebelt',4), ('girl.bottom.overall',4), ('girl.bottom.tullelong',6), ('boy.hat.strawhat',3), ('boy.hat.fedora',3),
  ('boy.hat.newsboy',3), ('boy.hat.visor',3), ('boy.hat.pompom',3), ('boy.hat.trapper',3), ('boy.hat.sailor',3), ('boy.hat.earmuffs',3),
  ('boy.hat.crown',6), ('boy.hat.flowercrown',5), ('boy.hat.bunny',3), ('boy.hat.catear',3), ('boy.hat.santa',4), ('boy.hat.gradcap',4),
  ('boy.hat.witch',5), ('boy.hat.partyhat',3), ('boy.hat.gat',5), ('boy.hat.bokgeon',4), ('boy.hat.ikseon',6), ('boy.hat.jokduri',6), ('boy.hat.ayam',4),
  ('boy.hat.baetssi',3), ('boy.hat.ribbonband',3), ('boy.hat.headscarf',3), ('boy.neck.checkmuf',2), ('boy.neck.stripemuf',2), ('boy.neck.snood',2),
  ('boy.neck.furmuf',3), ('boy.neck.silk',2), ('boy.neck.neckerchief',2), ('boy.neck.cable',2), ('boy.neck.shawl',3), ('boy.bottom.widejeans',4),
  ('boy.bottom.checkpants',4), ('boy.bottom.corduroy',4), ('boy.bottom.sidestripe',4), ('boy.bottom.denimshorts',4), ('boy.bottom.cargoshorts',4),
  ('boy.bottom.basket',4), ('boy.bottom.chino',4), ('boy.bottom.checkshorts',4), ('boy.bottom.sweatshorts',4), ('boy.bottom.beach',4),
  ('boy.bottom.linen',4)
on conflict (id) do nothing;
-- 2026-12-27 우리 학교 체육복(한 벌 옷)과 새마을 유니폼(윗옷) (교복처럼 기본 옷)
insert into public.pl_items (id, price) values
  ('girl.one.gymwin',0), ('girl.one.gymsum',0), ('girl.top.saemaul',0), ('boy.one.gymwin',0), ('boy.one.gymsum',0), ('boy.top.saemaul',0)
on conflict (id) do nothing;
-- 2026-12-27 교복·체육복을 상의와 하의로 나눈 옷 (기본 옷)
insert into public.pl_items (id, price) values
  ('girl.top.wintop',0), ('girl.bottom.winbot',0), ('girl.top.sumtop',0), ('girl.bottom.sumbot',0),
  ('girl.top.gwtop',0), ('girl.bottom.gwbot',0), ('girl.top.gstop',0), ('girl.bottom.gsbot',0),
  ('boy.top.wintop',0), ('boy.bottom.winbot',0), ('boy.top.sumtop',0), ('boy.bottom.sumbot',0),
  ('boy.top.gwtop',0), ('boy.bottom.gwbot',0), ('boy.top.gstop',0), ('boy.bottom.gsbot',0)
on conflict (id) do nothing;
-- 2026-12-28 학생용 실내화와 목에 거는 학생증 (기본 옷)
insert into public.pl_items (id, price) values
  ('girl.shoes.indoor',0), ('girl.shoes.clog',0), ('girl.card.idcard',0), ('boy.shoes.indoor',0), ('boy.shoes.clog',0), ('boy.card.idcard',0)
on conflict (id) do nothing;
-- 2026-12-28 더블코트, 떡볶이 코트, 할머니 조끼 (겉옷)
insert into public.pl_items (id, price) values
  ('girl.outer.dcoat',5), ('girl.outer.duffle',5), ('girl.outer.gvest',5), ('boy.outer.dcoat',5), ('boy.outer.duffle',5), ('boy.outer.gvest',5)
on conflict (id) do nothing;
-- 2026-12-29 롱패딩, 롱코트, 머리핀 18가지 (똑딱핀과 실핀은 기본 아이템)
insert into public.pl_items (id, price) values
  ('girl.outer.lpad',5), ('girl.outer.lcoat',5), ('girl.pin.snap',0), ('girl.pin.bobby',0), ('girl.pin.ribbonpin',2), ('girl.pin.checkbow',2),
  ('girl.pin.heartpin',2), ('girl.pin.starpin',2), ('girl.pin.flowerpin',2), ('girl.pin.butterfly',2), ('girl.pin.pearl',2), ('girl.pin.claw',2),
  ('girl.pin.bearpin',2), ('girl.pin.snowpin',2), ('girl.pin.cherry',2), ('girl.pin.berry',2), ('girl.pin.tangerine',2), ('girl.pin.clover',2),
  ('girl.pin.rainbow',2), ('girl.pin.sprout',2), ('boy.outer.lpad',5), ('boy.outer.lcoat',5), ('boy.pin.snap',0), ('boy.pin.bobby',0),
  ('boy.pin.ribbonpin',2), ('boy.pin.checkbow',2), ('boy.pin.heartpin',2), ('boy.pin.starpin',2), ('boy.pin.flowerpin',2), ('boy.pin.butterfly',2),
  ('boy.pin.pearl',2), ('boy.pin.claw',2), ('boy.pin.bearpin',2), ('boy.pin.snowpin',2), ('boy.pin.cherry',2), ('boy.pin.berry',2),
  ('boy.pin.tangerine',2), ('boy.pin.clover',2), ('boy.pin.rainbow',2), ('boy.pin.sprout',2)
on conflict (id) do nothing;
-- 2026-12-31 교복 조끼 (기본 옷)
insert into public.pl_items (id, price) values ('girl.top.winvest',0), ('boy.top.winvest',0) on conflict (id) do nothing;
-- 2026-12-29 슬리퍼는 한 번 사면 색을 별 없이 바꿔요
update public.pl_items set anycolor = true where id in ('girl.shoes.slipper', 'boy.shoes.slipper') and not anycolor;

-- MY Daily 배경 값도 낮춰요 (처음 값 그대로일 때만)
update public.md_items m set price = v.n from (values ('snow',15,8),('cherry',20,10),('sea',25,12),('aurora',30,14),('library',40,16),('balloon',50,20)) v(id, o, n)
 where m.id = v.id and m.price = v.o;

do $$ declare t text; begin
  foreach t in array array['pl_items','pl_own','pl_stars','pl_star_apps','pl_cons','pl_lit'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
-- 상점 열기는 함수(pl_shop_set)로만 해요. 화면에서 바꿀 수 있는 것은 "다른 계정 허용"뿐이에요
revoke update on public.pl_config from authenticated;
grant update (allow_outside) on public.pl_config to authenticated;

-- ======================================================================
-- 2) 별 세기 (안에서만 쓰는 함수)
-- ======================================================================
-- 여러 앱의 기록 → 별 받을 일 목록. n 이 0 이면 그 앱의 하루 한도를 넘은 일이에요.
create or replace function public.pl_star_events(p_user uuid, p_email text)
returns table (key text, app text, n int, day date, t timestamptz)
language sql stable security definer set search_path = public as $$
  with raw(key, app, n, cap, grp, t, d) as (
    select 'R:' || q.book_id, 'read', 2, 2, 'read', min(q.submitted_at), null::date from quiz_attempts q
      where q.user_id = p_user and q.total > 0 and q.score * 10 >= q.total * 6 group by q.book_id
    union all select 'K:' || q.book_id, 'know', 2, 2, 'know', min(q.submitted_at), null from r2_quiz_attempts q
      where q.user_id = p_user and q.total > 0 and q.score * 10 >= q.total * 6 group by q.book_id
    union all select 'G:' || m.topic_code, 'grammar', 2, 3, 'grammar', m.earned_at, null from mg_stamps m where m.user_id = p_user
    -- 단어숲 하루 목표: 날짜마다 모은 XP 가 목표(30 이상) 넘기
    union all select 'FG:' || g.d, 'forest', 1, 1, 'forest_goal', (g.d::timestamp + interval '12 hours') at time zone 'Asia/Seoul', g.d
      from (select data -> 'stats' as s from ds_users where id = p_email) u
      cross join lateral (select x::date as d from generate_series(date '2026-09-01', public.md_today(), interval '1 day') x) g
      where jsonb_typeof(u.s -> 'days' -> g.d::text -> 'xp') = 'number'
        and (u.s -> 'days' -> g.d::text ->> 'xp')::numeric >= greatest(30, case when jsonb_typeof(u.s -> 'goal') = 'number' then (u.s ->> 'goal')::numeric else 50 end)
    union all select 'FT:' || md5(coalesce(r.data ->> 'bookId', '') || '|' || coalesce(r.data ->> 'lesson', '')), 'forest', 2, 2, 'forest_test', min(r.created_at), null
      from ds_results r where r.uid = p_email
        and case when jsonb_typeof(r.data -> 'score') = 'number' and jsonb_typeof(r.data -> 'total') = 'number'
                 then (r.data ->> 'total')::numeric > 0 and (r.data ->> 'score')::numeric * 10 >= (r.data ->> 'total')::numeric * 8 else false end
      group by 1
    union all select 'N:' || b.day, 'brain', 1, 1, 'brain', b.d10_at, b.day from bu_daily b where b.user_id = p_user and b.d10_at is not null
    -- 퍼즐: 그날 처음 맞힌 퍼즐 3개째, 6개째에 1개씩
    union all select 'P:' || z.d || ':' || z.rn / 3, 'puzzle', 1, 2, 'puzzle', z.t, z.d from (
        select y.t, y.d, row_number() over (partition by y.d order by y.t, y.type, y.level, y.seed) as rn from (
          select type, level, seed, min(created_at) as t, (min(created_at) at time zone 'Asia/Seoul')::date as d
            from pz_plays where user_id = p_user and correct group by type, level, seed) y) z
      where z.rn in (3, 6)
    union all select 'D:' || m.day || ':' || c.k, 'daily', 1, 4, 'daily',
        coalesce((c.v ->> 'at')::timestamptz, (m.day::timestamp + interval '12 hours') at time zone 'Asia/Seoul'), m.day
      from md_days m cross join lateral jsonb_each(m.done) c(k, v) where m.user_id = p_user
    union all select 'L:' || l.lv || ':' || l.key, 'listen', 1, 2, 'listen_type', min(l.created_at), null from ln_results l
      where l.user_id = p_user and l.kind = 'type' and l.correct * 10 >= l.total * 7 group by l.lv, l.key
    union all select 'LM:' || l.kind || ':' || l.lv || ':' || l.key, 'listen', 3, 1, 'listen_mock', min(l.created_at), null from ln_results l
      where l.user_id = p_user and l.kind in ('mock', 'past') group by l.kind, l.lv, l.key
    union all select 'S:' || s.story || ':' || s.ending, 'story', 1, 2, 'story', min(s.created_at), null from sy_runs s
      where s.user_id = p_user group by s.story, s.ending
    union all select 'A:' || w.d, 'arcade', 1, 1, 'arcade', min(w.t), w.d from (
        select created_at as t, (created_at at time zone 'Asia/Seoul')::date as d from wa_plays where user_id = p_user and n >= 5) w group by w.d
    union all select 'B:' || c.board_id, 'board', 1, 2, 'board', min(c.created_at), null from bd_cards c
      where c.email = p_email and c.state = 'ok' and (c.created_at at time zone 'Asia/Seoul')::date < public.md_today() group by c.board_id
    union all select 'C:' || c.id, 'cinquain', 3, 1, 'cinquain', coalesce(c.shown_at, c.at), null from cq_poems c where c.email = p_email and c.state = 'ok'
    -- Quiz Battle: 게임이 끝나고 저장된 보고서의 개인 순위가 10등 안 (2026-12-28 선생님 결정)
    union all select 'Q:' || r.game_id, 'battle', 1, 1, 'battle', r.played_at, null
      from qb_reports r cross join lateral jsonb_array_elements(r.report -> 'players') p
      where r.report -> 'players' @> jsonb_build_array(jsonb_build_object('email', p_email)) and p ->> 'email' = p_email
        and case when jsonb_typeof(p -> 'rank') = 'number' then (p ->> 'rank')::numeric between 1 and 10 else false end
    -- Word Chain: 끝난 대결의 개인 순위가 10등 안이고 1점이라도 얻었을 때 (2026-12-29 선생님 결정)
    union all select 'WC:' || g.id, 'chain', 1, 1, 'chain', g.ended_at, null
      from wc_players w join wc_games g on g.id = w.game_id
      where w.user_id = p_user and g.status in ('end', 'closed') and not w.kicked and w.rank between 1 and 10 and w.score > 0
    -- Word Splash: 끝난 게임(워드서치·크로스워드)의 개인 순위가 10등 안이고 1점이라도 얻었을 때. 결과는 게임이 끝날 때만 적혀요 (2026-12-30 선생님 결정)
    union all select 'WS:' || s.game_id || ':' || s.no, 'splash', 1, 1, 'splash', s.created_at, null
      from ws_results s where s.user_id = p_user and s.rank between 1 and 10 and s.pts > 0
    -- Word Voyage: 그날의 새 단어와 복습을 모두 마친 날 (2026-12-31 선생님 결정)
    union all select 'V:' || v.day, 'voyage', 1, 1, 'voyage', v.done_at, v.day
      from wv_days v where v.user_id = p_user and v.done_at is not null
  ), dated as (
    select r.*, coalesce(r.d, (r.t at time zone 'Asia/Seoul')::date) as dd from raw r join pl_star_apps a on a.app = r.app and a.is_on where r.t is not null
  )
  select x.key, x.app, case when x.rn <= x.cap then x.n else 0 end, x.dd, x.t
    from (select d.*, row_number() over (partition by d.grp, d.dd order by d.t, d.key) as rn from dated d) x
$$;

-- 새로 받을 별을 장부에 적어요. 같은 학생의 셈이 겹치지 않게 잠가요
create or replace function public.pl_settle(p_user uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
declare em text; cap int; room int; r record; today date := md_today();
begin
  if p_user is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('pl_stars' || p_user::text, 0));
  select lower(email) into em from auth.users where id = p_user;
  if em is null then return; end if;
  select day_cap into cap from pl_config where id = 1;
  perform md_settle(p_user, today - 14, today);
  insert into pl_stars (user_id, key, app, n, day, note) values (p_user, 'WELCOME', 'gift', 10, today, '환영 별') on conflict do nothing;
  for r in select e.* from pl_star_events(p_user, em) e
      where not exists (select 1 from pl_stars s where s.user_id = p_user and s.key = e.key) order by e.day, e.t, e.key loop
    select coalesce(cap, 10) - coalesce(sum(s.n), 0) into room from pl_stars s
      where s.user_id = p_user and s.day = r.day and s.app not in ('gift', 'bonus', 'teacher');
    insert into pl_stars (user_id, key, app, n, day) values (p_user, r.key, r.app, greatest(0, least(r.n, room)), r.day) on conflict do nothing;
  end loop;
  insert into pl_stars (user_id, key, app, n, day, note)
    select p_user, 'W:' || w.wk, 'bonus', 3, w.d3, '한 주에 3일 공부' from (
      select date_trunc('week', s.day)::date as wk, (array_agg(distinct s.day order by s.day))[3] as d3
        from pl_stars s where s.user_id = p_user and s.n > 0 and s.app not in ('gift', 'bonus', 'teacher') group by 1) w
    where w.d3 is not null on conflict do nothing;
end $$;

create or replace function public.pl_balance(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select (coalesce((select sum(n) from pl_stars where user_id = p_user), 0)
        - coalesce((select sum(price) from pl_own where user_id = p_user), 0)
        - coalesce((select sum(price) from pl_lit where user_id = p_user), 0)
        - coalesce((select sum(price) from md_owned where user_id = p_user), 0))::int $$;

-- MY Daily 의 별도 같은 지갑을 써요 (전에는 MY Daily 코너만 셌어요)
create or replace function public.md_stars(p_user uuid) returns int
language plpgsql volatile security definer set search_path = public as $$
begin perform pl_settle(p_user); return pl_balance(p_user); end $$;

-- 옷 한 칸 → 상점 아이템 이름
create or replace function public.pl_item_id(p_chr text, p_slot text, p_item text) returns text
language sql immutable set search_path = '' as $$
  select case when p_slot in ('hair', 'pet') then p_slot when p_chr like 'g%' then 'girl.' || p_slot else 'boy.' || p_slot end || '.' || p_item $$;

-- 캐릭터가 입은 옷 가운데 값이 있는 것들
create or replace function public.pl_worn(p_chr text, p_wear jsonb) returns table (slot text, item text, color int, price int)
language sql stable security definer set search_path = public as $$
  select w.k, i.id, case when w.k in ('hair', 'pet') then 0 when w.v ->> 1 ~ '^\d{1,2}$' then (w.v ->> 1)::int else 0 end, i.price
    from jsonb_each(p_wear) w(k, v) left join pl_items i on i.id = pl_item_id(p_chr, w.k, w.v ->> 0)
   where jsonb_typeof(w.v) = 'array' and coalesce(i.price, -1) <> 0 $$;

-- 상점이 열려 있으면 가진 옷만 저장할 수 있어요 (교사는 모두 자유)
create or replace function public.pl_wear_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or (tg_op = 'UPDATE' and new.chr = old.chr and new.wear = old.wear)
     or not coalesce((select shop_open from pl_config where id = 1), false) or public.is_admin() then return new; end if;
  if exists (select 1 from pl_worn(new.chr, new.wear) w
      where w.item is null or not exists (select 1 from pl_own o where o.user_id = new.user_id and o.item = w.item
        and (o.color = w.color or exists (select 1 from pl_items i where i.id = w.item and i.anycolor and w.color < 14)))) then
    raise exception 'PL_NOT_OWNED'; end if;
  return new;
end $$;
drop trigger if exists pl_wear_guard on public.pl_avatars;
create trigger pl_wear_guard before insert or update on public.pl_avatars for each row execute function public.pl_wear_guard();

create or replace function public.pl_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin if not public.is_admin() then raise exception 'PL_NOT_ADMIN'; end if; end $$;

-- 별 받은 일의 이름 (학생·교사 화면에 보여요)
create or replace function public.pl_star_name(p_app text, p_note text, p_key text) returns text
language sql stable security definer set search_path = public as $$
  select case p_app when 'read' then case when p_key like 'K:%' then 'MY Knowledge Passport' else 'MY Reading Passport' end when 'gift' then coalesce(p_note, '선물') when 'bonus' then coalesce(p_note, '보너스')
    when 'teacher' then '선생님 별' || coalesce(' · ' || nullif(p_note, ''), '') else coalesce((select name from pl_star_apps where app = p_app), p_app) end $$;

revoke all on function public.pl_star_events(uuid, text), public.pl_settle(uuid), public.pl_balance(uuid), public.md_stars(uuid), public.pl_item_id(text, text, text),
  public.pl_worn(text, jsonb), public.pl_wear_guard(), public.pl_admin(), public.pl_star_name(text, text, text) from public, anon, authenticated;

-- ======================================================================
-- 3) 학생이 부르는 함수
-- ======================================================================
-- 내 행성의 하늘에 뜬 별자리: 띄우기로 한 것 가운데 최근에 완성한 6개까지
create or replace function public.pl_sky_ids(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(con order by at desc, con), '[]') from (select l.con, l.at from pl_lit l join pl_cons c on c.id = l.con
    where l.user_id = p_user and l.n >= c.stars and l.up order by l.at desc, l.con limit 6) s;
$$;
revoke all on function public.pl_sky_ids(uuid) from public, anon, authenticated;

create or replace function public.pl_home() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null or not public.pl_allowed() then raise exception 'PL_CLOSED'; end if;
  perform pl_settle(u);
  return jsonb_build_object(
    'open', (select shop_open from pl_config where id = 1), 'admin', public.is_admin(),
    'stars', pl_balance(u), 'total', (select coalesce(sum(n), 0) from pl_stars where user_id = u),
    'today', (select coalesce(sum(n), 0) from pl_stars where user_id = u and day = md_today() and app not in ('gift', 'bonus', 'teacher')),
    'cap', (select day_cap from pl_config where id = 1),
    'items', (select jsonb_object_agg(id, price) from pl_items where active),
    'own', coalesce((select jsonb_object_agg(item, c) from (select item, jsonb_agg(color order by at, color) c from (
        select item, color, at from pl_own where user_id = u
        union all select i.id, k, 'infinity' from pl_items i cross join generate_series(0, 13) k where i.anycolor
          and exists (select 1 from pl_own o where o.user_id = u and o.item = i.id) and not exists (select 1 from pl_own o where o.user_id = u and o.item = i.id and o.color = k)) a group by item) o), '{}'),
    'any', coalesce((select jsonb_agg(id) from pl_items where active and anycolor), '[]'),
    'bgs', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'price', price) order by sort) from md_items where active), '[]'),
    'bgown', coalesce((select jsonb_agg(item order by at) from md_owned where user_id = u), '[]'),
    'bg', (select equip from md_users where user_id = u),
    'lit', coalesce((select jsonb_object_agg(con, n) from pl_lit where user_id = u), '{}'),
    'sky', coalesce((select jsonb_agg(l.con order by l.at desc) from pl_lit l join pl_cons c on c.id = l.con where l.user_id = u and l.n >= c.stars), '[]'),
    'show', pl_sky_ids(u),
    'rules', (select jsonb_agg(jsonb_build_object('name', name, 'rule', rule) order by sort) from pl_star_apps where is_on),
    'recent', coalesce((select jsonb_agg(jsonb_build_object('name', pl_star_name(app, note, key), 'n', n, 'day', day) order by day desc, at desc, key)
      from (select * from pl_stars where user_id = u and n <> 0 order by day desc, at desc, key limit 12) s), '[]'));
end $$;

-- 사기: p_list = [{"i":"girl.top.cardigan","c":6}, ...] 또는 배경 {"i":"bg.snow"}. p_sum 은 화면에 보여 준 값 (다르면 사지 않아요)
create or replace function public.pl_buy(p_list jsonb, p_sum int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid(); x jsonb; it text; c int; p int; tot int := 0; bal int;
begin
  if u is null or not public.pl_allowed() then raise exception 'PL_CLOSED'; end if;
  if not (select shop_open from pl_config where id = 1) then raise exception 'PL_SHOP_CLOSED'; end if;
  if jsonb_typeof(p_list) is distinct from 'array' or jsonb_array_length(p_list) not between 1 and 20 then raise exception 'PL_BAD'; end if;
  perform pl_settle(u);  -- 이 안에서 잠가서, 두 번 눌러도 한 번씩 차례로 사요
  bal := pl_balance(u);
  for x in select value from jsonb_array_elements(p_list) loop
    it := x ->> 'i'; c := case when x ->> 'c' ~ '^\d{1,2}$' then (x ->> 'c')::int else 0 end;
    if it like 'bg.%' then
      select price into p from md_items where id = substr(it, 4) and active;
      if p is null then raise exception 'PL_BAD'; end if;
      if exists (select 1 from md_owned where user_id = u and item = substr(it, 4)) then raise exception 'PL_OWNED'; end if;
      insert into md_owned (user_id, item, price) values (u, substr(it, 4), p);
    else
      select price into p from pl_items where id = it and active;
      if p is null or p = 0 or c > 13 then raise exception 'PL_BAD'; end if;
      if it like 'hair.%' or it like 'pet.%' then c := 0; end if;
      if exists (select 1 from pl_own where user_id = u and item = it and (color = c or (select anycolor from pl_items where id = it))) then raise exception 'PL_OWNED'; end if;
      if exists (select 1 from pl_own where user_id = u and item = it) then p := 1; end if;  -- 색만 더하기
      insert into pl_own (user_id, item, color, price) values (u, it, c, p);
    end if;
    tot := tot + p;
  end loop;
  if tot is distinct from p_sum then raise exception 'PL_PRICE'; end if;
  if tot > bal then raise exception 'PL_STARS'; end if;
  return pl_home();
end $$;

-- 별자리의 다음 별 켜기. p_n = 켜고 난 뒤의 별 수. 이미 켠 별이면(두 번 눌림·다시 보냄) 별을 쓰지 않고 그대로 돌려줘요
create or replace function public.pl_light(p_con text, p_n int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid(); c pl_cons; k int; p int; adm boolean := public.is_admin();
begin
  if u is null or not public.pl_allowed() then raise exception 'PL_CLOSED'; end if;
  if not adm and not (select shop_open from pl_config where id = 1) then raise exception 'PL_SHOP_CLOSED'; end if;
  select * into c from pl_cons where id = p_con;
  if c.id is null or p_n is null or p_n not between 1 and c.stars then raise exception 'PL_BAD'; end if;
  perform pl_settle(u);  -- 여기서 잠가요
  k := coalesce((select n from pl_lit where user_id = u and con = p_con), 0);
  if p_n <= k then return pl_home(); end if;
  if p_n <> k + 1 then raise exception 'PL_BAD'; end if;
  p := case when adm then 0 else c.price end;
  if p > pl_balance(u) then raise exception 'PL_STARS'; end if;
  insert into pl_lit (user_id, con, n, price) values (u, p_con, 1, p)
    on conflict (user_id, con) do update set n = pl_lit.n + 1, price = pl_lit.price + excluded.price, at = now();
  return pl_home();
end $$;

-- 하늘에 띄울 별자리 고르기: p_list = 띄울 별자리 전부 (완성한 것만, 6개까지, 빈 목록이면 모두 내려요). 별은 안 들어요
create or replace function public.pl_sky(p_list text[]) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null or not public.pl_allowed() then raise exception 'PL_CLOSED'; end if;
  if p_list is null or cardinality(p_list) > 6 or exists (select 1 from unnest(p_list) x where not exists
    (select 1 from pl_lit l join pl_cons c on c.id = l.con where l.user_id = u and l.con = x and l.n >= c.stars)) then raise exception 'PL_BAD'; end if;
  update pl_lit l set up = (l.con = any(p_list)) from pl_cons c where c.id = l.con and l.user_id = u and l.n >= c.stars and l.up <> (l.con = any(p_list));
  return pl_sky_ids(u);
end $$;

-- 내 행성 배경 고르기 (MY Daily 와 같은 배경이에요). null = 처음 배경
create or replace function public.pl_bg(p_id text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.pl_allowed() then raise exception 'PL_CLOSED'; end if;
  if p_id is not null and not exists (select 1 from md_owned where user_id = auth.uid() and item = p_id) and not (public.is_admin() and exists (select 1 from md_items where id = p_id)) then
    raise exception 'PL_NOT_OWNED'; end if;
  insert into md_users (user_id, email, equip) values (auth.uid(), lower(auth.jwt() ->> 'email'), p_id)
    on conflict (user_id) do update set equip = excluded.equip, updated_at = now();
end $$;

-- ======================================================================
-- 4) 교사 화면 함수 (관리자만)
-- ======================================================================
create or replace function public.pl_star_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform pl_admin();
  return jsonb_build_object('open', (select shop_open from pl_config where id = 1),
    'apps', (select jsonb_agg(jsonb_build_object('app', app, 'name', name, 'rule', rule, 'on', is_on) order by sort) from pl_star_apps),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('email', lower(r.email), 'g', r.grade, 'c', r.class_no, 'no', r.student_no, 'name', r.name, 'nick', public.nick_of(r.email),
        'joined', u.id is not null, 'total', coalesce(s.n, 0), 'week', coalesce(s.w, 0), 'left', case when u.id is null then 0 else pl_balance(u.id) end,
        'items', (select count(*) from pl_own o where o.user_id = u.id)) order by r.grade, r.class_no, r.student_no)
      from roster r left join auth.users u on lower(u.email) = lower(r.email)
      left join lateral (select sum(n) as n, sum(n) filter (where day > md_today() - 7) as w from pl_stars where user_id = u.id) s on true
      where r.grade is not null and not public.is_admin_email(r.email)), '[]'));
end $$;

-- 학생들의 별을 새로 세요. 시간이 걸려서 한 번에 40명까지 나눠 불러요
create or replace function public.pl_star_count(p_emails text[]) returns int
language plpgsql volatile security definer set search_path = public as $$
declare r record; k int := 0;
begin
  perform pl_admin();
  for r in select id from auth.users where lower(email) = any (select lower(e) from unnest(p_emails[1:40]) e) order by id loop perform pl_settle(r.id); k := k + 1; end loop;
  return k;
end $$;

create or replace function public.pl_star_one(p_email text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid;
begin
  perform pl_admin();
  select id into u from auth.users where lower(email) = lower(p_email);
  if u is null then return null; end if;
  perform pl_settle(u);
  return jsonb_build_object('left', pl_balance(u), 'total', (select coalesce(sum(n), 0) from pl_stars where user_id = u),
    'stars', coalesce((select jsonb_agg(jsonb_build_object('key', case when app = 'teacher' then key end, 'name', pl_star_name(app, note, key), 'n', n, 'day', day) order by day desc, at desc, key)
      from (select * from pl_stars where user_id = u and n <> 0 order by day desc, at desc, key limit 60) s), '[]'),
    'own', coalesce((select jsonb_agg(jsonb_build_object('i', item, 'c', color, 'p', price, 'day', (at at time zone 'Asia/Seoul')::date) order by at desc) from pl_own where user_id = u), '[]'),
    'sky', coalesce((select jsonb_agg(jsonb_build_object('i', 'sky.' || l.con, 'n', l.n, 'p', l.price, 'day', (l.at at time zone 'Asia/Seoul')::date) order by l.at desc) from pl_lit l where l.user_id = u), '[]'),
    'bgs', coalesce((select jsonb_agg(jsonb_build_object('i', 'bg.' || o.item, 'name', m.name, 'p', o.price, 'day', (o.at at time zone 'Asia/Seoul')::date) order by o.at desc)
      from md_owned o join md_items m on m.id = o.item where o.user_id = u), '[]'));
end $$;

-- 선생님 별 주기 (학생마다 1~20개). 한 번도 로그인하지 않은 학생에게는 줄 수 없어서 이메일을 돌려줘요
create or replace function public.pl_star_give(p_emails text[], p_n int, p_note text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare k text := 'T:' || gen_random_uuid(); ok int;
begin
  perform pl_admin();
  if p_n is null or p_n not between 1 and 20 or coalesce(cardinality(p_emails), 0) not between 1 and 400 then raise exception 'PL_BAD'; end if;
  insert into pl_stars (user_id, key, app, n, day, note, by_email)
    select u.id, k, 'teacher', p_n, md_today(), left(trim(coalesce(p_note, '')), 40), lower(auth.jwt() ->> 'email')
      from auth.users u where lower(u.email) = any (select lower(e) from unnest(p_emails) e);
  get diagnostics ok = row_count;
  return jsonb_build_object('given', ok, 'missing', coalesce((select jsonb_agg(e) from unnest(p_emails) e where not exists (select 1 from auth.users u where lower(u.email) = lower(e))), '[]'));
end $$;

-- 잘못 준 선생님 별 취소
create or replace function public.pl_star_cancel(p_email text, p_key text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform pl_admin();
  delete from pl_stars where app = 'teacher' and key = p_key and user_id = (select id from auth.users where lower(email) = lower(p_email));
end $$;

-- 산 것 되돌리기: 옷장에서 빼고 쓴 별을 돌려줘요. 입고 있으면 벗겨요. 선물(0개)은 되돌리지 않아요.
-- 색을 여러 개 산 옷은 처음 산 색(값이 큰 줄)보다 더한 색(1개)을 먼저 되돌려야 해요
create or replace function public.pl_refund(p_email text, p_item text, p_color int) returns void
language plpgsql volatile security definer set search_path = public as $$
declare u uuid; p int;
begin
  perform pl_admin();
  select id into u from auth.users where lower(email) = lower(p_email);
  perform pg_advisory_xact_lock(hashtextextended('pl_stars' || u::text, 0));
  if p_item like 'bg.%' then
    delete from md_owned where user_id = u and item = substr(p_item, 4);
    update md_users set equip = null where user_id = u and equip = substr(p_item, 4);
    return;
  end if;
  -- 별자리는 켠 별을 모두 끄고 쓴 별을 돌려줘요
  if p_item like 'sky.%' then delete from pl_lit where user_id = u and con = substr(p_item, 5) and price > 0; return; end if;
  select price into p from pl_own where user_id = u and item = p_item and color = p_color;
  if p is null or p = 0 then raise exception 'PL_BAD'; end if;
  if p > 1 and exists (select 1 from pl_own where user_id = u and item = p_item and color <> p_color) then raise exception 'PL_COLOR_FIRST'; end if;
  delete from pl_own where user_id = u and item = p_item and color = p_color;
  update pl_avatars a set wear = a.wear - w.slot from pl_worn((select chr from pl_avatars where user_id = u), (select wear from pl_avatars where user_id = u)) w
    where a.user_id = u and w.item = p_item and case when (select anycolor from pl_items where id = p_item)
      then not exists (select 1 from pl_own where user_id = u and item = p_item) else w.color = p_color end;
end $$;

create or replace function public.pl_star_app_set(p_app text, p_on boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
begin perform pl_admin(); update pl_star_apps set is_on = p_on where app = p_app; end $$;

-- 상점 열기·닫기. 열 때마다 지금 입고 있는 옷을 선물로 옷장에 넣어요. 돌려주는 값 = 선물을 받은 학생 수
create or replace function public.pl_shop_set(p_open boolean) returns int
language plpgsql volatile security definer set search_path = public as $$
declare k int := 0;
begin
  perform pl_admin();
  if p_open and not (select shop_open from pl_config where id = 1) then
    lock table pl_avatars in share row exclusive mode;
    with g as (insert into pl_own (user_id, item, color, price)
      select distinct a.user_id, w.item, w.color, 0 from pl_avatars a cross join lateral pl_worn(a.chr, a.wear) w
       where w.item is not null and a.chr ~ '^[gb][0-9]$' on conflict do nothing returning user_id)
    select count(distinct user_id) into k from g;
  end if;
  update pl_config set shop_open = p_open, updated_at = now() where id = 1;
  return k;
end $$;

do $$ declare f text; begin
  foreach f in array array['pl_home()','pl_buy(jsonb,int)','pl_bg(text)','pl_light(text,int)','pl_sky(text[])','pl_star_list()','pl_star_count(text[])','pl_star_one(text)','pl_star_give(text[],int,text)',
    'pl_star_cancel(text,text)','pl_refund(text,text,int)','pl_star_app_set(text,boolean)','pl_shop_set(boolean)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;

select (select count(*) from public.pl_items) as items, (select count(*) from public.pl_star_apps where is_on) as apps_on, (select shop_open from public.pl_config where id = 1) as shop_open;
