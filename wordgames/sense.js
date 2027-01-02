/* 뜻이 여러 개인 낱말(단어장의 more)에서 오늘의 뜻 하나를 골라요 (Claude, 2027-01-02)
 * 날마다 다음 뜻으로 바뀌고, 같은 날에는 모두 같은 뜻이 나와요. 그래서 '오늘의 퍼즐'이 학생마다 달라지지 않아요 (한국 날짜). */
export const dayNo = (t = Date.now()) => Math.floor((t + 9 * 36e5) / 864e5)
export const oneSense = (list, day = dayNo()) => list.map(({more, ...x}) => more ? {...x, ...[{}, ...more][(day + [...x.w].reduce((s, c) => s + c.charCodeAt(0), 0)) % (more.length + 1)]} : x)
