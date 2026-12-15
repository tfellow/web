const levels=['씨앗','새싹','묘목','나무','숲'];
const icons={
  history:'<path d="M3 12a9 9 0 1 1 2.2 5.9M3 5v7h6M12 7v5l3 2"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.8 2.8 0 1 1 4.1 2.5Q12 12 12 14m0 3h.01"/>',
  time:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.5V12l4 2.3"/>',
  file:'<rect x="4.5" y="3.5" width="15" height="18" rx="2.5"/><rect x="9" y="2" width="6" height="4" rx="1.4" fill="#ecf9ef"/><path d="M9 11h6m-6 5h4"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  exit:'<path d="M14 4H5v16h9M10 12h11m-4-4 4 4-4 4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/>',
  bars:'<path d="M5 19v-5m7 5V9m7 10V4" stroke-width="3.6"/>',
  leaf:'<path d="M12 20v-6Q0 15 2 5q10-1 10 9Q11 3 22 3q2 10-10 11" fill="currentColor" stroke-width="1.2"/>'
};
function icon(key,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`}
function plant(index){
 const soil='<path d="M22 74Q24 66 32 66Q38 57 47 60Q56 51 66 61Q76 60 80 67Q90 65 91 74" fill="#bc7941"/><path d="M22 74Q28 67 40 69Q52 60 66 67Q83 67 91 74" fill="#945430"/><path d="M40 65h3m27 4h2m-19-7h2" stroke="#efb873" stroke-width="3"/>';
 const tree='<path d="M54 65C32 70 17 60 20 44Q21 33 31 29C31 5 65-2 75 18Q93 20 91 38C106 57 82 71 54 65" fill="#48b56e"/><path d="M22 51Q21 32 37 31C31 10 64-2 75 18Q81 20 83 24C54 16 63 45 44 42Q32 38 22 51" fill="#8ed357"/><path d="M37 65Q64 68 78 50Q94 51 91 38C104 51 89 71 60 65" fill="#24965e"/><path d="M57 73V29M57 52 42 40M58 47 70 35" stroke="#79502d" stroke-width="5"/><path d="m49 23 4-3m21 34 3-3m-44 1 3-2" stroke="#b1e86b" stroke-width="4"/>';
 const pine=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path stroke="#865b3e" stroke-width="5" d="M0 0V-19"/><path fill="${c}" d="M-20-10Q-25-10-21-16L-12-30H-16Q-20-30-16-36L-8-49Q-16-47-11-57L-3-73Q0-79 3-73L13-53Q15-49 8-49L17-34Q20-30 12-30L22-14Q25-10 20-10Z"/><path fill="#fff" opacity=".18" d="M0-76V-10H-20Q-25-10-21-16L-12-30H-16Q-20-30-16-36L-8-49Q-16-47-11-57L-3-73Z"/></g>`;
 return `<svg class="plant" viewBox="0 0 114 88" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <ellipse cx="57" cy="74" rx="${index>2?50:40}" ry="6" fill="${index>2?'#bbdf86':'#efe6cb'}"/>
 ${[
  '<g transform="rotate(32 57 48)"><path d="M56 20C25 47 34 68 56 69C78 67 86 48 56 20" fill="#bc7138"/><path d="M56 20Q26 49 45 65Q67 60 56 20" fill="#e6a455"/><path d="M49 37Q45 43 45 48" stroke="#ffda8a" stroke-width="5"/></g>'+soil+'<path d="m26 51-3-5m67-7 4-6m-14-9 1-7" stroke="#ecb351" stroke-width="4"/>',
  '<path d="M56 65Q56 46 61 32" stroke="#458f37" stroke-width="6"/><path fill="#8ccb3c" d="M57 47Q25 57 20 23Q50 17 57 47"/><path fill="#56b446" d="M58 40Q54 8 94 11Q91 46 58 40"/><path stroke="#459e43" stroke-width="3" d="M56 48 37 35M58 42 78 25"/>'+soil,
  '<path stroke="#448c3b" stroke-width="5" d="M56 66V25"/><path d="M56 33Q36 17 57 2Q77 18 56 33" fill="#69c047"/><path d="M56 43Q26 46 25 17Q53 14 56 43M57 55Q62 30 97 33Q88 62 57 55" fill="#88d054"/><path d="M56 57Q26 64 17 39Q48 32 56 57M57 38Q83 40 87 13Q62 10 57 38" fill="#33aa64"/><path stroke="#37954e" stroke-width="3" d="M55 42 38 29M56 56 78 43"/>'+soil,
  tree+'<path d="M12 73Q8 59 25 60Q35 60 37 73M76 74Q82 54 94 67Q101 65 102 74" fill="#83c54b"/>',
  '<circle cx="88" cy="21" r="11" fill="#ffcb48"/>'+pine(29,71,.79,'#55b274')+pine(86,73,.66,'#84c84b')+pine(56,75,.97,'#188963')+'<path d="M4 74Q8 58 18 63Q29 55 37 73M68 75Q69 62 81 65Q95 55 99 68Q109 67 110 74" fill="#6dbb46"/>'
 ][index]}</svg>`;
}
