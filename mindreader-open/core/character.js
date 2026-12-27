/**
 * MY Mind Reader — Original SVG Character "루미 (Lumi)" & Custom SVG Icon Set
 * 5 expressive moods: thinking | confident | confused | correct | wrong
 * Uses CSS variables from style.css (no hardcoded off-theme purple gradients).
 */

export const MOOD_META = {
  thinking: { label: '생각 중이에요', speech: 'Hmm... let me think carefully.' },
  confident: { label: '감이 잡혔어요!', speech: 'Aha! I have a strong idea!' },
  confused: { label: '조금 헷갈려요', speech: 'Wait... let me check one more clue.' },
  correct: { label: '맞혔어요!', speech: 'Yes! I read your mind!' },
  wrong: { label: '앗, 놓쳤어요', speech: 'Oh! You beat me! What was it?' },
};

export function renderCharacterSvg(mood = 'thinking', { size = 184, label = '' } = {}) {
  const m = MOOD_META[mood] ? mood : 'thinking';
  const aria = label || `별빛 부엉이 루미 — ${MOOD_META[m].label}`;

  let eyes = '';
  let beak = '';
  let wings = '';
  let props = '';
  let headTilt = '';
  let glassesTilt = '';

  if (m === 'thinking') {
    headTilt = 'transform="rotate(-3 100 104)"';
    eyes = `
      <circle cx="80" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="120" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="84" cy="92" r="6.5" fill="var(--ink)"/>
      <circle cx="124" cy="92" r="6.5" fill="var(--ink)"/>
      <circle cx="86" cy="90" r="2.2" fill="var(--card)"/>
      <circle cx="126" cy="90" r="2.2" fill="var(--card)"/>
      <path d="M66 86 Q80 82 94 87" fill="none" stroke="var(--stage-feather)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M106 87 Q120 82 134 86" fill="none" stroke="var(--stage-feather)" stroke-width="3.2" stroke-linecap="round"/>
    `;
    beak = `<path d="M94 108 L100 117 L106 108 Z" fill="var(--gold-2)" stroke="var(--gold)" stroke-width="1.5"/>`;
    wings = `
      <path d="M52 130 Q36 148 48 168 Q62 162 66 146 Z" fill="var(--stage-wing)"/>
      <path d="M148 128 Q166 116 146 108 Q134 120 132 140 Z" fill="var(--stage-wing)"/>
    `;
    props = `
      <g class="lumi-float">
        <path d="M150 108 L170 72" stroke="var(--gold-2)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M161 88 Q174 78 175 64 Q163 70 156 84 Z" fill="var(--gold-2)" opacity="0.92"/>
        <circle cx="152" cy="52" r="3" fill="var(--gold-2)"/>
        <circle cx="164" cy="40" r="4.5" fill="var(--gold-2)" opacity="0.8"/>
        <circle cx="42" cy="60" r="2.5" fill="var(--gold-2)" opacity="0.7"/>
      </g>
    `;
  } else if (m === 'confident') {
    headTilt = 'transform="rotate(2 100 104)"';
    eyes = `
      <circle cx="80" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="120" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="80" cy="96" r="7" fill="var(--ink)"/>
      <circle cx="120" cy="96" r="7" fill="var(--ink)"/>
      <path d="M77 92 L80 87 L83 92 L80 95 Z" fill="var(--gold-2)"/>
      <path d="M117 92 L120 87 L123 92 L120 95 Z" fill="var(--gold-2)"/>
      <path d="M66 84 Q80 78 93 84" fill="none" stroke="var(--gold-2)" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M107 84 Q120 78 134 84" fill="none" stroke="var(--gold-2)" stroke-width="2.6" stroke-linecap="round"/>
    `;
    beak = `
      <path d="M93 108 L100 118 L107 108 Q100 105 93 108 Z" fill="var(--gold-2)" stroke="var(--gold)" stroke-width="1.5"/>
    `;
    wings = `
      <path d="M52 130 Q36 146 50 166 Q63 158 66 144 Z" fill="var(--stage-wing)"/>
      <path d="M148 126 Q174 108 166 88 Q148 96 136 126 Z" fill="var(--stage-wing)"/>
    `;
    props = `
      <g class="lumi-pulse">
        <circle cx="100" cy="100" r="78" fill="none" stroke="var(--gold-2)" stroke-width="1.6" stroke-dasharray="6 8" opacity="0.55"/>
        <path d="M164 84 L168 62" stroke="var(--gold-2)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M168 50 L171 58 L179 61 L171 64 L168 72 L165 64 L157 61 L165 58 Z" fill="var(--gold-2)"/>
        <path d="M36 66 L38 72 L44 74 L38 76 L36 82 L34 76 L28 74 L34 72 Z" fill="var(--gold-2)" opacity="0.85"/>
      </g>
    `;
  } else if (m === 'confused') {
    headTilt = 'transform="rotate(-8 100 104)"';
    glassesTilt = 'transform="rotate(5 100 96)"';
    eyes = `
      <circle cx="80" cy="96" r="15" fill="var(--paper)"/>
      <circle cx="120" cy="96" r="12" fill="var(--paper)"/>
      <circle cx="81" cy="97" r="7.5" fill="var(--ink)"/>
      <circle cx="119" cy="95" r="4.5" fill="var(--ink)"/>
      <circle cx="78" cy="94" r="2.2" fill="var(--card)"/>
      <circle cx="121" cy="93" r="1.6" fill="var(--card)"/>
      <path d="M67 80 Q80 75 92 84" fill="none" stroke="var(--stage-feather)" stroke-width="3" stroke-linecap="round"/>
      <path d="M108 87 Q120 82 133 78" fill="none" stroke="var(--stage-feather)" stroke-width="3" stroke-linecap="round"/>
    `;
    beak = `<path d="M94 111 Q100 107 106 111 L100 118 Z" fill="var(--gold-2)" stroke="var(--gold)" stroke-width="1.5"/>`;
    wings = `
      <path d="M52 134 Q26 128 32 148 Q46 154 64 148 Z" fill="var(--stage-wing)"/>
      <path d="M148 134 Q174 128 168 148 Q154 154 136 148 Z" fill="var(--stage-wing)"/>
    `;
    props = `
      <g class="lumi-float">
        <path d="M154 56 C154 46, 170 46, 170 56 C170 63, 161 63, 161 69" fill="none" stroke="var(--gold-2)" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="161" cy="76" r="2.2" fill="var(--gold-2)"/>
        <path d="M32 62 C38 54, 46 66, 52 58" fill="none" stroke="var(--gold-2)" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      </g>
    `;
  } else if (m === 'correct') {
    eyes = `
      <circle cx="80" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="120" cy="96" r="14" fill="var(--paper)"/>
      <path d="M71 97 Q80 87 89 97" fill="none" stroke="var(--ink)" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M111 97 Q120 87 129 97" fill="none" stroke="var(--ink)" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="67" cy="107" r="5" fill="var(--gold-2)" opacity="0.45"/>
      <circle cx="133" cy="107" r="5" fill="var(--gold-2)" opacity="0.45"/>
    `;
    beak = `
      <path d="M92 106 L100 120 L108 106 Z" fill="var(--gold-2)" stroke="var(--gold)" stroke-width="1.5"/>
      <path d="M95 109 L100 116 L105 109 Z" fill="var(--warn)" opacity="0.65"/>
    `;
    wings = `
      <path d="M54 128 Q26 98 40 82 Q58 94 66 126 Z" fill="var(--stage-wing)"/>
      <path d="M146 128 Q174 98 160 82 Q142 94 134 126 Z" fill="var(--stage-wing)"/>
    `;
    props = `
      <g class="lumi-celebrate">
        <path d="M36 44 L39 52 L47 55 L39 58 L36 66 L33 58 L25 55 L33 52 Z" fill="var(--gold-2)"/>
        <path d="M164 42 L167 50 L175 53 L167 56 L164 64 L161 56 L153 53 L161 50 Z" fill="var(--gold-2)"/>
        <path d="M100 18 L102 25 L109 27 L102 29 L100 36 L98 29 L91 27 L98 25 Z" fill="var(--ok-soft)"/>
        <circle cx="58" cy="36" r="3" fill="var(--gold-2)"/>
        <circle cx="144" cy="34" r="3" fill="var(--ok-soft)"/>
      </g>
    `;
  } else {
    // wrong
    headTilt = 'transform="rotate(5 100 104)"';
    glassesTilt = 'transform="rotate(-7 100 96)"';
    eyes = `
      <circle cx="80" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="120" cy="96" r="14" fill="var(--paper)"/>
      <circle cx="80" cy="98" r="5" fill="var(--ink)"/>
      <circle cx="120" cy="98" r="5" fill="var(--ink)"/>
      <path d="M68 85 L90 89" stroke="var(--stage-feather)" stroke-width="3" stroke-linecap="round"/>
      <path d="M132 85 L110 89" stroke="var(--stage-feather)" stroke-width="3" stroke-linecap="round"/>
      <path d="M140 82 Q146 92 140 97 Q134 92 140 82 Z" fill="var(--navy-soft)" stroke="var(--navy-2)" stroke-width="1.2"/>
    `;
    beak = `<ellipse cx="100" cy="114" rx="5.5" ry="6.5" fill="var(--gold-2)" stroke="var(--gold)" stroke-width="1.5"/>`;
    wings = `
      <path d="M52 134 Q38 156 52 172 Q66 164 68 148 Z" fill="var(--stage-wing)"/>
      <path d="M148 134 Q162 156 148 172 Q134 164 132 148 Z" fill="var(--stage-wing)"/>
    `;
    props = `
      <g>
        <rect x="76" y="150" width="48" height="32" rx="5" fill="var(--paper)" stroke="var(--gold)" stroke-width="2"/>
        <line x1="100" y1="150" x2="100" y2="182" stroke="var(--line)" stroke-width="1.8"/>
        <line x1="82" y1="160" x2="95" y2="160" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>
        <line x1="82" y1="168" x2="95" y2="168" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>
        <line x1="105" y1="160" x2="118" y2="160" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>
        <line x1="105" y1="168" x2="114" y2="168" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;
  }

  return `
  <svg class="lumi-svg mood-${m}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${aria}">
    <!-- Observatory astrolabe halo -->
    <circle cx="100" cy="106" r="84" fill="var(--stage-glow)" opacity="0.22"/>
    <circle cx="100" cy="106" r="70" fill="none" stroke="var(--gold-2)" stroke-width="1.2" opacity="0.32"/>
    <circle cx="34" cy="116" r="2.2" fill="var(--gold-2)" opacity="0.5"/>
    <circle cx="166" cy="116" r="2.2" fill="var(--gold-2)" opacity="0.5"/>

    <!-- Owl body -->
    <ellipse cx="100" cy="144" rx="46" ry="38" fill="var(--stage-body)"/>
    <ellipse cx="100" cy="148" rx="30" ry="27" fill="var(--paper)" opacity="0.92"/>
    <!-- Belly feather chevrons -->
    <path d="M84 142 Q90 147 96 142 M104 142 Q110 147 116 142 M92 154 Q100 160 108 154" fill="none" stroke="var(--line)" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Brass collar bow -->
    <path d="M84 123 L100 130 L116 123 L112 134 L100 131 L88 134 Z" fill="var(--gold)"/>
    <circle cx="100" cy="129" r="3.6" fill="var(--gold-2)"/>

    <!-- Wings -->
    ${wings}

    <!-- Feet -->
    <path d="M82 179 L78 186 M86 180 L86 187 M90 179 L93 186" stroke="var(--gold-2)" stroke-width="3" stroke-linecap="round"/>
    <path d="M110 179 L107 186 M114 180 L114 187 M118 179 L122 186" stroke="var(--gold-2)" stroke-width="3" stroke-linecap="round"/>

    <!-- Head group -->
    <g ${headTilt}>
      <!-- Ear tufts -->
      <path d="M62 72 L50 52 L76 62 Z" fill="var(--stage-body)"/>
      <path d="M138 72 L150 52 L124 62 Z" fill="var(--stage-body)"/>
      <!-- Head shape -->
      <ellipse cx="100" cy="94" rx="44" ry="36" fill="var(--stage-body)"/>
      <!-- Facial disc -->
      <ellipse cx="81" cy="96" rx="20" ry="18" fill="var(--stage-face)"/>
      <ellipse cx="119" cy="96" rx="20" ry="18" fill="var(--stage-face)"/>
      <!-- Scholar beret -->
      <path d="M60 66 Q100 40 140 66 Q100 58 60 66 Z" fill="var(--navy-2)" stroke="var(--gold-2)" stroke-width="1.6"/>
      <circle cx="100" cy="48" r="4.5" fill="var(--gold-2)"/>
      <!-- Eyes & Beak -->
      ${eyes}
      ${beak}
      <!-- Round brass spectacles -->
      <g ${glassesTilt}>
        <circle cx="80" cy="96" r="16.5" fill="none" stroke="var(--gold-2)" stroke-width="2.6"/>
        <circle cx="120" cy="96" r="16.5" fill="none" stroke="var(--gold-2)" stroke-width="2.6"/>
        <path d="M96.5 96 Q100 93 103.5 96" fill="none" stroke="var(--gold-2)" stroke-width="2.6"/>
      </g>
    </g>

    <!-- Mood props -->
    ${props}
  </svg>`;
}

export function iconSvg(name, size = 18) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (name) {
    case 'speaker':
      return `<svg ${s}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;
    case 'soundOn':
      return `<svg ${s}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
    case 'soundOff':
      return `<svg ${s}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
    case 'undo':
      return `<svg ${s}><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>`;
    case 'star':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5z"/></svg>`;
    case 'starEmpty':
      return `<svg ${s}><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5z"/></svg>`;
    case 'print':
      return `<svg ${s}><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`;
    case 'share':
      return `<svg ${s}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>`;
    case 'check':
      return `<svg ${s}><polyline points="20 6 9 17 4 12"/></svg>`;
    case 'x':
      return `<svg ${s}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    case 'book':
      return `<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    case 'board':
      return `<svg ${s}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;
    case 'spark':
      return `<svg ${s}><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/></svg>`;
    case 'compass':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>`;
    case 'guide':
      return `<svg ${s}><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'search':
      return `<svg ${s}><circle cx="11" cy="11" r="7.5"/><line x1="20" y1="20" x2="16.4" y2="16.4"/></svg>`;
    case 'download':
      return `<svg ${s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    default:
      return `<svg ${s}><circle cx="12" cy="12" r="4"/></svg>`;
  }
}
