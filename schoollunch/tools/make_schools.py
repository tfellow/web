"""나이스 '학교기본정보' CSV → 전국판/schools.js

목록 새로 받기 (해마다 3월, 새 학교가 문을 열 때):
  open.neis.go.kr → 데이터셋 → 학교기본정보 → Sheet → 검색 → 파일변환저장 '전체'
실행: python -I -X utf8 make_schools.py <받은 CSV> <만든 날짜 2026-12-27> <schools.js를 저장할 곳>
"""
import csv, json, re, sys
src, made, out = sys.argv[1:4]
ORDER = ['B10','J10','E10','K10','M10','N10','G10','I10','P10','F10','Q10','R10','S10','D10','H10','C10','T10']
rows = list(csv.DictReader(open(src, encoding='utf-8-sig', newline='')))
assert len(rows) > 12000, '목록이 너무 짧아요: %d' % len(rows)
groups, seen, left = {o: [] for o in ORDER}, set(), []
def clean(t): return re.sub(r'\s+', ' ', re.sub(r'[|\n\r<>`\\]', ' ', t)).strip()
def kind(k, name):
    if '특수' in k: return 4
    m = re.search(r'초등|\(초\)', k) and 1 or re.search(r'중학|\(중\)', k) and 2 or re.search(r'고등|\(고\)', k) and 3
    return m or 5
for r in rows:
    o, code, name, k = r['시도교육청코드'], r['행정표준코드'].strip(), clean(r['학교명']), r['학교종류명']
    if o not in groups or not re.fullmatch(r'[A-Z0-9]\d{6}', code) or not k or '공동실습소' in k or '검정고시' in name or '유치원' in name or '개교예정' in name:
        left.append(name); continue
    if (o, code) in seen: left.append(name); continue
    seen.add((o, code))
    words = clean(r['도로명주소']).split()
    region = clean(r['시도명']).split('(')[0]
    if words and re.search(r'(시|도)$', words[0]) and (words[0] == region or words[0][:2] == region[:2]): words = words[1:]
    groups[o].append((name, code, kind(k, name), ' '.join(words)[:60]))
text = '\n'.join('#' + o + '\n' + '\n'.join('%s|%s|%d|%s' % (c, n, k, a) for n, c, k, a in sorted(g)) for o, g in groups.items())
open(out, 'w', encoding='utf-8', newline='\n').write(
    '// 나이스 교육정보 개방 포털 "학교기본정보"로 만든 목록이에요. 직접 고치지 말고 make_schools.py로 다시 만들어요.\n'
    'window.SL_SCHOOLS=' + json.dumps({'made': made, 'text': text}, ensure_ascii=False) + ';\n')
print('넣은 학교', len(seen), '뺀 곳', len(left), {o: len(g) for o, g in groups.items()})
print('뺀 이름 예', left[:12])
