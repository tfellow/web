// 10개 시대별 고유 색·메타 정보와 직접 그린 전통 SVG 무늬 + 합격 도장 SVG

export const ERAS = [
  {
    id: 'prehistory',
    name: '선사 시대',
    short: '선사',
    aliases: ['선사', '선사 시대', '선사 시대(신석기)', '선사 시대(청동기)·고조선', '선사 시대(초기 철기)'],
    period: '약 70만 년 전 ~ 청동·철기',
    motifName: '빗살무늬',
    color: '#9A582C',
    darkColor: '#DF9B6C',
    soft: '#F7EAE0',
    darkSoft: '#2E2118',
    units: ['u01'],
  },
  {
    id: 'gojoseon',
    name: '고조선과 여러 나라',
    short: '고조선·여러 나라',
    aliases: ['고조선', '고조선·여러 나라', '고조선과 여러 나라'],
    period: '기원전 2333 ~ 철기 연맹',
    motifName: '비파형 동검문',
    color: '#4F6A3E',
    darkColor: '#98BE7E',
    soft: '#EBF2E6',
    darkSoft: '#1E2A1B',
    units: ['u02'],
  },
  {
    id: 'three',
    name: '삼국·가야',
    short: '삼국·가야',
    aliases: ['삼국·가야', '삼국 시대', '삼국(고구려)', '삼국(백제)', '삼국(신라)', '삼국(가야)'],
    period: '기원전 1세기 ~ 7세기 중엽',
    motifName: '고분 벽화 구름무늬',
    color: '#A84434',
    darkColor: '#EC8A79',
    soft: '#F9E8E5',
    darkSoft: '#301C19',
    units: ['u03', 'u04', 'u05'],
  },
  {
    id: 'northsouth',
    name: '통일 신라·발해',
    short: '통일 신라·발해',
    aliases: ['통일 신라·발해', '통일 신라', '발해'],
    period: '676 ~ 935 (남북국 시대)',
    motifName: '연꽃 수막새',
    color: '#926B1C',
    darkColor: '#E3BC65',
    soft: '#F8F0DC',
    darkSoft: '#2D2516',
    units: ['u06', 'u07'],
  },
  {
    id: 'goryeo',
    name: '고려',
    short: '고려',
    aliases: ['고려'],
    period: '918 ~ 1392',
    motifName: '상감 운학문',
    color: '#1B665B',
    darkColor: '#56CAB8',
    soft: '#E3F2EF',
    darkSoft: '#152B27',
    units: ['u08', 'u09', 'u10', 'u11'],
  },
  {
    id: 'joseon_early',
    name: '조선 전기',
    short: '조선 전기',
    aliases: ['조선 전기', '조선'],
    period: '1392 ~ 1637',
    motifName: '훈민정음 천지인문',
    color: '#2A4D7C',
    darkColor: '#7FA9E0',
    soft: '#E6EEF8',
    darkSoft: '#192434',
    units: ['u12', 'u13', 'u14'],
  },
  {
    id: 'joseon_late',
    name: '조선 후기',
    short: '조선 후기',
    aliases: ['조선 후기'],
    period: '17세기 ~ 1863',
    motifName: '진경산수 능선문',
    color: '#375E52',
    darkColor: '#7EC0AB',
    soft: '#E6F0EC',
    darkSoft: '#1A2A25',
    units: ['u15', 'u16', 'u17'],
  },
  {
    id: 'opening',
    name: '개항기',
    short: '개항기',
    aliases: ['개항기', '개항기·대한 제국'],
    period: '1863 ~ 1910',
    motifName: '근대 벽돌 아치문',
    color: '#863E38',
    darkColor: '#E08A82',
    soft: '#F5E7E6',
    darkSoft: '#2E1B1A',
    units: ['u18', 'u19', 'u20'],
  },
  {
    id: 'colonial',
    name: '일제 강점기',
    short: '일제 강점기',
    aliases: ['일제 강점기', '일제 강점기·현대'],
    period: '1910 ~ 1945',
    motifName: '무궁화 윤곽문',
    color: '#2B3E66',
    darkColor: '#8CA3D9',
    soft: '#E7ECF6',
    darkSoft: '#1A2233',
    units: ['u21', 'u22', 'u23'],
  },
  {
    id: 'modern',
    name: '현대',
    short: '현대',
    aliases: ['현대'],
    period: '1945 ~ 오늘',
    motifName: '현대 빛살 파동문',
    color: '#1E667A',
    darkColor: '#67C3DC',
    soft: '#E3F1F5',
    darkSoft: '#162930',
    units: ['u24'],
  },
];

export function resolveEra(labelOrUnit) {
  if (!labelOrUnit) return ERAS[4]; // default celadon
  const s = String(labelOrUnit).trim();
  const byId = ERAS.find(e => e.id === s || e.units.includes(s));
  if (byId) return byId;
  const exact = ERAS.find(e => e.name === s || e.short === s || e.aliases.includes(s));
  if (exact) return exact;
  if (s.includes('선사') || s.includes('신석기') || s.includes('청동기') || s.includes('철기')) return ERAS[0];
  if (s.includes('고조선') || s.includes('여러 나라')) return ERAS[1];
  if (s.includes('삼국') || s.includes('고구려') || s.includes('백제') || s.includes('가야')) return ERAS[2];
  if (s.includes('통일 신라') || s.includes('발해')) return ERAS[3];
  if (s.includes('고려')) return ERAS[4];
  if (s.includes('조선 후기')) return ERAS[6];
  if (s.includes('조선')) return ERAS[5];
  if (s.includes('개항') || s.includes('대한 제국')) return ERAS[7];
  if (s.includes('일제')) return ERAS[8];
  if (s.includes('현대')) return ERAS[9];
  return ERAS[4];
}

// 시대별 작은 상징 인장 SVG (아이콘/배지용)
export function eraEmblemSvg(eraOrId, size = 28) {
  const era = typeof eraOrId === 'string' ? resolveEra(eraOrId) : eraOrId;
  const shapes = {
    // 1. 빗살무늬 토기
    prehistory: `
      <path d="M9 7h14l-1.5 11.5c-.4 3.4-2.8 5.8-5.5 5.8s-5.1-2.4-5.5-5.8L9 7z" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="M10.5 11.5l3.5 2.5m7.5-2.5l-3.5 2.5m-7 2l3.5 2.5m6.5-2.5l-3.5 2.5M12 7v3m4-3v3m4-3v3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`,
    // 2. 비파형 동검
    gojoseon: `
      <path d="M16 4l2.2 6.5c1.8 1.5 2.1 3.6.3 5.2l-.7 5.3h-3.6l-.7-5.3c-1.8-1.6-1.5-3.7.3-5.2L16 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M16 7v14M13 23h6M16 21v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    // 3. 고분 벽화 구름무늬(운문)
    three: `
      <path d="M6 19c1.5-4.5 5-6 8.5-4.5 1.8.8 3.2 2.5 5.2 2 2.2-.5 3.3-2.8 2.1-4.8-1.1-1.9-4.1-1.8-5.2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M9 22c3.5-2.5 7.5-1.8 11-1.8 2.5 0 4.5-1.5 5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="10.5" cy="10.5" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    // 4. 연꽃 수막새(연화문)
    northsouth: `
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="16" cy="16" r="2.6" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <path d="M16 6.5c1.8 2.3 1.8 4.6 0 6.5-1.8-1.9-1.8-4.2 0-6.5zm0 12.5c1.8 1.9 1.8 4.2 0 6.5-1.8-2.3-1.8-4.6 0-6.5zM6.5 16c2.3-1.8 4.6-1.8 6.5 0-1.9 1.8-4.2 1.8-6.5 0zm12.5 0c1.9-1.8 4.2-1.8 6.5 0-2.3 1.8-4.6 1.8-6.5 0z" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
    // 5. 고려 상감 운학문
    goryeo: `
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.2 2"/>
      <path d="M9.5 17.5c2.2-3 5.5-4.5 9.5-3.5-1.6 1.5-2.5 3-3 5-1.8-1.3-4.1-1.7-6.5-1.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M15 14c1.5-2.8 3.8-4.2 6.8-4.5M8.5 12c1.4-.9 3.1-.7 4.2.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`,
    // 6. 훈민정음 원·방·각 천지인
    joseon_early: `
      <rect x="6.5" y="6.5" width="19" height="19" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="16" cy="11.5" r="2.1" fill="currentColor"/>
      <path d="M10.5 16.5h11M16 19.2v4.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    // 7. 진경산수 능선
    joseon_late: `
      <path d="M5 23l5.5-9.5 4.2 5.2 4.8-8.2L27 23H5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="10.5" cy="9" r="2" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <path d="M7 25.5h18" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`,
    // 8. 근대 벽돌 아치와 선로
    opening: `
      <path d="M7 24V14a9 9 0 0 1 18 0v10" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="M11 24v-9a5 5 0 0 1 10 0v9M5 24h22M13.5 24l1.5-6h2l1.5 6" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
    // 9. 무궁화 5엽 윤곽문
    colonial: `
      <path d="M16 7c2.4 0 3.6 2.8 1.9 4.7 2.5-.5 4.6 1.7 3.4 4.1 1.6 1.9-.1 4.8-2.6 4.1.2 2.5-2.6 4.1-4.7 2.4-2.1 1.7-4.9.1-4.7-2.4-2.5.7-4.2-2.2-2.6-4.1-1.2-2.4.9-4.6 3.4-4.1C12.4 9.8 13.6 7 16 7z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>
      <circle cx="16" cy="16" r="2.2" fill="currentColor"/>`,
    // 10. 현대 파동과 빛살
    modern: `
      <path d="M6 19c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M6 23c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>
      <path d="M16 6v5m-5.5-2.5L13 11m8.5-2.5L19 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  };
  return `<svg class="era-emblem" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">${shapes[era.id] || shapes.goryeo}</svg>`;
}

// 단원 배너 배경에 은은히 깔리는 시대별 전통 무늬 스트립 SVG
export function eraPatternBgSvg(eraOrId) {
  const era = typeof eraOrId === 'string' ? resolveEra(eraOrId) : eraOrId;
  const patterns = {
    prehistory: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <path d="M0 10l12 14M12 10l12 14M24 10l12 14M36 10l12 14M48 10l12 14M60 10l12 14"/>
      <path d="M0 38l12-14M12 38l12-14M24 38l12-14M36 38l12-14M48 38l12-14M60 38l12-14"/>
    </g>`,
    gojoseon: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <path d="M20 8l8 16-8 16-8-16zM56 8l8 16-8 16-8-16z"/>
      <path d="M0 24h80" stroke-dasharray="3 4"/>
    </g>`,
    three: `<g stroke="currentColor" stroke-width="1.3" fill="none" opacity=".22">
      <path d="M4 34c8-16 20-16 28-6s18 6 24-4c5-8 16-10 22 0"/>
      <circle cx="24" cy="14" r="4"/><circle cx="62" cy="16" r="3"/>
    </g>`,
    northsouth: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <circle cx="22" cy="24" r="14"/><circle cx="22" cy="24" r="5"/>
      <circle cx="60" cy="24" r="14"/><circle cx="60" cy="24" r="5"/>
    </g>`,
    goryeo: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".24">
      <circle cx="24" cy="24" r="15" stroke-dasharray="3 3"/>
      <path d="M16 26c4-5 10-7 16-5-3 3-5 5-6 8-3-2-6-3-10-3z"/>
      <path d="M48 18c6-4 14-4 20 0M52 30c6-4 14-4 20 0"/>
    </g>`,
    joseon_early: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <rect x="8" y="8" width="24" height="32" rx="1"/>
      <rect x="44" y="8" width="24" height="32" rx="1"/>
      <circle cx="20" cy="18" r="3"/><path d="M14 26h12M20 30v6"/>
      <circle cx="56" cy="18" r="3"/><path d="M50 26h12"/>
    </g>`,
    joseon_late: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <path d="M0 40l16-22 12 12 18-24 16 20 18-16v30H0z"/>
    </g>`,
    opening: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <path d="M6 42V22a14 14 0 0 1 28 0v20M44 42V22a14 14 0 0 1 28 0v20"/>
      <path d="M0 42h80"/>
    </g>`,
    colonial: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <circle cx="22" cy="24" r="10"/><circle cx="22" cy="14" r="5"/><circle cx="31" cy="21" r="5"/><circle cx="27" cy="32" r="5"/><circle cx="17" cy="32" r="5"/><circle cx="13" cy="21" r="5"/>
      <circle cx="62" cy="24" r="7"/>
    </g>`,
    modern: `<g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".22">
      <path d="M0 24q10-10 20 0t20 0 20 0 20 0"/>
      <path d="M0 34q10-10 20 0t20 0 20 0 20 0"/>
      <path d="M40 4v10M30 8l5 6M50 8l-5 6"/>
    </g>`,
  };
  return `<svg class="era-pattern-svg" viewBox="0 0 80 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${patterns[era.id] || patterns.goryeo}</svg>`;
}

// 합격 / 결과 도장 SVG (한국 전통 낙관 도장 느낌)
export function stampSvg({ passed, gradeLabel, score }) {
  const mainText = passed ? gradeLabel : '재도전';
  const subText = passed ? '합격 인증' : '함께 복습';
  return `
    <div class="seal-stamp ${passed ? 'is-pass' : 'is-retry'}" role="img" aria-label="${passed ? `${gradeLabel} 합격 ${score}점` : `${score}점, 조금만 더 공부하면 합격해요`}">
      <svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">
        <rect x="7" y="7" width="106" height="106" rx="14" fill="none" stroke="currentColor" stroke-width="4.5"/>
        <rect x="14" y="14" width="92" height="92" rx="9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 2.5"/>
        <text x="60" y="42" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="2" fill="currentColor">${subText}</text>
        <line x1="26" y1="50" x2="94" y2="50" stroke="currentColor" stroke-width="1.2" opacity=".6"/>
        <text x="60" y="79" text-anchor="middle" font-size="28" font-weight="800" fill="currentColor" class="seal-serif">${mainText}</text>
        <text x="60" y="99" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" opacity=".85">${score}점</text>
      </svg>
    </div>`;
}
