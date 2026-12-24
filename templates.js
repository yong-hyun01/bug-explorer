// ======================= 곤충 삽화 템플릿 (도감 삽화풍 SVG) =======================
// 겹눈, 마디 다리, 체절, 날개맥을 갖춘 사실적 구조. 옵션(o)으로 색·무늬를 바꾼다. 옆모습은 오른쪽을 본다.
const OL = '#241C2A';
// 동작 프레임: 0 중립, 1 앞, 3 뒤. 다리·몸 꿈틀거림에 쓰인다
let FRAME = 0; const setFrame = f => { FRAME = f; }; const PH = () => FRAME * Math.PI / 2; const WAVE = () => Math.sin(PH());
const dark = (hex, k) => { if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const G = (id, a, b, cx, cy, r) => `<radialGradient id="${id}" cx="${cx == null ? .38 : cx}" cy="${cy == null ? .32 : cy}" r="${r || .8}"><stop offset="0" stop-color="${dark(a, 1.24)}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b || dark(a, .5)}"/></radialGradient>`;
const LG = (id, a, b, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const FACET = `<pattern id="fc" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".75" fill="#000" opacity=".35"/></pattern>`;
const HAIR = `<pattern id="hr" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M1 3 L2 0" stroke="#000" stroke-width=".7" opacity=".28"/></pattern>`;
const SW = extra => /stroke-width/.test(extra || '') ? '' : 'stroke-width="1.7"';
const SK = extra => /\sstroke=|^stroke=/.test(' ' + (extra || '')) ? '' : `stroke="${OL}"`;
const E = (cx, cy, rx, ry, fill, extra) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${SK(extra)} ${SW(extra)} ${extra || ''}/>`;
const C = (cx, cy, r, fill, extra) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra || ''}/>`;
const P = (d, fill, extra) => `<path d="${d}" fill="${fill}" ${SK(extra)} ${SW(extra)} stroke-linejoin="round" ${extra || ''}/>`;
const L = (d, w, col, extra) => `<path d="${d}" fill="none" stroke="${col || OL}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
const SHINE = (cx, cy, rx, ry, rot, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op == null ? .32 : op}" transform="rotate(${rot == null ? -30 : rot} ${cx} ${cy})"/>`;
const mirror = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${(200 - x).toFixed(1)} ${y}`);
const both = (d, fn) => fn(d) + fn(mirror(d));
// 입체 조명: 알파를 부풀려 법선을 만든 뒤 확산광(왼쪽 위)과 반사광을 곱·더하고, 마지막에 바닥 그림자
const LIT = `<filter id="sh" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="bump"/>
<feDiffuseLighting in="bump" surfaceScale="5" diffuseConstant="1.18" lighting-color="#fff" result="diff"><feDistantLight azimuth="230" elevation="52"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="diff" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/>
<feSpecularLighting in="bump" surfaceScale="5" specularConstant=".55" specularExponent="27" lighting-color="#fff" result="spec"><fePointLight x="55" y="30" z="170"/></feSpecularLighting>
<feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
<feComposite in="specIn" in2="lit" operator="arithmetic" k1="0" k2=".37" k3="1" k4="0" result="out"/>
<feDropShadow in="out" dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".3"/>
</filter>`;
const wrap = (defs, body, shift) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${FACET}${HAIR}${defs}${LIT}</defs><g filter="url(#sh)"${shift ? ` transform="translate(0 ${shift})"` : ''}>${body}</g></svg>`;
// 겹눈: 그라데이션 + 낱눈 패턴 + 하이라이트
function ceye(cx, cy, rx, ry, col, rot) {
  const tr = rot ? `transform="rotate(${rot} ${cx} ${cy})"` : '';
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${OL}" stroke-width="1.6" ${tr}/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#fc)" ${tr}/><ellipse cx="${cx - rx * .3}" cy="${cy - ry * .35}" rx="${rx * .3}" ry="${ry * .2}" fill="#fff" opacity=".55" ${tr}/>`;
}
// 마디 다리: 점 배열을 따라 굵기가 줄어드는 마디 + 관절 + 발톱
function leg(pts0, col, w0) {
  const w = w0 || 5; let s = '', inner = '';
  const par = (Math.round((pts0[0][0] + pts0[0][1] * 3) / 11) % 2) ? 1 : -1, off = WAVE() * 3.5 * par;
  const pts = pts0.map((p, i) => (i === 0 || i === pts0.length - 1) ? p : [p[0] + off, p[1] + (i === pts0.length - 2 ? off * .6 : 0)]);
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], wi = Math.max(1.4, w - i * 1.3); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${OL}" stroke-width="${wi + 2}" stroke-linecap="round"/>`; inner += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${wi}" stroke-linecap="round"/>`; }
  for (let i = 1; i < pts.length - 1; i++) inner += C(pts[i][0], pts[i][1], 1.4, dark(col, .6));
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], ang = Math.atan2(ey - py, ex - px);
  inner += L(`M${ex} ${ey} l${Math.cos(ang + .6) * 4} ${Math.sin(ang + .6) * 4} M${ex} ${ey} l${Math.cos(ang - .6) * 4} ${Math.sin(ang - .6) * 4}`, 1.4, OL);
  return s + inner;
}
// 가시 달린 종아리
function spines(x1, y1, x2, y2, n, len, col) { let s = ''; const dx = x2 - x1, dy = y2 - y1, ln = Math.hypot(dx, dy), nx = -dy / ln, ny = dx / ln; for (let i = 1; i <= n; i++) { const k = i / (n + 1), px = x1 + dx * k, py = y1 + dy * k; s += L(`M${px} ${py} l${nx * len} ${ny * len}`, 1.6, col || OL); } return s; }
// 마디 더듬이
const antenna = (d, col, w) => L(d, (w || 2.2) + 1.4, OL) + L(d, w || 2.2, col || '#6B5A4A') + L(d, w || 2.2, OL, 'stroke-dasharray="1 3" opacity=".55"');
// 날개: 막 + 맥
const wing = (d, tint, op, veins, vcol) => `<path d="${d}" fill="${tint || '#E6F3FF'}" fill-opacity="${op == null ? .5 : op}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>` + (veins || []).map(v => L(v, 1.1, vcol || '#5A6C86', 'opacity=".8"')).join('');
// 체절 선
const segs = (x1, y1, x2, y2, n, col, curve) => { let s = ''; for (let i = 1; i < n; i++) { const k = i / n, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; s += curve ? L(`M${x - curve} ${y} Q${x} ${y + 5} ${x + curve} ${y}`, 1.4, col || OL, 'opacity=".55"') : L(`M${x} ${y}`, 1, col); } return s; };
const hairs = (cx, cy, r, n, col) => { let s = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; s += L(`M${x} ${y} l${Math.cos(a) * 5} ${Math.sin(a) * 5}`, 1.2, col || OL, 'opacity=".6"'); } return s; };

const T = {
  // ====== 딱정벌레 (위) ======
  beetle: o => {
    const a = o.a || '#7A4A22', b = o.b || dark(a, .45), shape = o.shape || 'oval', col = o.leg || dark(a, .75);
    const sh = o.jaws ? 14 : 0;
    const wx = shape === 'round' ? 60 : shape === 'long' ? 34 : 46, top = 84, bot = shape === 'long' ? 186 : 180;
    let s = '';
    // 다리 6개 (앞·가운데·뒤)
    s += leg([[82, 96], [56, 84], [36, 102], [26, 124]], col) + leg([[118, 96], [144, 84], [164, 102], [174, 124]], col);
    s += leg([[76, 118], [46, 118], [30, 142], [22, 164]], col) + leg([[124, 118], [154, 118], [170, 142], [178, 164]], col);
    s += leg([[80, 140], [52, 158], [44, 182], [38, 196]], col) + leg([[120, 140], [148, 158], [156, 182], [162, 196]], col);
    // 딱지날개 두 장 + 홈 줄
    const ely = `M100 ${top} C${100 - wx * .95} ${top} ${100 - wx} ${top + 36} ${100 - wx} ${top + 60} C${100 - wx} ${bot - 30} ${100 - wx * .55} ${bot} 100 ${bot} Z`;
    s += P(ely, 'url(#el)') + P(mirror(ely), 'url(#el)');
    if (o.edge) s += P(`M${100 - wx + 2} ${top + 60} C${100 - wx + 2} ${bot - 28} ${100 - wx * .55} ${bot - 2} 100 ${bot - 2} C${100 - wx * .55} ${bot - 8} ${100 - wx + 8} ${bot - 30} ${100 - wx + 8} ${top + 60} Z`, o.edge, 'stroke-width="1"') + P(mirror(`M${100 - wx + 2} ${top + 60} C${100 - wx + 2} ${bot - 28} ${100 - wx * .55} ${bot - 2} 100 ${bot - 2} C${100 - wx * .55} ${bot - 8} ${100 - wx + 8} ${bot - 30} ${100 - wx + 8} ${top + 60} Z`), o.edge, 'stroke-width="1"');
    if (o.striae !== false) for (let i = 1; i <= 4; i++) { const k = i / 5, x = 100 - wx * k * .92; s += both(`M${x} ${top + 8 + k * 10} C${x - 2} ${top + 60} ${x} ${bot - 40 - k * 20} ${100 - (100 - x) * .5} ${bot - 6 - k * 14}`, d => L(d, 1.1, dark(a, .55), 'opacity=".55"')); }
    (o.spots || []).forEach(([x, y, r, c]) => { s += C(x, y, r, c || '#15121A'); });
    if (o.stripes) for (let i = 0; i < o.stripes; i++) { const y = top + 22 + i * 24; s += L(`M${100 - wx + 6} ${y} Q100 ${y + 8} ${100 + wx - 6} ${y}`, 3, o.stripeColor || dark(a, .5)); }
    s += SHINE(100 - wx * .5, top + 34, wx * .18, 26, -12, .28);
    // 작은방패판, 앞가슴등판, 머리
    s += P(`M92 ${top} L108 ${top} L100 ${top + 14} Z`, dark(a, .6));
    s += P('M64 84 C62 62 78 50 100 50 C122 50 138 62 136 84 C124 80 76 80 64 84 Z', 'url(#pr)') + SHINE(84, 64, 10, 5, -20, .25);
    s += P('M80 56 C80 40 88 32 100 32 C112 32 120 40 120 56 C112 52 88 52 80 56 Z', o.head || dark(a, .6));
    if (o.cheeks) s += C(88, 48, 5, '#F3EFE4') + C(112, 48, 5, '#F3EFE4');
    s += ceye(85, 44, 5, 6, '#15121A', -20) + ceye(115, 44, 5, 6, '#15121A', 20);
    // 큰턱
    if (o.jaws) {
      const js = o.jaws === true ? 'wide' : o.jaws, jc = dark(a, .55);
      if (js === 'long') { const d = 'M92 34 C84 24 76 4 84 -12 C90 -13 93 -4 91 8 C91 20 95 28 100 32 Z'; s += P(d, jc) + P(mirror(d), jc) + L('M88 -2 l5 2 M90 10 l5 1', 1.6) + L('M112 -2 l-5 2 M110 10 l-5 1', 1.6); }
      else { const d = 'M90 34 C76 22 62 4 70 -10 C78 -12 84 -2 82 10 C82 20 90 28 100 32 Z'; s += P(d, jc) + P(mirror(d), jc);
        if (js === 'saw') s += L('M72 -4 l5 2 M74 4 l5 2 M77 12 l5 2 M82 20 l5 1', 1.6) + L('M128 -4 l-5 2 M126 4 l-5 2 M123 12 l-5 2 M118 20 l-5 1', 1.6); else s += L('M74 6 l6 3 M70 -2 l6 2', 1.6) + L('M126 6 l-6 3 M130 -2 l-6 2', 1.6); }
    }
    else s += L('M94 32 l-4 -6 M106 32 l4 -6', 2);
    if (o.horn) s += P('M95 36 C97 20 103 10 108 2 C109 10 106 22 104 36 Z', dark(a, .7));
    // 더듬이
    if (o.antLong) s += antenna('M90 36 C62 22 30 34 10 70 C6 84 10 96 16 104', col) + antenna('M110 36 C138 22 170 34 190 70 C194 84 190 96 184 104', col);
    else if (o.antClub) s += antenna('M90 36 C80 26 72 20 64 10', col) + antenna('M110 36 C120 26 128 20 136 10', col) + P('M60 14 C56 6 66 2 70 10 Z', dark(a, .5)) + P('M140 14 C144 6 134 2 130 10 Z', dark(a, .5));
    else s += antenna('M90 36 C82 28 76 26 66 22', col) + antenna('M110 36 C118 28 124 26 134 22', col);
    return wrap(G('el', a, b) + G('pr', dark(a, .9), dark(a, .4)), s, sh);
  },
  // ====== 장수풍뎅이 (옆) ======
  rhino: o => {
    const a = o.a || '#7A4A22', b = dark(a, .4), col = dark(a, .7);
    let s = leg([[64, 140], [48, 150], [40, 170], [32, 186]], col) + leg([[96, 146], [92, 164], [84, 184], [70, 192]], col) + leg([[134, 140], [148, 158], [166, 170], [178, 184]], col);
    s += spines(92, 164, 84, 184, 3, -4) + spines(148, 158, 166, 170, 3, 4);
    s += P('M34 118 C38 86 76 72 128 80 C156 86 170 104 166 126 C160 144 118 152 70 148 C44 144 30 134 34 118 Z', 'url(#el)');
    for (let i = 0; i < 5; i++) s += L(`M${44 + i * 4} ${100 + i * 8} C${80 + i * 8} ${92 + i * 10} ${130 + i * 4} ${96 + i * 8} ${160 - i * 2} ${110 + i * 6}`, 1.1, dark(a, .5), 'opacity=".5"');
    s += SHINE(84, 100, 28, 9, -10, .25);
    s += P('M128 90 C148 84 170 94 176 112 L160 122 C154 106 142 100 128 104 Z', 'url(#pr)');
    if (o.horn === 'big') s += P('M152 90 C160 68 176 52 198 44 C196 50 190 54 186 60 C180 72 176 84 174 100 L162 98 Z', dark(a, .8)) + L('M198 44 L186 48', 2) + P('M138 84 C140 74 148 70 154 72 C150 80 146 86 144 92 Z', dark(a, .7));
    else if (o.horn === 'small') s += P('M154 90 C160 80 170 74 182 72 C178 82 172 92 168 100 L160 98 Z', dark(a, .8));
    s += P('M126 110 C138 102 152 106 158 120 C150 128 136 128 126 122 Z', b) + ceye(150, 113, 5, 6, '#15121A', 10) + leg([[150, 124], [156, 136], [152, 146]], col, 3) + antenna('M144 122 C140 130 134 132 128 130', col, 1.6);
    return wrap(G('el', a, b) + G('pr', dark(a, .9), dark(a, .4)), s);
  },
  // ====== 나비 (위) ======
  butterfly: o => {
    const a = o.a || '#F4F4F8', b = o.b || dark(a, .8), lo = o.lo || a, tip = o.tip || '#1E1A26', body = o.body || '#2E2A33';
    const fw = 'M100 98 C84 70 56 44 28 42 C14 42 10 56 14 68 C22 90 60 106 98 108 Z';
    const hw = o.tails ? 'M98 108 C60 112 30 136 42 166 C52 186 68 164 64 186 C78 178 92 150 100 128 Z' : 'M98 108 C62 110 34 134 44 158 C52 176 86 162 100 128 Z';
    const fv = ['M100 100 C80 86 60 70 36 52', 'M100 100 C84 92 64 82 30 60', 'M100 102 C80 96 56 92 22 74', 'M100 104 C78 102 54 104 28 94', 'M60 70 C58 80 56 88 52 96'];
    const hv = ['M98 110 C80 118 62 132 52 150', 'M98 112 C84 124 72 140 66 160', 'M98 114 C90 128 84 144 82 158'];
    let s = wing(fw, 'url(#w)', 1, fv, dark(b, .7)) + wing(mirror(fw), 'url(#w)', 1, fv.map(mirror), dark(b, .7)) + wing(hw, 'url(#w2)', 1, hv, dark(lo, .7)) + wing(mirror(hw), 'url(#w2)', 1, hv.map(mirror), dark(lo, .7));
    if (o.tipStyle !== 'none') s += both('M28 42 C40 40 54 44 64 50 C50 60 34 64 18 62 C12 56 16 44 28 42 Z', d => P(d, tip, 'stroke-width="1"'));
    if (o.stripes) s += both('M42 56 L68 92', d => L(d, 5, tip)) + both('M58 46 L78 88', d => L(d, 5, tip));
    if (o.band) s += both('M14 66 C34 60 56 62 72 74 C52 90 32 92 16 82 Z', d => P(d, tip, 'opacity=".85" stroke-width="1"'));
    (o.spots || []).forEach(([x, y, r, c]) => { s += C(x, y, r, c || '#1E1A26') + C(200 - x, y, r, c || '#1E1A26'); });
    (o.eyes || []).forEach(([x, y, r, c, c2]) => { s += both(`${x} ${y}`, p => { const [px, py] = p.split(' ').map(Number); return C(px, py, r, c) + C(px, py, r * .6, c2 || '#1E1A26') + C(px - r * .2, py - r * .2, r * .22, '#fff'); }); });
    // 몸: 털 난 가슴, 체절 배, 머리, 곤봉 더듬이, 빨대 입
    s += E(100, 118, 7, 30, 'url(#bd)') + segs(100, 96, 100, 148, 7, dark(body, .4), 6) + E(100, 86, 11, 13, 'url(#bd)') + `<ellipse cx="100" cy="86" rx="11" ry="13" fill="url(#hr)"/>` + C(100, 70, 8, dark(body, 1.1), `stroke="${OL}" stroke-width="2"`);
    s += ceye(94, 68, 4, 5, '#15121A') + ceye(106, 68, 4, 5, '#15121A') + antenna('M95 64 C86 50 76 40 68 34', dark(body, 1.2), 1.8) + antenna('M105 64 C114 50 124 40 132 34', dark(body, 1.2), 1.8) + C(67, 33, 3, OL) + C(133, 33, 3, OL) + L('M100 78 C104 84 108 84 106 78', 1.4);
    return wrap(G('w', a, b, .4, .4) + G('w2', lo, dark(lo, .82)) + G('bd', body, dark(body, .5)), s);
  },
  // ====== 나방 (위) ======
  moth: o => {
    const a = o.a || '#E8D8B8', b = dark(a, .72), body = o.body || '#7A5A3A', lo = o.lo || dark(a, .9);
    const fw = 'M100 100 C76 60 30 46 14 68 C6 80 14 100 32 110 C56 122 84 118 98 112 Z', hw = 'M98 112 C64 114 38 134 48 160 C58 178 86 162 100 134 Z';
    const fv = ['M100 102 C78 92 50 76 24 66', 'M100 104 C76 100 44 96 18 86', 'M100 108 C80 110 56 114 34 110'], hv = ['M98 114 C80 124 60 140 54 156', 'M98 116 C86 130 78 146 76 160'];
    let s = wing(fw, 'url(#w)', 1, fv, dark(b, .7)) + wing(mirror(fw), 'url(#w)', 1, fv.map(mirror), dark(b, .7)) + wing(hw, 'url(#w2)', 1, hv, dark(lo, .7)) + wing(mirror(hw), 'url(#w2)', 1, hv.map(mirror), dark(lo, .7));
    if (o.bands) s += both('M20 80 C50 86 76 96 98 104', d => L(d, 3.5, dark(a, .55), 'opacity=".8"')) + both('M26 96 C52 100 76 106 98 110', d => L(d, 2, dark(a, .55), 'opacity=".6"'));
    if (o.eyespot !== false) s += both('50 84', p => { const [x, y] = p.split(' ').map(Number); return C(x, y, 11, o.spot || body) + C(x, y, 7, a) + C(x, y, 3.5, OL) + C(x - 2, y - 2, 1.4, '#fff'); });
    s += E(100, 120, 11, 30, 'url(#bd)') + `<ellipse cx="100" cy="120" rx="11" ry="30" fill="url(#hr)"/>` + segs(100, 100, 100, 150, 6, dark(body, .4), 9) + E(100, 86, 16, 15, 'url(#bd)') + `<ellipse cx="100" cy="86" rx="16" ry="15" fill="url(#hr)"/>` + hairs(100, 86, 15, 18, dark(body, .6));
    s += C(100, 70, 8, dark(body, 1.1), `stroke="${OL}" stroke-width="2"`) + ceye(94, 68, 4, 5, '#15121A') + ceye(106, 68, 4, 5, '#15121A');
    if (o.feather !== false) { for (const d of [-1, 1]) { s += L(`M${100 + d * 4} 64 C${100 + d * 14} 50 ${100 + d * 22} 40 ${100 + d * 30} 32`, 2, dark(body, .7)); for (let i = 0; i < 7; i++) { const k = i / 7, x = 100 + d * (4 + 26 * k), y = 64 - 32 * k; s += L(`M${x} ${y} l${d * (7 - i * .6)} ${-3} M${x} ${y} l${d * (7 - i * .6)} ${3}`, 1.1, dark(body, .7)); } } }
    else s += antenna('M96 64 C86 50 76 42 66 36', dark(body, .8), 1.6) + antenna('M104 64 C114 50 124 42 134 36', dark(body, .8), 1.6);
    return wrap(G('w', a, b, .4, .4) + G('w2', lo, dark(lo, .8)) + G('bd', body, dark(body, .5)), s);
  },
  // ====== 벌 (위) ======
  bee: o => {
    const a = o.a || '#F2B830', b = dark(a, .7), th = o.th || '#8A5A2B', st = o.stripe || '#1E1A26', col = dark(th, .8), slim = o.slim;
    let s = '';
    const fw = 'M94 86 C70 62 30 60 22 80 C18 96 60 102 94 94 Z', hw = 'M92 96 C74 98 46 104 44 114 C46 122 76 112 94 102 Z';
    const fv = ['M94 88 C70 76 44 70 26 76', 'M94 92 C72 86 48 86 28 90', 'M60 72 C56 80 52 88 50 96', 'M44 70 C42 78 40 86 40 94'];
    s += wing(fw, '#E6F3FF', .55, fv) + wing(mirror(fw), '#E6F3FF', .55, fv.map(mirror)) + wing(hw, '#E6F3FF', .5, []) + wing(mirror(hw), '#E6F3FF', .5, []);
    s += leg([[86, 84], [60, 76], [44, 86], [36, 100]], col, 4) + leg([[114, 84], [140, 76], [156, 86], [164, 100]], col, 4);
    s += leg([[84, 98], [52, 104], [40, 124], [34, 140]], col, 4) + leg([[116, 98], [148, 104], [160, 124], [166, 140]], col, 4);
    s += leg([[86, 110], [60, 130], [54, 156], [50, 172]], col, 4.5) + leg([[114, 110], [140, 130], [146, 156], [150, 172]], col, 4.5);
    if (o.pollen !== false && !slim) s += E(56, 146, 7, 9, '#F7D34A', 'stroke-width="1"') + E(144, 146, 7, 9, '#F7D34A', 'stroke-width="1"');
    // 배 (체절 + 줄무늬)
    const rx = slim ? 20 : 30, ry = slim ? 44 : 40, cy = slim ? 136 : 130;
    s += E(100, cy, rx, ry, 'url(#ab)');
    const n = o.stripes == null ? 4 : o.stripes;
    for (let i = 0; i < n; i++) { const y = cy - ry + 14 + i * (ry * 2 - 20) / Math.max(1, n), w = rx * Math.sqrt(Math.max(.1, 1 - Math.pow((y - cy) / ry, 2))); s += P(`M${100 - w} ${y} Q100 ${y + 6} ${100 + w} ${y} L${100 + w - 1} ${y + 9} Q100 ${y + 15} ${100 - w + 1} ${y + 9} Z`, st, 'stroke-width="1"'); }
    for (let i = 0; i < 5; i++) { const y = cy - ry + 10 + i * (ry * 2 - 16) / 5, w = rx * Math.sqrt(Math.max(.1, 1 - Math.pow((y - cy) / ry, 2))); s += L(`M${100 - w} ${y} Q100 ${y + 5} ${100 + w} ${y}`, 1.2, OL, 'opacity=".5"'); }
    if (o.sting) s += P('M97 ' + (cy + ry - 2) + ' L100 ' + (cy + ry + 12) + ' L103 ' + (cy + ry - 2) + ' Z', OL);
    if (slim) s += L('M92 92 L96 100', 7) + L('M108 92 L104 100', 7);
    // 가슴 (털), 머리, 겹눈, 홑눈, 더듬이, 턱
    s += E(100, 88, 26, 22, 'url(#th)') + `<ellipse cx="100" cy="88" rx="26" ry="22" fill="url(#hr)"/>` + hairs(100, 88, 22, 26, dark(th, .6));
    s += P('M80 60 C80 44 88 36 100 36 C112 36 120 44 120 60 C116 70 84 70 80 60 Z', o.headc || dark(a, .95));
    s += ceye(86, 52, 6, 10, '#2A2230', -8) + ceye(114, 52, 6, 10, '#2A2230', 8) + C(96, 42, 1.5, OL) + C(100, 40, 1.5, OL) + C(104, 42, 1.5, OL);
    s += antenna('M94 44 L86 30 L74 24', dark(th, .7), 2) + antenna('M106 44 L114 30 L126 24', dark(th, .7), 2) + L('M95 66 l2 6 M105 66 l-2 6', 2);
    return wrap(G('ab', a, b) + G('th', th, dark(th, .55)), s);
  },
  // ====== 메뚜기·여치·귀뚜라미 (옆) ======
  hopper: o => {
    const a = o.a || '#8CCB4A', b = dark(a, .5), w = o.wing || dark(a, .9), col = dark(a, .8), long = o.long;
    let s = '';
    // 뒷다리: 넓적다리(무늬) + 가시 종아리 + 발목
    s += leg([[72, 128], [48, 98], [22, 148], [10, 158]], col, 7) + spines(48, 98, 22, 148, 5, -4, OL);
    s += P('M70 132 C58 122 50 108 50 98 C56 100 66 118 74 126 Z', dark(a, .7), 'stroke-width="1"') + L('M56 104 l10 6 M54 112 l10 6 M54 120 l8 6', 1.2, dark(a, .5));
    // 앞·가운데 다리
    s += leg([[102, 134], [92, 150], [78, 160], [66, 166]], col, 4) + leg([[122, 134], [126, 154], [136, 166], [148, 170]], col, 4);
    // 몸통과 배 체절
    const body = long ? 'M30 124 C70 108 130 102 170 104 C186 106 190 116 184 122 C150 132 80 138 30 136 Z' : 'M40 118 C60 96 120 92 160 100 L164 120 C130 134 80 140 40 134 Z';
    s += P(body, 'url(#g)');
    for (let i = 0; i < 6; i++) { const x = 48 + i * 16; s += L(`M${x} ${long ? 124 : 118} L${x + 2} ${long ? 134 : 132}`, 1.2, dark(a, .5), 'opacity=".6"'); }
    if (o.hump) s += P('M60 118 C70 90 110 84 140 96 L136 104 C110 96 80 102 66 122 Z', 'url(#g)');
    // 앞날개 (맥)
    const wd = long ? 'M60 108 C100 98 150 98 176 108 L170 114 C140 108 100 110 66 118 Z' : 'M70 102 C100 90 150 92 166 104 L160 110 C130 102 100 102 76 112 Z';
    s += P(wd, w) + L(long ? 'M66 114 C100 104 140 102 170 110 M70 112 C100 102 140 100 166 106' : 'M76 110 C100 100 140 98 160 106 M80 108 C100 98 140 96 158 102', 1, dark(w, .6), 'opacity=".6"');
    for (let i = 0; i < 8; i++) s += L(`M${72 + i * 11} ${long ? 116 - i * .5 : 110 - i * .6} l2 -7`, .9, dark(w, .6), 'opacity=".5"');
    if (o.bands) s += L('M80 116 L84 132', 2.5, b) + L('M100 112 L104 130', 2.5, b) + L('M120 110 L124 128', 2.5, b);
    // 앞가슴등판(안장), 머리, 겹눈, 더듬이, 입
    s += P('M136 96 C146 88 160 88 166 98 L164 118 C156 122 142 122 136 118 Z', dark(a, .85)) + L('M140 100 L140 116 M148 98 L148 118', 1, dark(a, .55));
    s += P('M156 92 C170 84 186 96 182 116 C178 126 166 126 156 120 Z', o.head || a) + ceye(172, 102, 6, 8, '#2A2230', 10) + C(166, 92, 1.2, OL) + L('M174 120 l0 6 M178 118 l2 6', 2);
    s += o.antLong ? antenna('M174 92 C186 60 196 40 198 20', col, 1.6) + antenna('M170 90 C190 70 198 56 200 44', col, 1.6) : antenna('M174 92 C182 70 192 56 198 44', col, 1.8) + antenna('M170 90 C184 74 192 66 198 60', col, 1.8);
    if (o.cerci) s += L('M40 128 L18 136 M42 132 L22 146', 2.5, col);
    if (o.ovip) s += L('M40 126 L6 132', 4.5, b);
    s += L('M110 132 L124 110 L150 132', 6) + L('M110 132 L124 110 L150 132', 3.5, a) + spines(124, 110, 150, 132, 4, -3.5);
    return wrap(G('g', a, b), s);
  },
  // ====== 사마귀 (옆) ======
  mantis: o => {
    const a = o.a || '#8CCB4A', b = dark(a, .5), col = dark(a, .85);
    let s = leg([[92, 128], [78, 150], [62, 168], [50, 178]], col, 4) + leg([[118, 126], [128, 150], [146, 168], [158, 178]], col, 4) + leg([[70, 124], [54, 144], [36, 156], [22, 162]], col, 4);
    s += P('M40 128 C60 104 100 100 132 104 L140 126 C110 136 70 142 40 138 Z', 'url(#m)');
    for (let i = 0; i < 7; i++) s += L(`M${50 + i * 12} 128 L${52 + i * 12} 138`, 1.1, b, 'opacity=".5"');
    s += P('M60 110 C90 100 120 100 136 108 L132 114 C110 108 90 110 66 118 Z', dark(a, 1.1)) + L('M66 116 C90 108 116 106 132 112 M70 114 C92 104 118 104 134 108', .9, dark(a, .6), 'opacity=".6"');
    s += P('M126 104 C132 80 140 64 150 56 L160 64 C152 74 146 90 140 108 Z', 'url(#m)');
    // 삼각 머리, 큰 겹눈, 홑눈
    s += P('M136 60 C146 42 176 42 182 58 C184 70 170 80 152 76 C144 74 138 68 136 60 Z', a) + ceye(170, 56, 9, 11, '#9BD24A', 15) + C(170, 56, 1.8, OL) + C(156, 50, 1.2, OL) + C(160, 46, 1.2, OL) + C(164, 50, 1.2, OL);
    s += antenna('M160 46 C172 30 186 22 196 18', col, 1.4) + antenna('M166 48 C184 38 194 34 200 32', col, 1.4) + L('M166 74 l2 6 M172 72 l2 6', 2);
    // 낫 같은 앞다리: 밑마디·넓적다리(가시)·종아리(가시)
    s += leg([[138, 96], [160, 86], [180 , 108]], col, 7) + spines(160, 86, 180, 108, 6, 4) + leg([[180, 108], [162, 110], [148, 100]], col, 4) + spines(180, 108, 162, 110, 5, -3);
    s += leg([[134, 100], [158, 100], [168, 120]], col, 6) + spines(158, 100, 168, 120, 5, 4);
    return wrap(G('m', a, b), s);
  },
  // ====== 개미 (위) ======
  ant: o => {
    const a = o.a || '#6B3E1E', b = dark(a, .45), col = dark(a, .8), big = o.big;
    let s = leg([[88, 100], [60, 82], [40, 96], [32, 114]], col, 3.5) + leg([[112, 100], [140, 82], [160, 96], [168, 114]], col, 3.5) + leg([[86, 108], [50, 112], [34, 130], [28, 146]], col, 3.5) + leg([[114, 108], [150, 112], [166, 130], [172, 146]], col, 3.5) + leg([[90, 116], [62, 140], [54, 164], [50, 178]], col, 3.5) + leg([[110, 116], [138, 140], [146, 164], [150, 178]], col, 3.5);
    s += E(100, 152, big ? 28 : 24, big ? 32 : 28, 'url(#a)') + segs(100, 126, 100, 180, 5, dark(a, .4), 18) + SHINE(90, 140, 7, 10, -10, .3);
    s += E(100, 118, 6, 7, dark(a, .8)) + E(100, 102, 14, 18, 'url(#a)') + E(100, 88, 10, 8, dark(a, .9));
    s += P('M78 72 C78 54 88 46 100 46 C112 46 122 54 122 72 C116 82 84 82 78 72 Z', big && o.head ? o.head : 'url(#a)');
    s += ceye(86, 62, 4, 5, '#15121A', -10) + ceye(114, 62, 4, 5, '#15121A', 10) + C(100, 52, 1.2, OL);
    s += P('M92 78 C86 86 86 92 92 96 L98 84 Z', dark(a, .6)) + P('M108 78 C114 86 114 92 108 96 L102 84 Z', dark(a, .6)) + L('M90 90 l4 2 M110 90 l-4 2', 1.2);
    s += antenna('M94 50 L80 38 L62 42', col, 1.8) + antenna('M106 50 L120 38 L138 42', col, 1.8) + C(80, 38, 2, OL) + C(120, 38, 2, OL);
    return wrap(G('a', a, b), s);
  },
  // ====== 노린재 (위) ======
  shield: o => {
    const a = o.a || '#7CBF4A', b = dark(a, .5), sc = o.sc || dark(a, 1.15), col = dark(a, .7);
    let s = leg([[80, 96], [52, 86], [34, 104], [26, 124]], col, 4) + leg([[120, 96], [148, 86], [166, 104], [174, 124]], col, 4) + leg([[76, 116], [46, 122], [32, 146], [26, 164]], col, 4) + leg([[124, 116], [154, 122], [168, 146], [174, 164]], col, 4) + leg([[80, 136], [56, 160], [46, 184], [40, 196]], col, 4) + leg([[120, 136], [144, 160], [154, 184], [160, 196]], col, 4);
    // 배 가장자리 줄무늬(연결판) + 앞날개(가죽부분·막질부분) + 작은방패판
    s += P('M100 52 C136 52 158 72 156 100 C154 140 128 168 100 176 C72 168 46 140 44 100 C42 72 64 52 100 52 Z', 'url(#s)');
    for (let i = 0; i < 6; i++) { const y = 98 + i * 12; s += L(`M${48 + i * 1.5} ${y} l6 1`, 4, i % 2 ? dark(a, .5) : '#F3E7C3', 'opacity=".9"') + L(`M${152 - i * 1.5} ${y} l-6 1`, 4, i % 2 ? dark(a, .5) : '#F3E7C3', 'opacity=".9"'); }
    s += P('M60 96 C64 124 80 150 100 160 C120 150 136 124 140 96 C128 90 72 90 60 96 Z', dark(a, .92), 'stroke-width="1.2"') + P('M70 134 C80 150 90 158 100 160 C110 158 120 150 130 134 C118 146 82 146 70 134 Z', '#DCE8F0', 'fill-opacity=".7" stroke-width="1"') + L('M100 96 L100 158', 1.4, dark(a, .5));
    s += P('M74 80 L126 80 L100 132 Z', sc) + L('M100 80 L100 130', 1, dark(sc, .6), 'opacity=".6"');
    s += P('M62 80 C62 66 80 58 100 58 C120 58 138 66 138 80 C126 84 74 84 62 80 Z', dark(a, .8)) + L('M62 80 L52 76 M138 80 L148 76', 3, dark(a, .7));
    (o.spots || [[62, 104], [138, 104], [84, 150], [116, 150]]).forEach(([x, y, r, c]) => { s += C(x, y, r || 3.5, c || dark(a, .5)); });
    s += P('M86 60 C86 46 92 40 100 40 C108 40 114 46 114 60 C108 64 92 64 86 60 Z', dark(a, .9)) + ceye(89, 50, 3.5, 4.5, '#15121A') + ceye(111, 50, 3.5, 4.5, '#15121A') + antenna('M92 42 L84 26 L72 18 L62 14', col, 1.8) + antenna('M108 42 L116 26 L128 18 L138 14', col, 1.8) + L('M100 62 L100 80', 1.6, dark(a, .5)) + SHINE(80, 100, 7, 18, -8, .25);
    return wrap(G('s', a, b), s);
  },
  // ====== 매미 (위) ======
  cicada: o => {
    const a = o.a || '#9AB85A', b = dark(a, .45), h = o.h || dark(a, .8), col = dark(a, .7), wt = o.wing || '#EAF4FF', wo = o.wingOp == null ? .55 : o.wingOp;
    const wd = 'M96 72 C52 90 30 150 52 184 C76 180 90 140 100 96 Z';
    const vv = ['M96 76 C70 100 56 140 54 178', 'M98 80 C76 110 66 150 66 178', 'M98 86 C84 120 78 150 80 172', 'M62 120 C74 118 84 112 92 104', 'M58 146 C70 144 80 136 88 124', 'M56 166 C66 162 76 152 86 140'];
    let s = wing(wd, wt, wo, vv, '#6B7A8E') + wing(mirror(wd), wt, wo, vv.map(mirror), '#6B7A8E');
    s += leg([[84, 100], [58, 92], [44, 104], [40, 118]], col, 4) + leg([[116, 100], [142, 92], [156, 104], [160, 118]], col, 4) + leg([[82, 112], [52, 120], [38, 136]], col, 4) + leg([[118, 112], [148, 120], [162, 136]], col, 4) + leg([[86, 124], [62, 142], [54, 160]], col, 4) + leg([[114, 124], [138, 142], [146, 160]], col, 4);
    s += E(100, 124, 26, 50, 'url(#c)') + segs(100, 92, 100, 174, 7, dark(a, .45), 22);
    s += P('M68 80 C68 60 84 52 100 52 C116 52 132 60 132 80 C128 96 72 96 68 80 Z', 'url(#ch)') + L('M86 62 L100 84 L114 62', 1.4, dark(h, .5), 'opacity=".6"') + SHINE(84, 66, 8, 4, -20, .3);
    s += P('M66 54 C66 40 84 34 100 34 C116 34 134 40 134 54 C124 60 76 60 66 54 Z', h) + ceye(70, 46, 8, 7, '#2A2230', -10) + ceye(130, 46, 8, 7, '#2A2230', 10) + C(96, 40, 1.6, '#C0392B') + C(100, 36, 1.6, '#C0392B') + C(104, 40, 1.6, '#C0392B') + antenna('M84 40 L80 30', col, 1.4) + antenna('M116 40 L120 30', col, 1.4) + L('M100 58 L100 96', 2, dark(h, .5));
    return wrap(G('c', a, b) + G('ch', h, dark(h, .5)), s);
  },
  // ====== 대벌레 (옆) ======
  stick: o => {
    const a = o.a || '#9CB36B', b = dark(a, .6), col = dark(a, .9);
    let s = leg([[60, 158], [34, 124], [18, 140], [10, 156]], col, 2.6) + leg([[92, 150], [72, 104], [50, 100], [34, 106]], col, 2.6) + leg([[128, 122], [148, 72], [140, 48], [136, 30]], col, 2.6) + leg([[110, 136], [140, 150], [168, 142], [184, 138]], col, 2.6) + leg([[150, 110], [184, 118], [196, 146], [198, 160]], col, 2.6) + leg([[70, 156], [80, 186], [106, 194], [122, 196]], col, 2.6);
    s += P('M30 170 C70 140 100 110 150 90 C164 84 176 84 184 92 L176 100 C166 96 156 100 146 104 C100 124 80 150 40 180 Z', 'url(#sk)');
    for (let i = 0; i < 9; i++) { const k = i / 9, x = 36 + 110 * k, y = 174 - 78 * k; s += L(`M${x} ${y} l5 5`, 1, b, 'opacity=".6"'); }
    s += E(182, 96, 10, 7, dark(a, .85), 'transform="rotate(-25 182 96)"') + ceye(186, 94, 3, 3.5, '#15121A') + antenna('M186 88 C190 76 196 66 200 50', col, 1.3) + antenna('M190 90 C196 82 200 76 200 60', col, 1.3);
    return wrap(LG('sk', dark(a, 1.1), b, true), s);
  },
  // ====== 반딧불이 (위) ======
  firefly: o => {
    const a = '#3A3344', b = '#1A1620', col = '#2A2430', pr = o.pron || '#E25A2D';
    let s = `<circle cx="100" cy="152" r="48" fill="url(#gl)" opacity=".6"/>`;
    s += leg([[84, 92], [58, 84], [42, 98], [36, 112]], col, 3.5) + leg([[116, 92], [142, 84], [158, 98], [164, 112]], col, 3.5) + leg([[82, 108], [50, 114], [36, 134]], col, 3.5) + leg([[118, 108], [150, 114], [164, 134]], col, 3.5) + leg([[84, 124], [58, 146], [50, 166]], col, 3.5) + leg([[116, 124], [142, 146], [150, 166]], col, 3.5);
    const ely = 'M100 84 C78 84 72 104 72 124 C72 150 82 166 100 170 Z';
    s += P(ely, 'url(#ff)') + P(mirror(ely), 'url(#ff)') + L('M80 96 C78 120 82 150 92 166 M88 90 C86 120 90 150 98 168', 1, '#555', 'opacity=".5"') + L(mirror('M80 96 C78 120 82 150 92 166 M88 90 C86 120 90 150 98 168'), 1, '#555', 'opacity=".5"');
    s += P('M78 150 C90 146 110 146 122 150 L124 166 C116 176 84 176 76 166 Z', '#FFE566') + L('M78 158 Q100 162 122 158', 1.6, '#D9A000') + SHINE(86, 110, 5, 16, -8, .25);
    s += P('M70 84 C70 58 84 48 100 48 C116 48 130 58 130 84 C120 80 80 80 70 84 Z', 'url(#pr)') + C(100, 70, 5, '#15121A') + E(86, 62, 5, 4, '#F6D7B0', 'opacity=".8" stroke-width="1"') + E(114, 62, 5, 4, '#F6D7B0', 'opacity=".8" stroke-width="1"');
    s += P('M88 52 C88 44 94 42 100 42 C106 42 112 44 112 52 Z', '#15121A') + ceye(91, 50, 3, 3.5, '#15121A') + ceye(109, 50, 3, 3.5, '#15121A') + antenna('M92 44 L84 30 L70 24', col, 1.6) + antenna('M108 44 L116 30 L130 24', col, 1.6);
    return wrap(G('ff', a, b) + G('pr', pr, dark(pr, .55)) + G('gl', '#FFF59D', '#FFB300', .5, .5), s);
  },
  // ====== 거미 (위) ======
  spider: o => {
    const a = o.a || '#4A3E5A', b = dark(a, .45), col = dark(a, .85);
    let s = o.silk ? L(`M100 70 C${96 + WAVE() * 6} 40 ${104 - WAVE() * 6} 16 100 0`, 1.6, '#F4F6FA', 'opacity=".9"') : '';
    const legsL = [[[92, 92], [66, 60], [52, 32], [44, 14]], [[90, 98], [56, 76], [30, 58], [16, 46]], [[90, 106], [58, 112], [28, 134], [14, 150]], [[92, 112], [68, 142], [52, 172], [44, 192]]];
    legsL.forEach(pts => { s += leg(pts, col, 4.5) + leg(pts.map(([x, y]) => [200 - x, y]), col, 4.5); for (let i = 1; i < 3; i++) { const [x, y] = pts[i]; s += L(`M${x} ${y} l-3 -4 M${x} ${y} l3 -4 M${200 - x} ${y} l-3 -4 M${200 - x} ${y} l3 -4`, 1, col, 'opacity=".7"'); } });
    s += E(100, 132, o.fat ? 36 : 30, o.fat ? 40 : 36, 'url(#sp)') + `<ellipse cx="100" cy="132" rx="${o.fat ? 36 : 30}" ry="${o.fat ? 40 : 36}" fill="url(#hr)"/>`;
    if (o.mark) s += P('M100 110 L108 128 L100 152 L92 128 Z', o.mark, 'stroke-width="1"');
    if (o.bands) s += L('M72 118 Q100 124 128 118 M68 136 Q100 142 132 136 M74 154 Q100 160 126 154', 4, o.bands);
    s += SHINE(88, 118, 6, 10, -8, .25) + E(100, 86, 22, 20, 'url(#sp)') + `<ellipse cx="100" cy="86" rx="22" ry="20" fill="url(#hr)"/>`;
    s += ceye(92, 78, o.bigEyes ? 7 : 4, o.bigEyes ? 7 : 4, '#15121A') + ceye(108, 78, o.bigEyes ? 7 : 4, o.bigEyes ? 7 : 4, '#15121A') + C(84, 72, 2.2, '#15121A') + C(116, 72, 2.2, '#15121A') + C(94, 70, 1.6, '#15121A') + C(106, 70, 1.6, '#15121A') + C(88, 86, 1.6, '#15121A') + C(112, 86, 1.6, '#15121A');
    s += P('M94 100 C92 108 94 112 98 112 L100 102 Z', dark(a, .6)) + P('M106 100 C108 108 106 112 102 112 L100 102 Z', dark(a, .6)) + leg([[90, 100], [78, 108], [70, 118]], col, 3) + leg([[110, 100], [122, 108], [130, 118]], col, 3);
    return wrap(G('sp', a, b), s);
  },
  // ====== 잠자리 (위) ======
  dragonfly: o => {
    const a = o.a || '#3FA7D6', b = dark(a, .5), e = o.eye || '#5FB85F', wt = o.wing || '#EAF4FF', wo = o.wingOp == null ? .45 : o.wingOp, col = dark(a, .55), thin = o.thin;
    let s = '';
    const mesh = (d, flip) => { let v = ''; for (let i = 0; i < 4; i++) v += L(flip ? mirror(d[i]) : d[i], 1, '#5A6C86', 'opacity=".75"'); return v; };
    if (o.folded) {
      const fw = 'M96 84 C84 100 80 150 92 176 C100 170 100 120 100 92 Z';
      s += wing(fw, wt, wo, ['M97 90 C90 110 88 140 93 170', 'M98 96 C94 120 92 150 96 172']) + wing(mirror(fw), wt, wo, ['M103 90 C110 110 112 140 107 170', 'M102 96 C106 120 108 150 104 172']);
    } else {
      const fw = 'M96 74 C60 56 10 60 8 76 C8 90 60 92 96 82 Z', hw = 'M96 84 C64 86 16 94 14 108 C16 120 64 112 96 92 Z';
      const fv = ['M94 76 C60 66 30 66 12 74', 'M94 78 C62 72 34 72 10 78', 'M94 80 C62 80 36 82 12 84', 'M94 82 C66 86 40 88 14 88'], hv = ['M94 86 C60 86 30 92 16 100', 'M94 88 C62 90 34 98 16 106', 'M94 90 C66 96 40 104 20 112', 'M94 92 C70 100 46 108 24 114'];
      s += wing(fw, wt, wo, []) + wing(mirror(fw), wt, wo, []) + wing(hw, wt, wo, []) + wing(mirror(hw), wt, wo, []) + mesh(fv) + mesh(fv, 1) + mesh(hv) + mesh(hv, 1);
      for (let i = 0; i < 10; i++) { const k = i / 10, x = 18 + 76 * k; s += L(`M${x} ${74 - k * 6} L${x} ${88 - k * 4}`, .8, '#5A6C86', 'opacity=".5"') + L(`M${200 - x} ${74 - k * 6} L${200 - x} ${88 - k * 4}`, .8, '#5A6C86', 'opacity=".5"') + L(`M${x - 2} ${92 + k * 4} L${x + 2} ${108 - k * 14}`, .8, '#5A6C86', 'opacity=".5"') + L(`M${200 - x + 2} ${92 + k * 4} L${200 - x - 2} ${108 - k * 14}`, .8, '#5A6C86', 'opacity=".5"'); }
      s += P('M22 70 l8 -1 l1 5 l-8 1 Z', '#4A3E30', 'stroke-width=".8"') + P('M178 70 l-8 -1 l-1 5 l8 1 Z', '#4A3E30', 'stroke-width=".8"');
    }
    s += leg([[94, 70], [78, 62], [66, 70]], col, 3) + leg([[106, 70], [122, 62], [134, 70]], col, 3) + leg([[94, 76], [76, 80], [66, 92]], col, 3) + leg([[106, 76], [124, 80], [134, 92]], col, 3) + leg([[94, 82], [80, 96], [72, 108]], col, 3) + leg([[106, 82], [120, 96], [128, 108]], col, 3);
    const th = thin ? 4.5 : 6;
    s += P(`M${100 - th} 92 L${100 + th} 92 L${100 + th - 1.5} 190 L${100 - th + 1.5} 190 Z`, 'url(#df)') + segs(100, 92, 100, 190, 10, dark(a, .35), th - 1);
    if (!thin) for (let i = 0; i < 9; i++) s += L(`M${100 - th + 1} ${98 + i * 10} l${th * 2 - 2} 0`, 2, dark(a, .55), 'opacity=".35"');
    s += E(100, 78, thin ? 10 : 15, thin ? 14 : 18, 'url(#df)') + L('M90 68 L96 88 M110 68 L104 88', 2, dark(a, .5), 'opacity=".7"');
    s += P('M78 54 C78 38 88 32 100 32 C112 32 122 38 122 54 C116 62 84 62 78 54 Z', dark(e, .8)) + ceye(89, 48, thin ? 7 : 9, thin ? 8 : 11, e, -12) + ceye(111, 48, thin ? 7 : 9, thin ? 8 : 11, e, 12) + C(100, 40, 1.6, OL) + L('M94 60 l2 4 M106 60 l-2 4', 2) + antenna('M94 38 L92 30', col, 1.2) + antenna('M106 38 L108 30', col, 1.2);
    return wrap(G('df', a, b), s);
  },
  // ====== 소금쟁이 (위) ======
  strider: o => {
    const a = o.a || '#5E5266', b = dark(a, .45), col = dark(a, .8);
    let s = `<ellipse cx="100" cy="150" rx="70" ry="14" fill="none" stroke="#9FD8FF" stroke-width="1.6" opacity=".6"/><ellipse cx="100" cy="150" rx="44" ry="9" fill="none" stroke="#9FD8FF" stroke-width="1.6" opacity=".6"/>`;
    s += leg([[92, 104], [60, 92], [30, 110], [10, 150]], col, 2.6) + leg([[108, 104], [140, 92], [170, 110], [190, 150]], col, 2.6) + leg([[94, 114], [66, 128], [40, 150], [22, 176]], col, 2.6) + leg([[106, 114], [134, 128], [160, 150], [178, 176]], col, 2.6) + leg([[96, 92], [82, 80], [66, 86], [60, 96]], col, 2.6) + leg([[104, 92], [118, 80], [134, 86], [140, 96]], col, 2.6);
    s += E(100, 112, 10, 28, 'url(#sr)') + segs(100, 90, 100, 138, 6, dark(a, .4), 7) + E(100, 82, 10, 10, 'url(#sr)') + ceye(93, 80, 4, 4.5, '#15121A') + ceye(107, 80, 4, 4.5, '#15121A') + antenna('M94 72 L86 62 L80 60', col, 1.4) + antenna('M106 72 L114 62 L120 60', col, 1.4);
    return wrap(G('sr', a, b), s);
  },
  // ====== 물속 딱정벌레 (위) ======
  waterbeetle: o => {
    const a = o.a || '#4E9A5A', b = dark(a, .35), col = dark(a, .7);
    let s = leg([[70, 128], [40, 134], [22, 156], [18, 172]], col, 5) + leg([[130, 128], [160, 134], [178, 156], [182, 172]], col, 5);
    for (let i = 0; i < 6; i++) s += L(`M${34 + i * 3} ${140 + i * 5} l-6 3 M${166 - i * 3} ${140 + i * 5} l6 3`, 1.2, col, 'opacity=".8"');
    s += leg([[76, 100], [48, 90], [36, 100]], col, 3.5) + leg([[124, 100], [152, 90], [164, 100]], col, 3.5) + leg([[76, 114], [46, 118], [34, 130]], col, 3.5) + leg([[124, 114], [154, 118], [166, 130]], col, 3.5);
    s += E(100, 118, 46, 60, 'url(#db)');
    if (o.edge) s += P('M58 112 C60 150 80 172 100 178 C120 172 140 150 142 112 C140 150 120 170 100 174 C80 170 60 150 58 112 Z', o.edge, 'stroke-width="1"');
    s += L('M100 70 L100 176', 1.6, dark(a, .5)) + L('M88 74 C84 110 86 150 94 174 M112 74 C116 110 114 150 106 174 M78 84 C72 120 76 150 86 170 M122 84 C128 120 124 150 114 170', 1, dark(a, .5), 'opacity=".45"') + SHINE(80, 96, 9, 20, -8, .3);
    s += P('M70 70 C70 54 84 48 100 48 C116 48 130 54 130 70 C120 66 80 66 70 70 Z', dark(a, .75)) + P('M80 50 C80 40 88 36 100 36 C112 36 120 40 120 50 Z', dark(a, .55)) + ceye(88, 46, 4.5, 5, '#15121A') + ceye(112, 46, 4.5, 5, '#15121A') + antenna('M90 40 L82 30 L70 26', col, 1.6) + antenna('M110 40 L118 30 L130 26', col, 1.6);
    return wrap(G('db', a, b), s);
  },
  // ====== 물장군·물자라 (위) ======
  waterbug: o => {
    const a = o.a || '#8A6A3A', b = dark(a, .45), col = dark(a, .75), sm = o.small;
    let s = leg([[72, 96], [36, 82], [24, 104], [32, 116]], col, 6) + leg([[128, 96], [164, 82], [176, 104], [168, 116]], col, 6) + leg([[66, 124], [32, 132], [18, 148]], col, 4.5) + leg([[134, 124], [168, 132], [182, 148]], col, 4.5) + leg([[68, 146], [36, 164], [26, 184]], col, 4.5) + leg([[132, 146], [164, 164], [174, 184]], col, 4.5);
    for (let i = 0; i < 5; i++) s += L(`M${40 + i * 1} ${134 + i * 5} l-5 2 M${160 - i} ${134 + i * 5} l5 2 M${42 + i * 2} ${156 + i * 6} l-5 3 M${158 - i * 2} ${156 + i * 6} l5 3`, 1.1, col, 'opacity=".8"');
    s += P(sm ? 'M100 62 C132 62 146 92 142 126 C138 154 122 172 100 176 C78 172 62 154 58 126 C54 92 68 62 100 62 Z' : 'M100 54 C140 54 156 90 150 130 C146 160 128 180 100 184 C72 180 54 160 50 130 C44 90 60 54 100 54 Z', 'url(#wb)');
    s += L('M100 84 L100 176', 1.6, b) + P('M70 84 L130 84 L100 118 Z', dark(a, .8)) + P('M64 118 C70 150 84 170 100 176 C116 170 130 150 136 118 C124 128 76 128 64 118 Z', dark(a, .9), 'stroke-width="1.2"') + L('M78 110 C86 140 92 160 100 174 M122 110 C114 140 108 160 100 174', 1, dark(a, .5), 'opacity=".5"');
    if (o.eggs) s += [[80, 130], [100, 126], [120, 130], [90, 146], [110, 146], [100, 162], [84, 160], [116, 160]].map(([x, y]) => E(x, y, 6, 7, '#EFE2C0', 'stroke-width="1"')).join('');
    s += P('M78 62 C78 48 88 42 100 42 C112 42 122 48 122 62 C114 70 86 70 78 62 Z', b) + ceye(84, 56, 6, 7, '#2A2230', -10) + ceye(116, 56, 6, 7, '#2A2230', 10) + L('M100 66 L100 84', 2, dark(a, .4)) + L('M96 184 L94 196 M104 184 L106 196', 2.5, col);
    return wrap(G('wb', a, b), s);
  },
  // ====== 하루살이 (옆) ======
  mayfly: o => {
    const a = o.a || '#B8A070', b = dark(a, .55), col = dark(a, .8);
    const fw = 'M104 92 C110 50 130 20 150 22 C156 50 140 84 112 100 Z', hw = 'M106 100 C122 86 148 86 158 96 C148 108 124 112 108 104 Z';
    let s = wing(fw, '#EAF4FF', .55, ['M108 96 C116 70 130 46 146 32', 'M110 98 C120 78 134 60 148 48', 'M112 98 C124 84 136 72 150 64', 'M122 90 C128 70 136 52 144 36']) + wing(hw, '#EAF4FF', .5, ['M110 102 C126 94 140 92 152 96']);
    s += L('M60 118 L24 150 M62 122 L18 162 M60 126 L26 176', 1.6, col) + leg([[96, 120], [84, 146], [70, 150]], col, 3) + leg([[112, 116], [118, 146], [134, 152]], col, 3) + leg([[126, 110], [146, 134], [160, 140]], col, 3);
    s += P('M56 118 C90 102 120 96 150 100 L152 112 C122 112 92 118 58 128 Z', 'url(#mf)');
    for (let i = 0; i < 8; i++) { const x = 64 + i * 11; s += L(`M${x} ${124 - (x - 56) * .2} L${x + 2} ${112 - (x - 56) * .2}`, 1.2, b, 'opacity=".6"'); }
    s += E(154, 104, 14, 11, dark(a, .85)) + ceye(158, 100, 6, 6, '#2A2230') + antenna('M160 94 L170 86', col, 1.2) + antenna('M164 98 L176 94', col, 1.2);
    return wrap(G('mf', a, b), s);
  },
  // ====== 게아재비·장구애비 (위) ======
  waterscorpion: o => {
    const a = o.a || '#8A6A3A', b = dark(a, .5), col = dark(a, .8);
    let s = L('M100 62 L100 4', 4.5, OL) + L('M100 62 L100 4', 2, dark(a, 1.2)) + L('M100 62 L100 4', 2, OL, 'stroke-dasharray="1 4" opacity=".5"');
    s += leg([[84, 84], [50, 68], [36, 92]], col, 5.5) + spines(50, 68, 36, 92, 4, 4) + leg([[116, 84], [150, 68], [164, 92]], col, 5.5) + spines(150, 68, 164, 92, 4, -4);
    s += leg([[80, 116], [46, 128], [26, 148]], col, 3.5) + leg([[120, 116], [154, 128], [174, 148]], col, 3.5) + leg([[82, 140], [52, 162], [40, 182]], col, 3.5) + leg([[118, 140], [148, 162], [160, 182]], col, 3.5);
    s += P(o.wide ? 'M100 64 C130 64 142 92 140 122 C138 152 122 176 100 184 C78 176 62 152 60 122 C58 92 70 64 100 64 Z' : 'M100 64 C120 64 128 90 126 120 C124 150 116 176 100 184 C84 176 76 150 74 120 C72 90 80 64 100 64 Z', 'url(#ws)');
    s += L('M100 90 L100 180', 1.6, b) + P('M82 92 L118 92 L100 116 Z', dark(a, .85)) + segs(100, 116, 100, 182, 7, dark(a, .5), o.wide ? 34 : 22) + SHINE(90, 110, 6, 16, -6, .25);
    s += E(100, 64, 16, 10, b) + ceye(90, 62, 4, 4.5, '#2A2230') + ceye(110, 62, 4, 4.5, '#2A2230');
    return wrap(G('ws', a, b), s);
  },
  // ====== 파리·등에·모기 (위) ======
  fly: o => {
    const a = o.a || '#3E3846', b = dark(a, .5), e = o.eye || '#B5382B', col = dark(a, .8), slim = o.slim;
    const fw = 'M96 86 C60 56 16 64 20 90 C24 112 70 110 96 96 Z';
    let s = wing(fw, '#EAF4FF', .55, ['M94 88 C70 76 44 72 26 80', 'M94 92 C72 86 50 86 30 92', 'M94 96 C76 98 56 100 36 102', 'M60 74 C58 84 56 92 56 100']) + wing(mirror(fw), '#EAF4FF', .55, ['M94 88 C70 76 44 72 26 80', 'M94 92 C72 86 50 86 30 92', 'M94 96 C76 98 56 100 36 102', 'M60 74 C58 84 56 92 56 100'].map(mirror));
    s += C(80, 104, 3.5, '#C8B890', `stroke="${OL}" stroke-width="1"`) + C(120, 104, 3.5, '#C8B890', `stroke="${OL}" stroke-width="1"`) + L('M84 100 L90 94 M116 100 L110 94', 1.4, col);
    const lw = slim ? 2.2 : 3.5, lx = slim ? 1.6 : 1;
    s += leg([[88, 94], [58, 80], [40, 92 * lx], [32, 110 * lx]], col, lw) + leg([[112, 94], [142, 80], [160, 92 * lx], [168, 110 * lx]], col, lw) + leg([[86, 104], [50, 110], [36, 130 * lx], [30, 150 * lx]], col, lw) + leg([[114, 104], [150, 110], [164, 130 * lx], [170, 150 * lx]], col, lw) + leg([[90, 112], [62, 140], [54, 166], [50, 182]], col, lw) + leg([[110, 112], [138, 140], [146, 166], [150, 182]], col, lw);
    s += E(100, slim ? 140 : 130, slim ? 9 : 26, slim ? 46 : 36, 'url(#fb)') + segs(100, slim ? 100 : 100, 100, slim ? 184 : 164, 6, dark(a, .4), slim ? 7 : 22);
    if (o.stripes) for (let i = 0; i < 3; i++) s += L(`M${100 - 22 + i * 3} ${114 + i * 18} Q100 ${120 + i * 18} ${100 + 22 - i * 3} ${114 + i * 18}`, 5, o.stripes);
    if (!slim) s += hairs(100, 130, 34, 22, dark(a, .5)) + hairs(100, 92, 22, 14, dark(a, .5));
    s += E(100, 92, slim ? 13 : 24, slim ? 14 : 22, o.th || b) + `<ellipse cx="100" cy="92" rx="${slim ? 13 : 24}" ry="${slim ? 14 : 22}" fill="url(#hr)"/>` + L('M90 76 L92 108 M110 76 L108 108', 1.6, dark(a, .4), 'opacity=".5"');
    s += E(100, 60, slim ? 11 : 22, slim ? 12 : 20, o.head || a);
    if (slim) s += ceye(93, 58, 6, 7, e) + ceye(107, 58, 6, 7, e) + L('M100 70 L100 24', 2.5, col) + antenna('M92 50 L82 34', col, 1.2) + antenna('M108 50 L118 34', col, 1.2) + [1, 2, 3, 4].map(i => L(`M${90 - i * 2} ${46 - i * 3} l-4 -1 M${90 - i * 2} ${46 - i * 3} l-3 -3 M${110 + i * 2} ${46 - i * 3} l4 -1 M${110 + i * 2} ${46 - i * 3} l3 -3`, .8, col)).join('');
    else s += ceye(86, 60, 13, 15, e, -8) + ceye(114, 60, 13, 15, e, 8) + C(97, 46, 1.4, OL) + C(100, 43, 1.4, OL) + C(103, 46, 1.4, OL) + antenna('M96 68 L94 76', col, 1.6) + antenna('M104 68 L106 76', col, 1.6) + L('M100 74 L100 84 L96 90', 2.5, col) + hairs(100, 60, 20, 10, dark(a, .5));
    return wrap(G('fb', a, b), s);
  },
  // ====== 애벌레 (옆) ======
  caterpillar: o => {
    const a = o.a || '#8CCB4A', b = dark(a, .55), col = dark(a, .7);
    let s = '';
    const xs = [40, 62, 84, 106, 128, 150];
    const yof = i => 120 - Math.sin(i / 5 * Math.PI) * 14 - Math.sin(i * 1.3 + PH()) * 5;
    xs.forEach((x, i) => { const y = yof(i); if (i >= 2 && i <= 4) s += P(`M${x - 7} ${y + 14} C${x - 9} ${y + 26} ${x + 9} ${y + 26} ${x + 7} ${y + 14} Z`, dark(a, .85), 'stroke-width="1.6"'); });
    s += leg([[150, 130], [146, 142], [150, 150]], col, 2.5) + leg([[162, 128], [162, 142], [168, 150]], col, 2.5) + leg([[172, 126], [176, 140], [182, 146]], col, 2.5);
    xs.forEach((x, i) => { const y = yof(i); s += C(x, y, 20, 'url(#cp)', `stroke="${OL}" stroke-width="2"`); s += L(`M${x - 18} ${y - 6} Q${x} ${y - 14} ${x + 18} ${y - 6}`, 1, dark(a, .5), 'opacity=".5"'); s += C(x, y + 8, 1.8, dark(a, .45)); if (o.dots) s += C(x, y - 6, 3.5, o.dots); if (o.bands) s += L(`M${x} ${y - 20} L${x} ${y + 20}`, 3, o.bands); for (let k = 0; k < 3; k++) s += L(`M${x - 10 + k * 10} ${y - 18} l${k - 1} -5`, 1, col, 'opacity=".7"'); });
    const hy = 118 - Math.sin(6 * 1.3 + PH()) * 5;
    s += C(170, hy, 20, o.head || dark(a, .9), `stroke="${OL}" stroke-width="2"`) + L(`M170 ${hy - 18} L170 ${hy + 18}`, 1.2, dark(a, .5), 'opacity=".6"') + SHINE(60, 104, 8, 4);
    if (o.eyespot) s += C(150, 98, 8, '#FFD54A') + C(150, 98, 4, OL) + C(130, 96, 6, '#FFD54A') + C(130, 96, 3, OL);
    if (o.horn) s += L('M40 100 L30 80', 5, o.horn);
    s += `<g transform="translate(0 ${(hy - 118).toFixed(1)})">` + [0, 1, 2].map(k => C(178 + k * 2, 112 + k * 4, 1.4, OL)).join('') + L('M176 124 Q182 130 188 126', 2, OL) + antenna('M180 102 L188 92', col, 1.4) + P('M186 124 C190 128 190 132 186 134 L184 126 Z', dark(a, .5)) + '</g>';
    return wrap(G('cp', a, b, .35, .3), s);
  },
  // ====== 집게벌레 (옆) ======
  earwig: o => {
    const a = o.a || '#7A4E22', b = dark(a, .5), col = dark(a, .8);
    let s = leg([[70, 128], [60, 150], [44, 158]], col, 3.5) + leg([[100, 130], [96, 154], [80, 162]], col, 3.5) + leg([[130, 126], [138, 150], [154, 158]], col, 3.5);
    s += P('M40 118 C70 104 120 100 160 104 C176 106 180 116 176 122 C140 130 80 136 40 132 Z', 'url(#ew)') + [50, 62, 74, 86, 98, 110].map(x => L(`M${x} 108 L${x} 130`, 1.4, b, 'opacity=".6"')).join('');
    s += P('M112 104 C130 96 160 98 170 106 L166 112 C140 106 120 108 114 114 Z', dark(a, 1.15)) + L('M140 104 L140 112', 1.2, b);
    s += L('M42 124 C26 118 14 104 10 92', 4.5, OL) + L('M42 128 C26 134 14 146 12 156', 4.5, OL) + L('M42 124 C26 118 14 104 10 92 M42 128 C26 134 14 146 12 156', 2.5, dark(a, .6));
    s += E(170, 112, 14, 10, b) + ceye(176, 108, 4.5, 4.5, '#15121A') + antenna('M178 102 L196 82', col, 1.4) + antenna('M182 106 L198 98', col, 1.4) + L('M182 118 l4 6 M178 120 l2 6', 1.8);
    return wrap(G('ew', a, b), s);
  },
  // ====== 풀잠자리·명주잠자리 (위) ======
  lacewing: o => {
    const a = o.a || '#8CCB4A', b = dark(a, .55), e = o.eye || '#E0A020', col = dark(a, .8), wt = o.wing || '#F0FFF0';
    const fw = 'M96 78 C70 60 40 70 38 110 C38 150 70 176 96 176 C100 150 100 100 100 86 Z';
    let s = wing(fw, wt, .55, []) + wing(mirror(fw), wt, .55, []);
    for (let i = 0; i < 6; i++) { const y = 84 + i * 16; s += L(`M98 ${y} C80 ${y - 6} 56 ${y + 6} 42 ${y + 18}`, 1, '#6F8F6F', 'opacity=".7"') + L(`M102 ${y} C120 ${y - 6} 144 ${y + 6} 158 ${y + 18}`, 1, '#6F8F6F', 'opacity=".7"'); }
    for (let i = 0; i < 8; i++) { const x = 46 + i * 7; s += L(`M${x} ${100 + i * 3} L${x + 1} ${170 - i * 6}`, .7, '#6F8F6F', 'opacity=".5"') + L(`M${200 - x} ${100 + i * 3} L${200 - x - 1} ${170 - i * 6}`, .7, '#6F8F6F', 'opacity=".5"'); }
    s += leg([[94, 78], [76, 68], [64, 78]], col, 2.5) + leg([[106, 78], [124, 68], [136, 78]], col, 2.5) + leg([[94, 84], [74, 90], [62, 104]], col, 2.5) + leg([[106, 84], [126, 90], [138, 104]], col, 2.5);
    s += P('M95 88 L105 88 L103 180 L97 180 Z', 'url(#lw)') + segs(100, 88, 100, 180, 9, dark(a, .4), 4) + E(100, 74, 12, 14, 'url(#lw)') + E(100, 54, 14, 12, dark(a, .9)) + ceye(91, 54, 6, 6, e) + ceye(109, 54, 6, 6, e) + antenna('M94 42 Q80 20 60 10', col, 1.2) + antenna('M106 42 Q120 20 140 10', col, 1.2);
    return wrap(G('lw', a, b), s);
  },
  // ====== 바퀴 (위) ======
  roach: o => {
    const a = o.a || '#7A4E22', b = dark(a, .5), col = dark(a, .8);
    let s = antenna('M90 56 C70 30 40 20 20 24', col, 1.6) + antenna('M110 56 C130 30 160 20 180 24', col, 1.6);
    s += leg([[82, 100], [50, 86], [36, 104], [28, 124]], col, 4) + leg([[118, 100], [150, 86], [164, 104], [172, 124]], col, 4) + leg([[78, 118], [44, 126], [30, 150], [24, 170]], col, 4) + leg([[122, 118], [156, 126], [170, 150], [176, 170]], col, 4) + leg([[80, 140], [56, 166], [46, 188], [42, 198]], col, 4.5) + leg([[120, 140], [144, 166], [154, 188], [158, 198]], col, 4.5);
    s += spines(50, 86, 36, 104, 3, -3) + spines(150, 86, 164, 104, 3, 3) + spines(44, 126, 30, 150, 3, -3) + spines(156, 126, 170, 150, 3, 3) + spines(56, 166, 46, 188, 3, -3) + spines(144, 166, 154, 188, 3, 3);
    s += E(100, 124, 36, 56, 'url(#rc)') + L('M100 80 L100 178', 1.6, b) + L('M84 82 C78 120 82 150 94 176 M116 82 C122 120 118 150 106 176 M76 100 C72 130 76 150 88 170 M124 100 C128 130 124 150 112 170', 1, dark(a, .5), 'opacity=".45"') + SHINE(84, 110, 8, 20, -8, .25);
    s += P('M68 78 C68 56 84 48 100 48 C116 48 132 56 132 78 C124 86 76 86 68 78 Z', dark(a, .85)) + SHINE(84, 62, 8, 4, -20, .3) + P('M84 52 C84 42 92 38 100 38 C108 38 116 42 116 52 Z', b) + ceye(90, 48, 3.5, 4.5, '#15121A') + ceye(110, 48, 3.5, 4.5, '#15121A') + L('M92 180 L86 194 M108 180 L114 194', 2.5, col);
    return wrap(G('rc', a, b), s);
  },
  // ====== 달팽이 (옆) ======
  snail: o => {
    const a = o.a || '#C89060', b = dark(a, .55), body = o.body || '#C0A878';
    let s = P('M30 150 C60 130 120 130 170 136 C184 138 186 152 170 156 C120 160 60 160 30 156 Z', 'url(#sb)') + L('M40 150 Q100 142 160 148', 1, dark(body, .6), 'opacity=".5"');
    for (let i = 0; i < 9; i++) s += L(`M${46 + i * 14} 152 l0 4`, 1, dark(body, .6), 'opacity=".5"');
    s += L('M154 136 L162 110', 3.5, dark(body, .8)) + L('M168 138 L182 112', 3.5, dark(body, .8)) + C(162, 108, 5, body, `stroke="${OL}" stroke-width="2"`) + C(182, 110, 5, body, `stroke="${OL}" stroke-width="2"`) + C(163, 108, 2.2, OL) + C(183, 110, 2.2, OL) + L('M150 146 L138 150 M152 150 L142 156', 2, dark(body, .8));
    s += C(96, 100, 44, 'url(#sn)', `stroke="${OL}" stroke-width="2"`) + L('M140 100 C140 76 118 60 96 62 C74 64 60 80 62 100 C64 118 80 130 98 128 C112 126 122 114 120 100 C118 90 108 84 98 86 C90 88 86 96 90 102', 2.4, b);
    for (let i = 0; i < 10; i++) { const ang = -1.2 + i * .42, r1 = 44, r2 = 36; s += L(`M${96 + Math.cos(ang) * r1} ${100 + Math.sin(ang) * r1} L${96 + Math.cos(ang) * r2} ${100 + Math.sin(ang) * r2}`, 1, dark(a, .6), 'opacity=".5"'); }
    s += SHINE(80, 82, 10, 6);
    return wrap(G('sn', a, b) + G('sb', body, dark(body, .7)), s);
  },
  // ====== 지네 (위) ======
  centipede: o => {
    const a = o.a || '#B0462A', b = dark(a, .5), col = o.leg || '#D9A066';
    let s = '';
    for (let i = 0; i < 9; i++) { const y = 48 + i * 17; s += leg([[90, y], [66, y - 8], [50, y + 2], [42, y + 10]], col, 2.8) + leg([[110, y], [134, y - 8], [150, y + 2], [158, y + 10]], col, 2.8); }
    for (let i = 8; i >= 0; i--) { const y = 48 + i * 17; s += P(`M84 ${y - 8} L116 ${y - 8} L118 ${y + 8} L82 ${y + 8} Z`, 'url(#cn)') + L(`M86 ${y - 4} L114 ${y - 4}`, 1, dark(a, 1.2), 'opacity=".5"'); }
    s += E(100, 34, 18, 13, dark(a, .85)) + ceye(93, 32, 3, 3, '#15121A') + ceye(107, 32, 3, 3, '#15121A') + P('M92 46 C86 52 84 58 88 62 L96 50 Z', dark(a, .5)) + P('M108 46 C114 52 116 58 112 62 L104 50 Z', dark(a, .5)) + antenna('M92 24 L80 10 L72 4', col, 1.6) + antenna('M108 24 L120 10 L128 4', col, 1.6) + leg([[92, 194], [84, 200]], col, 2.5) + leg([[108, 194], [116, 200]], col, 2.5);
    return wrap(G('cn', a, b), s);
  },
  // ====== 공벌레 (위) ======
  pillbug: o => {
    const a = o.a || '#7E7E8C', b = dark(a, .5), col = dark(a, .8);
    let s = '';
    for (let i = 0; i < 7; i++) { const y = 70 + i * 15; s += leg([[74, y + 4], [58, y + 10], [50, y + 16]], col, 2.5) + leg([[126, y + 4], [142, y + 10], [150, y + 16]], col, 2.5); }
    s += E(100, 118, 42, 62, 'url(#pb)');
    for (let i = 0; i < 7; i++) { const y = 78 + i * 14; const w = 42 * Math.sqrt(Math.max(.05, 1 - Math.pow((y - 118) / 62, 2))); s += P(`M${100 - w} ${y} Q100 ${y + 9} ${100 + w} ${y} L${100 + w} ${y + 6} Q100 ${y + 15} ${100 - w} ${y + 6} Z`, dark(a, .9 + (i % 2) * .08), 'stroke-width="1.4"'); }
    s += SHINE(82, 100, 8, 18, -8, .22) + P('M70 66 C70 50 84 44 100 44 C116 44 130 50 130 66 C120 72 80 72 70 66 Z', dark(a, .85)) + ceye(86, 60, 3.5, 4, '#15121A') + ceye(114, 60, 3.5, 4, '#15121A') + antenna('M90 48 L78 38 L64 30', col, 1.6) + antenna('M110 48 L122 38 L136 30', col, 1.6) + L('M92 180 L88 190 M108 180 L112 190', 1.8, col);
    return wrap(G('pb', a, b), s);
  },
  // ====== 지렁이 (옆) ======
  worm: o => {
    const a = o.a || '#D88C8C', b = dark(a, .65);
    const w = WAVE() * 10;
    let s = P(`M20 ${140 + w} C40 ${100 - w} 70 ${100 - w} 90 ${130 + w} C110 ${160 - w} 140 ${160 - w} 160 ${120 + w} C170 104 182 100 190 108 L184 118 C176 114 170 120 164 ${130 + w} C140 ${170 - w} 100 ${170 - w} 80 ${136 + w} C66 ${114 - w} 50 ${114 - w} 32 ${146 + w} Z`, 'url(#wm)');
    for (let i = 0; i < 26; i++) { const k = i / 26, x = 24 + 160 * k; const y = x < 90 ? 128 - Math.sin((x - 20) / 70 * Math.PI) * 24 : 142 + Math.sin((x - 90) / 80 * Math.PI) * 18; s += L(`M${x} ${y - 6} l0 12`, 1, b, 'opacity=".55"'); }
    s += P('M128 150 C134 140 146 140 152 150 C146 162 134 162 128 150 Z', dark(a, .85), 'stroke-width="1.4"') + SHINE(60, 112, 10, 4, -40, .3);
    return wrap(G('wm', a, b), s);
  },
};

// ====== 전용 삽화: 사슴벌레 (위에서 본 모습) ======
// jaw: 'dorcus'(넓적형) | 'lucanus'(사슴뿔형) | 'saw'(톱니형) | 'female'
function lamellate(x0, y0, dx, dy, col) { // 꺾인 더듬이 + 빗살 곤봉
  const x1 = x0 + dx, y1 = y0 + dy, x2 = x1 + dx * .5, y2 = y1 - 12;
  let s = L(`M${x0} ${y0} L${x1} ${y1}`, 3.2, OL) + L(`M${x0} ${y0} L${x1} ${y1}`, 1.8, col) + L(`M${x1} ${y1} L${x2} ${y2}`, 2.6, OL) + L(`M${x1} ${y1} L${x2} ${y2}`, 1.4, col);
  for (let i = 0; i < 3; i++) s += E(x2 + Math.sign(dx) * (2 + i * 3), y2 - 4 - i * 2.5, 4, 1.8, dark(col, .8), 'stroke-width="1" transform="rotate(' + (Math.sign(dx) * 25) + ' ' + (x2 + Math.sign(dx) * (2 + i * 3)) + ' ' + (y2 - 4 - i * 2.5) + ')"');
  return s;
}
function stagJaw(style, col) {
  const jc = dark(col, .75), tooth = (x, y, dx, dy) => P(`M${x} ${y} L${x + dx} ${y + dy} L${x + dx * .4} ${y + dy * .4 + 3} Z`, jc, 'stroke-width="1.2"');
  let d, teeth = '';
  if (style === 'female') { d = 'M84 50 C78 44 76 36 82 30 C88 28 92 34 92 40 C92 44 96 48 100 50 Z'; teeth = tooth(86, 36, 5, 1, 0); }
  else if (style === 'lucanus') { d = 'M84 50 C74 40 66 24 70 6 C72 2 78 2 82 6 C84 10 82 14 80 18 C80 28 88 40 100 48 Z'; teeth = tooth(80, 18, 6, 3) + tooth(82, 28, 6, 2) + tooth(86, 36, 6, 2) + P('M70 6 L66 0 L74 2 Z', jc, 'stroke-width="1"'); }
  else if (style === 'saw') { d = 'M84 50 C72 42 62 28 66 12 C68 6 76 4 82 8 C86 12 86 18 84 24 C84 32 90 42 100 48 Z'; for (let i = 0; i < 6; i++) teeth += tooth(79 + i * 1.2 + (i > 2 ? 2 : 0), 16 + i * 5, 5, 1); }
  // 세계의 사슴벌레: 기라파(아주 긴 턱·끝 갈고리), 가위(곧고 가는 턱), 큰턱(가운데 큰 이빨), 그란티(톱니 가득한 긴 턱), 넓적 큰형(두꺼운 턱), 무지개(위로 휘는 턱)
  else if (style === 'giraffe') { d = 'M84 50 C78 30 70 0 72 -40 C73 -48 80 -48 82 -42 C84 -30 82 -12 82 0 C82 20 90 38 100 48 Z'; teeth = tooth(82, 0, 7, 3) + tooth(83, 14, 5, 1.5) + tooth(84, 28, 5, 1.5) + tooth(78, -26, 4, 1.5) + P('M72 -40 L66 -47 L77 -46 Z', jc, 'stroke-width="1"'); }
  else if (style === 'cyclo') { d = 'M84 50 C76 40 66 14 62 -14 C61 -20 67 -22 70 -16 C74 -4 78 14 82 26 C84 36 92 44 100 48 Z'; teeth = tooth(66, -6, 6, 2) + tooth(80, 34, 6, 2) + P('M62 -14 L57 -20 L66 -19 Z', jc, 'stroke-width="1"'); }
  else if (style === 'mandi') { d = 'M84 50 C74 38 66 18 68 -10 C70 -18 80 -18 84 -10 C86 -2 84 8 82 16 C82 28 90 40 100 48 Z'; teeth = tooth(82, 16, 11, 6) + tooth(84, 0, 5, 2) + P('M68 -10 L64 -17 L74 -15 Z', jc, 'stroke-width="1"'); }
  else if (style === 'chias') { d = 'M84 50 C76 36 64 10 60 -24 C59 -30 65 -32 68 -26 C72 -10 78 12 82 24 C84 36 92 44 100 48 Z'; for (let i = 0; i < 8; i++) teeth += tooth(68 + i * 1.8, -18 + i * 5.5, 4, 1); teeth += P('M60 -24 L55 -31 L64 -30 Z', jc, 'stroke-width="1"'); }
  else if (style === 'titan') { d = 'M84 50 C70 38 60 16 66 -6 C70 -14 82 -14 90 -4 C94 2 92 8 86 12 C82 18 84 34 100 48 Z'; teeth = tooth(86, 12, 9, 5) + tooth(90, -2, 4, 3); }
  else if (style === 'rainbow') { d = 'M84 50 C70 44 58 32 60 16 C62 4 74 0 82 6 C88 10 88 18 86 24 C84 32 90 42 100 48 Z'; teeth = tooth(86, 24, 8, 3) + tooth(82, 6, 4, 3); }
  else { d = 'M84 50 C70 40 62 24 70 10 C76 4 86 6 92 12 C94 16 92 20 88 22 C84 26 86 36 100 48 Z'; teeth = tooth(84, 24, 8, 4) + tooth(90, 14, 4, 4); }
  return P(d, jc) + teeth + L(d.replace(/Z$/, ''), 1, dark(col, 1.3), 'opacity=".25"') + P(mirror(d), jc) + teeth.replace(/<path d="([^"]+)"/g, (m, dd) => `<path d="${mirror(dd)}"`);
}
Object.assign(T, {
  stagTop: o => {
    const a = o.a || '#3A2416', b = dark(a, .35), col = o.leg || dark(a, .85), jaw = o.jaw || 'dorcus', hw = o.headW || 34;
    let s = '';
    // 다리: 앞다리 종아리 바깥쪽 톱니, 가운데·뒷다리 가시
    s += leg([[70, 92], [46, 76], [30, 94], [22, 112]], col, 5.5) + leg([[130, 92], [154, 76], [170, 94], [178, 112]], col, 5.5) + spines(46, 76, 30, 94, 4, -4) + spines(154, 76, 170, 94, 4, 4);
    s += leg([[62, 124], [36, 128], [24, 150], [20, 166]], col, 5) + leg([[138, 124], [164, 128], [176, 150], [180, 166]], col, 5) + spines(36, 128, 24, 150, 3, -3.5) + spines(164, 128, 176, 150, 3, 3.5);
    s += leg([[68, 154], [44, 176], [38, 194], [34, 200]], col, 5) + leg([[132, 154], [156, 176], [162, 194], [166, 200]], col, 5);
    // 딱지날개: 매끈한 광택 + 가는 세로 홈
    const ely = 'M100 112 C64 112 56 132 56 152 C56 174 72 196 100 200 Z';
    s += P(ely, 'url(#el)') + P(mirror(ely), 'url(#el)') + P('M96 112 L104 112 L100 122 Z', b);
    for (let i = 1; i <= 5; i++) { const x = 100 - i * 7.5; s += L(`M${x} ${116 + i * 2} C${x - 2} 150 ${x + 1} 176 ${100 - i * 4} 196`, .9, dark(a, .5), 'opacity=".45"') + L(mirror(`M${x} ${116 + i * 2} C${x - 2} 150 ${x + 1} 176 ${100 - i * 4} 196`), .9, dark(a, .5), 'opacity=".45"'); }
    s += SHINE(78, 140, 7, 28, -6, .28) + SHINE(122, 140, 4, 22, 6, .14);
    // 앞가슴등판: 넓고 납작, 가운데 세로선, 뒷모서리
    s += P('M52 84 C54 70 72 64 100 64 C128 64 146 70 148 84 L146 110 C130 114 70 114 54 110 Z', 'url(#pr)') + L('M100 68 L100 110', 1.4, dark(a, .45), 'opacity=".7"') + SHINE(76, 80, 12, 5, -10, .22) + SHINE(124, 80, 8, 4, 10, .12);
    if (o.irid) s += P(ely, 'url(#ir)') + P(mirror(ely), 'url(#ir)') + P('M56 86 C70 72 130 72 144 86 L142 110 C130 114 70 114 58 110 Z', 'url(#ir)'); // 무지개빛 덧칠
    if (o.spots) o.spots.forEach(([x, y, r]) => { s += C(x, y, r, '#15121A'); });
    // 머리: 넓고 납작, 겹눈 + 눈 가장자리 돌기
    s += P(`M${100 - hw} 62 C${100 - hw} 48 ${100 - hw + 12} 42 100 42 C${100 + hw - 12} 42 ${100 + hw} 48 ${100 + hw} 62 L${100 + hw - 2} 80 C${100 + hw - 16} 84 ${100 - hw + 16} 84 ${100 - hw + 2} 80 Z`, 'url(#hd)') + L(`M${100 - hw + 6} 56 L${100 - hw + 2} 48 M${100 + hw - 6} 56 L${100 + hw - 2} 48`, 2, OL);
    s += ceye(100 - hw + 8, 66, 4, 6, '#15121A', -10) + ceye(100 + hw - 8, 66, 4, 6, '#15121A', 10);
    // 큰턱 + 더듬이(꺾임, 빗살 곤봉)
    s += stagJaw(jaw, a);
    s += lamellate(100 - hw + 14, 48, -14, -10, col) + lamellate(100 + hw - 14, 48, 14, -10, col);
    if (o.scale) s = `<g transform="translate(100 200) scale(${o.scale}) translate(-100 -200)">${s}</g>`; // 턱이 긴 종은 발끝을 기준으로 줄여 그림 안에 담는다
    const ir = o.irid ? `<linearGradient id="ir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.irid}" stop-opacity=".6"/><stop offset=".55" stop-color="${o.irid}" stop-opacity="0"/><stop offset="1" stop-color="#F5D76E" stop-opacity=".35"/></linearGradient>` : '';
    return wrap(G('el', dark(a, 1.05), b, .4, .3) + G('pr', dark(a, .95), dark(a, .4)) + G('hd', dark(a, .9), dark(a, .45)) + ir, s, o.shift == null ? 0 : o.shift);
  },
  // ====== 전용 삽화: 장수풍뎅이 (위에서 본 모습) ======
  rhinoTop: o => {
    const a = o.a || '#5A2E14', b = dark(a, .35), col = dark(a, .8), male = o.horn !== 'none';
    let s = '';
    s += leg([[68, 112], [44, 96], [28, 114], [20, 134]], col, 6) + leg([[132, 112], [156, 96], [172, 114], [180, 134]], col, 6) + spines(44, 96, 28, 114, 3, -4.5) + spines(156, 96, 172, 114, 3, 4.5);
    s += leg([[60, 142], [34, 146], [22, 168], [18, 184]], col, 5.5) + leg([[140, 142], [166, 146], [178, 168], [182, 184]], col, 5.5) + L('M34 146 l-6 -5 M166 146 l6 -5', 2.5, OL);
    s += leg([[66, 168], [42, 186], [36, 198], [32, 200]], col, 5.5) + leg([[134, 168], [158, 186], [164, 198], [168, 200]], col, 5.5);
    // 딱지날개: 둥글고 볼록, 광택 (암컷은 잔털)
    const ely = 'M100 130 C58 130 50 150 52 168 C54 188 74 198 100 200 Z';
    s += P(ely, 'url(#el)') + P(mirror(ely), 'url(#el)') + P('M95 130 L105 130 L100 140 Z', b) + L('M100 130 L100 198', 1.6, dark(a, .4));
    if (!male) s += `<path d="${ely}" fill="url(#hr)"/><path d="${mirror(ely)}" fill="url(#hr)"/>`;
    for (let i = 1; i <= 3; i++) { const x = 100 - i * 12; s += L(`M${x} ${134 + i * 3} C${x - 3} 160 ${x} 180 ${100 - i * 7} 197`, .9, dark(a, .5), 'opacity=".4"') + L(mirror(`M${x} ${134 + i * 3} C${x - 3} 160 ${x} 180 ${100 - i * 7} 197`), .9, dark(a, .5), 'opacity=".4"'); }
    s += SHINE(78, 156, 9, 22, -6, male ? .32 : .18) + SHINE(124, 160, 5, 18, 6, .14);
    // 앞가슴등판: 크고 볼록, 수컷은 앞쪽 가운데 가슴뿔(끝이 둘로 갈라짐)
    s += P('M48 100 C50 80 72 70 100 70 C128 70 150 80 152 100 L150 128 C130 132 70 132 50 128 Z', 'url(#pr)') + SHINE(74, 92, 14, 6, -12, .25);
    if (male) s += P('M92 74 C92 60 96 50 100 44 C104 50 108 60 108 74 Z', dark(a, .7)) + L('M100 44 L97 50 M100 44 L103 50', 1.4, OL);
    // 머리 + 머리뿔: 몸 길이의 절반 가까이 앞으로 뻗고 끝이 Y자로 갈라지며 각 가지가 다시 둘로 나뉨
    s += P('M80 72 C80 60 90 54 100 54 C110 54 120 60 120 72 Z', 'url(#hd)');
    if (male) {
      s += P('M93 58 C90 42 91 26 95 16 L80 8 L83 2 L97 9 L100 4 L103 9 L117 2 L120 8 L105 16 C109 26 110 42 107 58 Z', 'url(#hn)') + L('M100 14 L100 56', 1.2, dark(a, .4), 'opacity=".6"') + L('M83 2 L86 6 M117 2 L114 6', 1.2, OL) + SHINE(96, 34, 2, 12, 0, .25);
    } else s += P('M92 56 C94 50 106 50 108 56 Z', dark(a, .6));
    s += ceye(84, 68, 4, 5, '#15121A', -10) + ceye(116, 68, 4, 5, '#15121A', 10);
    s += lamellate(86, 64, -12, -8, col) + lamellate(114, 64, 12, -8, col);
    return wrap(G('el', dark(a, 1.05), b, .4, .3) + G('pr', dark(a, .95), dark(a, .4)) + G('hd', dark(a, .9), dark(a, .45)) + G('hn', dark(a, .85), dark(a, .45), .3, .2), s);
  },

});

// ====== 바다 생물 틀 ======
Object.assign(T, {
  // 게 (위) — bigClaw: 한쪽 집게가 큼(농게), shell: 소라 껍데기(소라게)
  crab: o => {
    const a = o.a || '#B85C38', b = dark(a, .5), col = dark(a, .85);
    let s = '';
    const legsL = [[[66, 110], [36, 92], [20, 104], [10, 120]], [[62, 120], [30, 116], [14, 134], [6, 150]], [[62, 132], [32, 140], [18, 162], [12, 178]], [[68, 142], [44, 162], [34, 184], [30, 198]]];
    legsL.forEach(pts => { s += leg(pts, col, 4.5) + leg(pts.map(([x, y]) => [200 - x, y]), col, 4.5); });
    if (o.shell) s += C(100, 150, 42, 'url(#shl)', `stroke="${OL}" stroke-width="2"`) + L('M142 150 C142 128 124 112 102 114 C82 116 70 132 72 150 C74 166 88 178 104 176 C116 174 126 164 124 150 C122 140 112 136 104 138', 2.2, dark(o.shellC || '#C89060', .55)) + SHINE(86, 134, 10, 6);
    // 등딱지: 옆으로 넓은 육각형에 가까운 모양
    s += P(o.shell ? 'M60 112 C66 90 134 90 140 112 C146 126 136 140 100 142 C64 140 54 126 60 112 Z' : 'M56 108 C62 80 138 80 144 108 C150 126 138 148 100 150 C62 148 50 126 56 108 Z', 'url(#cb)') + L('M76 100 Q100 94 124 100', 1.2, dark(a, .5), 'opacity=".5"') + L('M70 116 Q100 110 130 116', 1.2, dark(a, .5), 'opacity=".5"') + SHINE(80, 100, 10, 5, -10, .28);
    // 눈자루 + 겹눈
    s += L('M88 86 L86 74', 3, OL) + L('M112 86 L114 74', 3, OL) + ceye(86, 72, 4, 4.5, '#15121A') + ceye(114, 72, 4, 4.5, '#15121A');
    // 집게발
    const claw = (x, big, flip) => { const k = big ? 1.5 : 1, f = flip ? -1 : 1; return P(`M${x} 100 C${x - 14 * f} ${92 - 10 * k} ${x - 26 * f} ${84 - 10 * k} ${x - 34 * f} ${66 - 14 * k} L${x - 22 * f} ${62 - 12 * k} C${x - 20 * f} ${74 - 8 * k} ${x - 12 * f} ${84 - 6 * k} ${x - 2 * f} 94 Z`, dark(a, 1.05)) + P(`M${x - 34 * f} ${66 - 14 * k} C${x - 42 * f} ${52 - 16 * k} ${x - 30 * f} ${40 - 18 * k} ${x - 20 * f} ${50 - 14 * k} L${x - 22 * f} ${62 - 12 * k} Z`, dark(a, .95)) + P(`M${x - 34 * f} ${66 - 14 * k} C${x - 48 * f} ${62 - 12 * k} ${x - 46 * f} ${44 - 14 * k} ${x - 36 * f} ${42 - 16 * k} L${x - 30 * f} ${48 - 14 * k} C${x - 36 * f} ${52 - 12 * k} ${x - 38 * f} ${60 - 10 * k} ${x - 32 * f} ${64 - 12 * k} Z`, dark(a, .8)); };
    s += claw(74, o.bigClaw, false) + claw(126, false, true);
    return wrap(G('cb', a, b) + G('shl', o.shellC || '#C89060', dark(o.shellC || '#C89060', .55)), s);
  },
  // 불가사리 (위)
  starfish: o => {
    const a = o.a || '#E07A3A', b = dark(a, .55);
    let d = ''; for (let i = 0; i < 5; i++) { const ang = -Math.PI / 2 + i * Math.PI * 2 / 5, ang2 = ang + Math.PI / 5; const tx = 100 + Math.cos(ang) * 86, ty = 108 + Math.sin(ang) * 86, ix = 100 + Math.cos(ang2) * 30, iy = 108 + Math.sin(ang2) * 30; d += (i ? 'L' : 'M') + `${tx.toFixed(1)} ${ty.toFixed(1)} Q${(100 + Math.cos(ang2) * 40).toFixed(1)} ${(108 + Math.sin(ang2) * 40).toFixed(1)} ${ix.toFixed(1)} ${iy.toFixed(1)} `; }
    let s = P(d + 'Z', 'url(#sf)');
    for (let i = 0; i < 5; i++) { const ang = -Math.PI / 2 + i * Math.PI * 2 / 5; for (let k = 1; k <= 5; k++) { const r = 14 + k * 13; s += C(100 + Math.cos(ang) * r, 108 + Math.sin(ang) * r, 4 - k * .4, dark(a, 1.25), 'opacity=".9"'); s += C(100 + Math.cos(ang + .12) * (r - 6), 108 + Math.sin(ang + .12) * (r - 6), 2, dark(a, .7), 'opacity=".6"') + C(100 + Math.cos(ang - .12) * (r - 6), 108 + Math.sin(ang - .12) * (r - 6), 2, dark(a, .7), 'opacity=".6"'); } }
    s += C(100, 108, 7, dark(a, 1.2), `stroke="${OL}" stroke-width="1.2"`) + SHINE(86, 92, 8, 5, -30, .25);
    return wrap(G('sf', a, b, .4, .35), s);
  },
  // 따개비 (바위에 붙은 모습)
  barnacle: o => {
    const a = o.a || '#C9C2B2', b = dark(a, .6);
    let s = P('M20 160 C40 150 70 146 100 146 C130 146 160 150 180 160 C170 176 130 184 100 184 C70 184 30 176 20 160 Z', '#6E6A66') + SHINE(60, 158, 14, 4, -5, .15);
    const cone = (cx, cy, r, h) => { let c = P(`M${cx - r} ${cy} C${cx - r * .6} ${cy - h} ${cx + r * .6} ${cy - h} ${cx + r} ${cy} Z`, 'url(#bn)'); for (let i = 0; i < 6; i++) { const k = (i + .5) / 6, x = cx - r + 2 * r * k; c += L(`M${x} ${cy} L${cx + (x - cx) * .35} ${cy - h * .9}`, 1.2, b, 'opacity=".6"'); } c += P(`M${cx - r * .3} ${cy - h * .82} C${cx - r * .1} ${cy - h * .95} ${cx + r * .1} ${cy - h * .95} ${cx + r * .3} ${cy - h * .82} C${cx + r * .1} ${cy - h * .72} ${cx - r * .1} ${cy - h * .72} ${cx - r * .3} ${cy - h * .82} Z`, '#3A3A44', 'stroke-width="1.2"'); return c; };
    s += cone(60, 156, 22, 44) + cone(140, 158, 20, 40) + cone(100, 150, 30, 64) + cone(90, 172, 12, 22);
    return wrap(G('bn', a, b, .4, .3), s);
  },
});

// ====== 심해·땅속 생물 틀 ======
Object.assign(T, {
  jellyfish: o => {
    const a = o.a || '#9FD8FF', b = dark(a, .7);
    let s = '';
    for (let i = 0; i < 7; i++) { const x = 58 + i * 14, len = 70 + ((i * 37) % 40), sw = WAVE() * 8 * (i % 2 ? 1 : -1); s += L(`M${x} 118 C${x - 8 + sw} ${118 + len * .4} ${x + 10 - sw} ${118 + len * .7} ${x - 2 + sw} ${118 + len}`, 2.2, a, 'opacity=".8"'); }
    for (let i = 0; i < 4; i++) { const x = 76 + i * 16; s += L(`M${x} 120 C${x - 12} 150 ${x + 12} 170 ${x} 196`, 5, dark(a, .9), 'opacity=".6"'); }
    const k = 1 + WAVE() * .07;
    s += P(`M${100 - 70 * k} 112 C${100 - 70 * k} ${112 - 62 / k} ${100 + 70 * k} ${112 - 62 / k} ${100 + 70 * k} 112 C140 124 60 124 ${100 - 70 * k} 112 Z`, 'url(#jf)', 'fill-opacity=".85"') + P('M44 108 C44 70 156 70 156 108 C130 102 70 102 44 108 Z', '#fff', 'fill-opacity=".18" stroke="none"');
    for (let i = 0; i < 5; i++) s += L(`M${52 + i * 24} 112 C${54 + i * 24} 90 ${58 + i * 24} 80 ${62 + i * 24} 70`, 1.2, '#fff', 'opacity=".5"');
    s += SHINE(70, 76, 18, 8, -20, .45);
    return wrap(G('jf', a, b, .45, .35), s);
  },
  anglerfish: o => {
    const a = o.a || '#3A3A50', b = dark(a, .45);
    let s = L('M96 70 C80 40 60 30 50 44', 3.5, OL) + L('M96 70 C80 40 60 30 50 44', 2, dark(a, 1.3)) + `<circle cx="48" cy="48" r="12" fill="url(#gl)" opacity=".8"/>` + C(48, 48, 5, '#FFF59D', `stroke="${OL}" stroke-width="1.5"`);
    s += P('M170 110 C150 60 60 60 34 104 C30 110 30 118 34 124 C60 170 150 170 170 120 L196 100 L190 128 L172 118 Z', 'url(#af)');
    s += P('M100 68 C90 50 80 54 84 70 Z', dark(a, .9)) + P('M120 70 C112 48 100 50 106 72 Z', dark(a, .9)) + P('M110 158 C100 180 90 176 94 160 Z', dark(a, .9));
    s += P('M34 116 C60 108 100 108 130 118 C100 132 60 136 34 124 Z', dark(a, .6)); for (let i = 0; i < 8; i++) s += P(`M${44 + i * 11} 112 L${48 + i * 11} 124 L${52 + i * 11} 112 Z`, '#F6F0E0', 'stroke-width="1"') + P(`M${50 + i * 11} 130 L${54 + i * 11} 118 L${58 + i * 11} 130 Z`, '#F6F0E0', 'stroke-width="1"');
    s += ceye(80, 90, 11, 11, '#C8D8FF') + C(82, 92, 5, '#15121A') + SHINE(120, 86, 20, 8, -10, .18);
    return wrap(G('af', a, b, .4, .35) + G('gl', '#FFF59D', '#FFB300', .5, .5), s);
  },
  squid: o => {
    const a = o.a || '#E07A6A', b = dark(a, .6);
    let s = '';
    for (let i = 0; i < 8; i++) { const x = 72 + i * 8; s += L(`M${x} 120 C${x - 10 + i * 2} 150 ${x + 6 - i * 2} 170 ${x - 4 + i} 192`, 4, dark(a, .9)); }
    s += L('M66 120 C40 150 36 180 30 196', 5, dark(a, .85)) + L('M134 120 C160 150 164 180 170 196', 5, dark(a, .85)) + P('M30 196 C24 186 36 182 36 194 Z', dark(a, .85)) + P('M170 196 C176 186 164 182 164 194 Z', dark(a, .85));
    s += P('M100 4 C128 30 134 80 130 118 C120 128 80 128 70 118 C66 80 72 30 100 4 Z', 'url(#sq)') + P('M100 20 C120 40 126 60 124 70 C110 56 90 56 76 70 C74 60 80 40 100 20 Z', dark(a, .85), 'stroke-width="1.2"');
    for (let i = 0; i < 12; i++) s += C(84 + (i * 23) % 36, 50 + (i * 17) % 60, 2, dark(a, .55), 'opacity=".6"');
    s += ceye(78, 104, 9, 9, '#C8D8FF') + ceye(122, 104, 9, 9, '#C8D8FF') + C(80, 106, 4, '#15121A') + C(124, 106, 4, '#15121A') + SHINE(88, 50, 6, 24, 0, .3);
    return wrap(G('sq', a, b, .4, .3), s);
  },
  shrimp: o => {
    const a = o.a || '#E9A0A0', b = dark(a, .65), col = dark(a, .85);
    let s = antenna('M150 70 C170 50 190 36 198 20', col, 1.4) + antenna('M152 76 C180 70 196 72 200 80', col, 1.4);
    for (let i = 0; i < 5; i++) s += L(`M${110 - i * 14} 118 C${106 - i * 14} 140 ${100 - i * 14} 150 ${96 - i * 14} 160`, 3, col);
    s += P('M150 60 C176 70 176 110 150 126 C120 134 90 130 60 140 C44 146 36 160 30 176 L24 170 C28 150 36 136 50 124 C70 110 100 106 120 100 C136 96 140 80 150 60 Z', 'url(#sh2)');
    for (let i = 0; i < 6; i++) { const x = 130 - i * 16, y = 108 + i * 6; s += L(`M${x} ${y - 10} Q${x - 6} ${y} ${x - 4} ${y + 12}`, 1.4, b, 'opacity=".6"'); }
    s += P('M30 176 C20 170 14 178 20 186 L34 182 Z', dark(a, .9)) + P('M24 170 C14 164 8 172 14 180 L28 178 Z', dark(a, .9));
    s += P('M150 60 C160 54 170 60 168 72 C160 70 154 66 150 60 Z', dark(a, .8)) + ceye(160, 66, 5, 5, '#15121A') + L('M156 80 L170 96 M160 82 L176 92', 2, col);
    return wrap(G('sh2', a, b, .4, .3), s);
  },
  grub: o => {
    const a = o.a || '#F3E7C3', b = dark(a, .7), col = dark(a, .6);
    let s = '';
    const pts = []; const sq2 = 1 + WAVE() * .06; for (let i = 0; i < 9; i++) { const ang = -1.2 + i * (.42 * sq2); pts.push([110 + Math.cos(ang) * 56 / sq2, 100 + Math.sin(ang) * 56]); }
    for (let i = pts.length - 1; i >= 0; i--) { const [x, y] = pts[i]; s += C(x, y, 20 - (i > 6 ? (i - 6) * 3 : 0), 'url(#gb)', `stroke="${OL}" stroke-width="2"`); if (i < 7) s += C(x + 8, y - 6, 2, '#8A6A4A', 'opacity=".8"'); }
    s += leg([[pts[0][0] + 6, pts[0][1] + 14], [pts[0][0] + 2, pts[0][1] + 28]], col, 3) + leg([[pts[1][0] + 10, pts[1][1] + 10], [pts[1][0] + 12, pts[1][1] + 26]], col, 3) + leg([[pts[2][0] + 10, pts[2][1] + 4], [pts[2][0] + 18, pts[2][1] + 18]], col, 3);
    s += C(pts[0][0] - 12, pts[0][1] - 10, 15, '#A86E3A', `stroke="${OL}" stroke-width="2"`) + L(`M${pts[0][0] - 18} ${pts[0][1] - 2} l-6 8 M${pts[0][0] - 8} ${pts[0][1] + 2} l-2 9`, 2.5, OL) + C(pts[0][0] - 18, pts[0][1] - 14, 2, OL) + SHINE(pts[4][0] - 6, pts[4][1] - 8, 7, 4, -20, .3);
    return wrap(G('gb', a, b, .4, .3), s);
  },
  nymph: o => {
    const a = o.a || '#8A6A4A', b = dark(a, .5), col = dark(a, .8);
    let s = leg([[72, 92], [40, 76], [26, 86], [20, 100]], col, 7) + spines(40, 76, 26, 86, 3, 4) + leg([[128, 92], [160, 76], [174, 86], [180, 100]], col, 7) + spines(160, 76, 174, 86, 3, -4);
    s += leg([[70, 120], [40, 128], [26, 148]], col, 4) + leg([[130, 120], [160, 128], [174, 148]], col, 4) + leg([[74, 140], [50, 162], [40, 184]], col, 4) + leg([[126, 140], [150, 162], [160, 184]], col, 4);
    s += E(100, 128, 36, 48, 'url(#ny)') + segs(100, 100, 100, 176, 7, dark(a, .45), 30) + P('M64 92 C64 70 80 62 100 62 C120 62 136 70 136 92 C124 100 76 100 64 92 Z', dark(a, .9)) + P('M70 66 C70 50 84 44 100 44 C116 44 130 50 130 66 C120 72 80 72 70 66 Z', dark(a, .8));
    s += ceye(76, 58, 6, 6, '#2A2230') + ceye(124, 58, 6, 6, '#2A2230') + L('M100 70 L100 94', 2, b) + P('M86 104 C92 96 108 96 114 104 L112 114 C104 108 96 108 88 114 Z', dark(a, .75), 'stroke-width="1.2"') + SHINE(84, 116, 7, 16, -8, .22);
    return wrap(G('ny', a, b), s);
  },
  antlion_larva: o => {
    const a = o.a || '#9A8A6A', b = dark(a, .5), col = dark(a, .8);
    let s = leg([[80, 100], [56, 90], [44, 102]], col, 3.5) + leg([[120, 100], [144, 90], [156, 102]], col, 3.5) + leg([[76, 116], [48, 124], [38, 140]], col, 3.5) + leg([[124, 116], [152, 124], [162, 140]], col, 3.5) + leg([[80, 134], [58, 156], [52, 172]], col, 3.5) + leg([[120, 134], [142, 156], [148, 172]], col, 3.5);
    s += E(100, 130, 46, 50, 'url(#al)') + `<ellipse cx="100" cy="130" rx="46" ry="50" fill="url(#hr)"/>` + hairs(100, 130, 48, 30, dark(a, .6)) + segs(100, 92, 100, 176, 6, dark(a, .45), 40);
    s += P('M72 92 C72 72 86 64 100 64 C114 64 128 72 128 92 C118 100 82 100 72 92 Z', dark(a, .85)) + P('M80 66 C82 50 86 36 70 10 C76 8 82 14 86 26 C90 40 92 54 94 64 Z', dark(a, .5)) + P(mirror('M80 66 C82 50 86 36 70 10 C76 8 82 14 86 26 C90 40 92 54 94 64 Z'), dark(a, .5)) + L('M78 34 l6 2 M82 46 l6 2 M122 34 l-6 2 M118 46 l-6 2', 1.5);
    s += ceye(84, 78, 3.5, 3.5, '#15121A') + ceye(116, 78, 3.5, 3.5, '#15121A') + SHINE(84, 116, 8, 14, -8, .22);
    return wrap(G('al', a, b), s);
  },
  springtail: o => {
    const a = o.a || '#8A9AB0', b = dark(a, .55), col = dark(a, .8);
    let s = L('M60 150 C40 170 30 180 24 192', 4, OL) + L('M60 150 C40 170 30 180 24 192', 2.2, dark(a, 1.1)) + L('M24 192 L16 198 M24 192 L30 200', 2, OL);
    s += leg([[90, 128], [76, 146], [64, 156]], col, 3) + leg([[112, 124], [112, 148], [100, 162]], col, 3) + leg([[132, 112], [146, 136], [142, 154]], col, 3);
    s += P('M56 146 C70 112 110 96 150 92 C166 90 176 98 172 108 C150 124 110 138 62 152 Z', 'url(#sp2)') + segs(70, 140, 150, 100, 6, dark(a, .45), 6);
    s += E(164, 100, 14, 12, dark(a, .9)) + ceye(170, 96, 4, 4, '#15121A') + antenna('M174 90 C182 76 190 70 196 62', col, 1.4) + antenna('M176 94 C186 90 192 90 198 92', col, 1.4) + SHINE(100, 118, 18, 5, -20, .3);
    return wrap(G('sp2', a, b), s);
  },
  mole: o => {
    const a = o.a || '#4A3A3A', b = dark(a, .5);
    let s = P('M40 110 C60 70 140 66 170 104 C180 118 178 142 164 154 C130 170 70 168 40 148 C28 138 30 122 40 110 Z', 'url(#ml)') + `<path d="M40 110 C60 70 140 66 170 104 C180 118 178 142 164 154 C130 170 70 168 40 148 C28 138 30 122 40 110 Z" fill="url(#hr)"/>`;
    s += P('M166 112 C180 110 194 118 194 128 C188 134 176 132 168 126 Z', '#E8A0A0') + C(190, 126, 3, '#3A2A2A') + L('M178 118 L196 108 M180 126 L200 124 M178 132 L196 140', 1.2, '#2A1E1E');
    s += C(160, 108, 2.5, '#15121A') + P('M110 150 C100 162 80 164 72 176 C86 182 104 176 112 168 Z', '#E8B8A8') + L('M78 176 l-4 6 M86 178 l-2 7 M94 176 l0 8 M102 174 l2 7', 2, OL) + P('M138 152 C136 166 124 170 118 180 C132 184 146 178 150 166 Z', '#E8B8A8') + L('M120 180 l-2 6 M128 182 l0 7 M136 180 l2 7 M144 176 l3 6', 2, OL);
    s += L('M40 128 C30 126 22 130 18 138', 3, dark(a, .9)) + SHINE(90, 94, 22, 8, -10, .18);
    return wrap(G('ml', a, b, .4, .3), s);
  },
});

// ====== 바위틈 생물 틀 ======
Object.assign(T, {
  silverfish: o => { // 좀 (옆)
    const a = o.a || '#B8BCC8', b = dark(a, .55), col = dark(a, .7);
    let s = antenna('M160 92 C178 70 192 50 200 30', col, 1.4) + antenna('M164 98 C186 90 196 92 200 96', col, 1.4);
    s += L('M40 118 C26 130 14 146 6 166 M40 120 C30 140 26 160 24 180 M42 122 C40 142 44 160 52 176', 1.6, col);
    s += leg([[90, 128], [76, 146], [62, 156]], col, 2.6) + leg([[112, 124], [112, 148], [100, 162]], col, 2.6) + leg([[134, 116], [146, 138], [142, 156]], col, 2.6);
    s += P('M40 118 C70 104 120 92 160 90 C176 90 180 100 170 108 C140 120 90 136 44 126 Z', 'url(#sf2)');
    for (let i = 0; i < 9; i++) { const k = i / 9, x = 50 + 110 * k; s += L(`M${x} ${126 - 24 * k} L${x + 2} ${112 - 22 * k}`, 1.2, b, 'opacity=".5"'); }
    s += SHINE(100, 108, 30, 4, -8, .45) + E(164, 98, 12, 9, dark(a, .9)) + ceye(170, 95, 3.5, 3.5, '#15121A');
    return wrap(G('sf2', dark(a, 1.05), b), s);
  },
  scorpion: o => { // 전갈 (위)
    const a = o.a || '#B88A3A', b = dark(a, .5), col = dark(a, .8);
    let s = '';
    [[[88, 96], [60, 84], [44, 98], [36, 116]], [[86, 106], [52, 108], [36, 128], [30, 146]], [[86, 116], [54, 128], [40, 150], [34, 168]], [[90, 126], [62, 146], [52, 170], [48, 186]]].forEach(pts => { s += leg(pts, col, 4) + leg(pts.map(([x, y]) => [200 - x, y]), col, 4); });
    // 꼬리: 마디 5개가 위로 휘어 독침
    const tail = [[100, 150], [100, 170], [112, 184], [130, 184], [142, 168], [140, 148]];
    for (let i = 0; i < tail.length - 1; i++) { const [x1, y1] = tail[i], [x2, y2] = tail[i + 1]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${OL}" stroke-width="${13 - i}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${dark(a, 1 - i * .06)}" stroke-width="${10 - i}" stroke-linecap="round"/>`; }
    s += P('M140 148 C146 138 142 128 134 126 C136 134 136 142 140 148 Z', dark(a, .5)) + P('M134 126 L130 118 L138 124 Z', '#15121A');
    s += E(100, 118, 22, 36, 'url(#sc)') + segs(100, 90, 100, 150, 7, dark(a, .45), 16) + P('M80 92 C80 72 120 72 120 92 C112 100 88 100 80 92 Z', dark(a, .9)) + ceye(94, 84, 3, 3, '#15121A') + ceye(106, 84, 3, 3, '#15121A') + C(100, 78, 1.6, '#15121A');
    // 집게 (더듬이다리)
    for (const d of [-1, 1]) { const x = 100 + d * 22; s += leg([[100 + d * 12, 92], [x + d * 12, 72], [x + d * 24, 56]], col, 6) + P(`M${x + d * 24} 56 C${x + d * 36} 40 ${x + d * 40} 28 ${x + d * 30} 22 L${x + d * 22} 30 C${x + d * 26} 38 ${x + d * 24} 46 ${x + d * 20} 52 Z`, dark(a, .95)) + P(`M${x + d * 24} 56 C${x + d * 12} 44 ${x + d * 12} 30 ${x + d * 20} 24 L${x + d * 24} 30 C${x + d * 20} 38 ${x + d * 22} 46 ${x + d * 28} 52 Z`, dark(a, .8)); }
    return wrap(G('sc', a, b), s);
  },
  slug: o => { // 민달팽이 (옆)
    const a = o.a || '#8A7A5A', b = dark(a, .55);
    const w = WAVE() * 8;
    let s = P(`M${20 + w} 150 C${30 + w} 118 70 104 120 106 C156 108 178 120 186 134 C190 142 184 150 170 152 C120 160 60 160 ${20 + w} 154 Z`, 'url(#sl)') + P('M80 118 C100 100 150 100 170 118 C150 112 100 112 80 118 Z', dark(a, .85), 'stroke-width="1.4"');
    for (let i = 0; i < 10; i++) { const x = 30 + i * 14; s += L(`M${x} ${150 - Math.sin(i / 10 * Math.PI) * 34} l0 10`, 1.2, b, 'opacity=".5"'); }
    s += C(150, 128, 4, dark(a, .6), 'opacity=".8"') + L('M172 128 L180 108 M178 132 L190 118', 3, dark(a, .8)) + C(180, 106, 4, dark(a, 1.1), `stroke="${OL}" stroke-width="2"`) + C(190, 116, 4, dark(a, 1.1), `stroke="${OL}" stroke-width="2"`) + C(181, 105, 1.8, OL) + C(191, 115, 1.8, OL) + L('M170 140 L160 146 M172 144 L164 150', 2, dark(a, .8)) + SHINE(100, 118, 26, 5, -8, .3);
    return wrap(G('sl', a, b), s);
  },
  eel: o => { // 펠리컨장어 (옆) — 펠리컨 부리 같은 커다란 주머니 입을 벌린 모습, 가늘고 긴 꼬리 끝의 빛 기관
    const a = o.a || '#23202E', b = dark(a, .5), w = WAVE() * 6;
    const tail = `M122 100 C96 98 74 ${110 + w} 54 ${106 - w} C40 ${102 - w} 26 ${116 + w} 14 110`;
    let s = L(tail, 9, OL) + L(tail, 6, a);
    s += `<circle cx="14" cy="110" r="12" fill="url(#eg)" opacity=".85"/>` + C(14, 110, 4.5, '#FF8A9A', `stroke="${OL}" stroke-width="1.5"`);
    // 입 안쪽 (크게 벌린 입)
    s += P('M196 84 C170 92 146 98 124 98 L124 112 C150 112 174 108 192 104 Z', '#6A2236', 'stroke-width="1.5"');
    // 아래턱 주머니 (펠리컨 부리처럼 늘어진 큰 주머니)
    s += P('M192 104 C184 134 156 160 122 152 C106 148 104 124 124 112 C150 112 174 108 192 104 Z', 'url(#ep)');
    s += L('M190 106 C180 126 160 146 134 148', 1.2, dark(a, 1.8), 'opacity=".45"');
    // 머리·몸통과 위턱
    s += P('M196 84 C186 72 168 62 148 64 C130 66 118 80 116 92 C116 98 120 100 124 98 C146 98 170 92 196 84 Z', 'url(#ee)');
    s += L('M196 84 C170 92 146 98 124 98', 2, dark(a, 1.8), 'opacity=".5"');
    s += L(`M118 86 C100 88 86 ${94 + w * .5} 66 ${98 - w * .5}`, 1.5, dark(a, 1.6), 'opacity=".6"');
    s += ceye(184, 78, 3.6, 3.6, '#CFE3FF') + C(185, 78, 1.7, '#15121A') + SHINE(150, 72, 20, 4, -8, .18);
    return wrap(G('ee', a, b, .4, .3) + G('ep', dark(a, .9), b, .4, .3) + G('eg', '#FFB0C0', '#FF3A6A', .5, .5), s);
  },
  cloud: o => { // 구름 (정면) — 귀여운 얼굴이 있다 (kind: puffy|tall|wispy|flock|flat|lens|trail, rain·snow·bolt·glow·angry)
    const a = o.a || '#FFFFFF', b = o.b || dark(a, .72), f = WAVE() * 3, kind = o.kind || 'puffy';
    const gen = ex => { // 같은 모양을 두 번 그려 바깥 윤곽만 남긴다 (1차: 굵은 선, 2차: 면)
      let g = '';
      if (kind === 'wispy') { for (const [x, y, w, h] of [[16, 70, 150, 16], [40, 104, 146, 20], [22, 140, 120, 14]]) g += P(`M${x} ${y} C${x + w * .25} ${y - h + f} ${x + w * .6} ${y - h * .6 - f} ${x + w} ${y - h * 1.2} C${x + w * .7} ${y + h * .2 - f} ${x + w * .35} ${y + h * .9 + f} ${x} ${y} Z`, a, ex); }
      else if (kind === 'flock') { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 40 + c * 40 + (r % 2) * 20 - (r === 1 ? 10 : 0), y = 74 + r * 30 + ((c + r) % 2 ? f : -f); if (r === 1 && c === 3) continue; g += C(x, y, 22, a, ex); } }
      else if (kind === 'flat') { g += P(`M18 108 C18 80 60 ${76 + f} 100 84 C140 ${76 - f} 182 80 182 108 C182 136 140 ${140 - f} 100 132 C60 ${140 + f} 18 136 18 108 Z`, a, ex); }
      else if (kind === 'lens') { g += E(100, 104 + f, 82, 20, a, ex) + E(100, 90 + f, 50, 18, a, ex); }
      else if (kind === 'trail') { g += P(`M12 ${112 + f} L182 ${90 - f} L182 ${104 - f} L12 ${126 + f} Z`, a, ex); }
      else { const ps = kind === 'tall' ? [[100, 56, 32], [68, 80, 28], [132, 80, 28], [48, 116, 28], [152, 116, 28], [100, 98, 40], [78, 142, 32], [122, 142, 32], [100, 150, 34]] : [[58, 112, 30], [142, 112, 30], [100, 86, 42], [78, 134, 32], [122, 134, 32], [100, 130, 36]]; for (const [x, y, r] of ps) g += C(x, y + (x < 100 ? f : -f), r, a, ex); }
      return g;
    };
    let s = '';
    if (o.glow) s += E(100, 108, 96, 70, '#9FD8FF', 'opacity=".35" stroke="none"') + E(100, 108, 80, 56, '#CFF0FF', 'opacity=".35" stroke="none"');
    if (o.bolt) s += P('M108 132 L92 160 L104 158 L94 190 L120 152 L106 154 L118 132 Z', '#FFD54A', `stroke="${dark('#FFD54A', .7)}" stroke-width="2"`);
    if (o.rain) for (let i = 0; i < 6; i++) { const x = 44 + i * 22, y = 150 + (i % 2) * 14 + WAVE() * 6; s += L(`M${x} ${y} L${x - 4} ${y + 14}`, 4, '#5FB8F0'); }
    if (o.snow) for (let i = 0; i < 6; i++) { const x = 42 + i * 23, y = 154 + (i % 2) * 14 + WAVE() * 5; s += C(x, y, 4, '#FFFFFF', 'stroke="#BFD8F0" stroke-width="1.5"') + L(`M${x - 5} ${y} L${x + 5} ${y} M${x} ${y - 5} L${x} ${y + 5}`, 1.2, '#BFD8F0'); }
    s += gen(`stroke="${b}" stroke-width="7"`) + gen('stroke="none"');
    // 아래쪽 그늘
    if (kind !== 'trail' && kind !== 'wispy') s += (kind === 'flat' ? E(100, 126, 60, 8, b, 'opacity=".28" stroke="none"') : kind === 'lens' ? E(100, 114, 60, 8, b, 'opacity=".28" stroke="none"') : E(100, 150 + (kind === 'tall' ? 14 : 0), 44, 10, b, 'opacity=".28" stroke="none"'));
    if (kind === 'trail') s += P('M156 70 L190 84 L178 90 L182 102 L172 97 L154 103 L162 88 Z', '#EEF2F6', 'stroke-width="1.5"') + L('M160 86 L176 92', 1.2, '#6A7A8A'); // 작은 비행기
    // 얼굴
    const fy = kind === 'tall' ? 100 : kind === 'flat' ? 104 : kind === 'lens' ? 92 : kind === 'flock' ? 106 : kind === 'wispy' ? 98 : 110;
    if (kind !== 'trail' && kind !== 'wispy') {
      const ink = '#2A2A3A';
      if (o.angry) s += L(`M78 ${fy - 14} L92 ${fy - 8} M122 ${fy - 14} L108 ${fy - 8}`, 3, ink);
      if (o.sleepy) s += L(`M80 ${fy} Q86 ${fy + 5} 92 ${fy} M108 ${fy} Q114 ${fy + 5} 120 ${fy}`, 3, ink);
      else s += C(86, fy, 5, ink) + C(114, fy, 5, ink) + C(88, fy - 2, 1.8, '#fff') + C(116, fy - 2, 1.8, '#fff');
      s += o.angry ? L(`M90 ${fy + 16} Q100 ${fy + 10} 110 ${fy + 16}`, 2.5, ink) : L(`M90 ${fy + 12} Q100 ${fy + 20} 110 ${fy + 12}`, 2.5, ink);
      s += C(74, fy + 10, 5, '#FFB0B0', 'opacity=".55"') + C(126, fy + 10, 5, '#FFB0B0', 'opacity=".55"');
    }
    return wrap('', s);
  },
  rainbow: o => { // 무지개 — 양 끝에 작은 구름
    const cols = ['#E53935', '#FF8A3D', '#FFD54A', '#7CC24A', '#3F9AE8', '#3949AB', '#8E44AD'], f = WAVE() * 2;
    let s = '';
    cols.forEach((c, i) => { const r = 86 - i * 9; s += `<path d="M${100 - r} 150 A${r} ${r} 0 0 1 ${100 + r} 150" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="butt"/>`; });
    s += `<path d="M14 150 A86 86 0 0 1 186 150" fill="none" stroke="${OL}" stroke-width="2" opacity=".5"/><path d="M${100 - 32} 150 A32 32 0 0 1 ${100 + 32} 150" fill="none" stroke="${OL}" stroke-width="2" opacity=".5"/>`;
    for (const cx of [22, 178]) { const g = ex => C(cx, 150 + f, 18, '#fff', ex) + C(cx - 16, 156 + f, 13, '#fff', ex) + C(cx + 16, 156 + f, 13, '#fff', ex) + E(cx, 162 + f, 26, 10, '#fff', ex); s += g('stroke="#B8C8D8" stroke-width="6"') + g('stroke="none"'); }
    s += C(92, 118, 4, '#2A2A3A') + C(108, 118, 4, '#2A2A3A') + L('M94 128 Q100 134 106 128', 2.5, '#2A2A3A');
    return wrap('', s);
  },
  bird: o => { // 새 (옆, 오른쪽을 향함) — 날개 펄럭임 (forked 제비 꼬리, throat 목 색)
    const a = o.a || '#2A3A5A', b = dark(a, .55), belly = o.belly || '#F3EFE4', w = WAVE() * 22;
    let s = '';
    s += o.forked ? P('M60 100 L12 80 L34 104 L10 126 Z', a) : P('M60 98 L16 88 L22 104 L14 118 Z', a); // 꼬리
    s += P(`M62 102 C52 ${70 - w} 60 ${44 - w} 86 ${40 - w} C100 ${50 - w * .6} 104 ${76 - w * .3} 96 100 Z`, dark(a, .85)); // 뒤 날개
    s += E(90, 104, 46, 22, 'url(#bd)') + P('M60 110 C76 126 112 126 134 108 C120 118 90 120 60 110 Z', belly, 'stroke="none"'); // 몸통·배
    s += C(134, 92, 19, 'url(#bd)'); // 머리
    if (o.throat) s += P('M118 100 C126 110 140 110 150 100 C142 106 128 106 118 100 Z', o.throat, 'stroke="none"');
    s += P('M150 92 L170 96 L150 100 Z', o.beak || '#F4B942', 'stroke-width="1.5"'); // 부리
    s += C(140, 88, 4.5, '#15121A') + C(142, 86, 1.6, '#fff');
    s += P(`M78 106 C66 ${84 + w} 78 ${58 + w} 104 ${46 + w} L118 ${44 + w * 1.1} L110 ${58 + w * .9} L124 ${56 + w} L112 ${70 + w * .7} C122 ${82 + w * .4} 118 ${96 + w * .2} 104 108 Z`, 'url(#bw)'); // 앞 날개 (끝에 깃털 갈래)
    s += L(`M88 98 C92 ${80 + w * .8} 102 ${66 + w * .9} 110 ${58 + w}`, 1.4, b, 'opacity=".5"');
    return wrap(G('bd', a, b, .4, .35) + G('bw', dark(a, .95), b, .4, .3), s);
  },
  bat: o => { // 박쥐 (위에서 본 모습, 날개를 활짝 편 채 머리는 위)
    const a = o.a || '#6B5A4A', b = dark(a, .5), wing = o.wing || dark(a, .75), f = WAVE() * 10;
    const w = d => `M${100 + d * 14} 96 C${100 + d * 40} ${70 - f} ${100 + d * 70} ${60 - f} ${100 + d * 96} ${66 - f} C${100 + d * 92} ${86 - f * .5} ${100 + d * 84} ${100} ${100 + d * 82} ${118} C${100 + d * 70} ${108} ${100 + d * 62} ${120} ${100 + d * 56} ${138} C${100 + d * 48} ${124} ${100 + d * 38} ${130} ${100 + d * 30} ${146} C${100 + d * 24} ${130} ${100 + d * 18} ${124} ${100 + d * 12} ${126} Z`;
    let s = '';
    for (const d of [-1, 1]) { s += P(w(d), 'url(#bw)'); for (const k of [[40, 72], [62, 96], [48, 118]]) s += L(`M${100 + d * 14} 96 L${100 + d * k[0]} ${k[1] - f * .6}`, 1.6, b, 'opacity=".55"'); }
    s += E(100, 108, 16, 26, 'url(#bb)') + `<ellipse cx="100" cy="112" rx="14" ry="20" fill="url(#hr)"/>`;
    s += L('M96 134 C92 146 94 156 98 162 M104 134 C108 146 106 156 102 162', 2.2, b);
    s += P('M88 76 C84 60 86 48 92 46 C96 54 98 62 100 68 Z', dark(a, .9)) + P('M112 76 C116 60 114 48 108 46 C104 54 102 62 100 68 Z', dark(a, .9)) + P('M90 70 C88 62 90 56 93 54 C95 60 96 64 97 68 Z', '#E8A0A0', 'stroke-width="1"') + P('M110 70 C112 62 110 56 107 54 C105 60 104 64 103 68 Z', '#E8A0A0', 'stroke-width="1"');
    s += E(100, 80, 15, 14, 'url(#bb)') + ceye(93, 78, 3.5, 3.5, '#15121A') + ceye(107, 78, 3.5, 3.5, '#15121A') + C(94, 77, 1.2, '#fff') + C(108, 77, 1.2, '#fff') + E(100, 88, 4, 3, dark(a, .6), 'stroke-width="1"') + L('M96 92 L94 96 M104 92 L106 96', 1.6, '#F3E7C3');
    return wrap(G('bb', a, b, .4, .3) + G('bw', wing, dark(wing, .55), .5, .3), s);
  },
  fish: o => { // 눈먼 동굴물고기 (옆) — 하얗고 눈이 없다
    const a = o.a || '#F0D8D0', b = dark(a, .6), w = WAVE() * 6;
    let s = P(`M44 100 C30 ${80 + w} 22 ${74 + w} 14 ${72 + w} C22 ${86 + w * .5} 22 ${114 + w * .5} 14 ${128 + w} C22 ${126 + w} 30 ${120 + w} 44 100 Z`, 'url(#fs)');
    s += P('M60 92 C76 60 118 58 134 84 L108 96 Z', dark(a, .9)) + P('M72 112 C80 136 100 142 116 128 L108 108 Z', dark(a, .9)) + P('M140 110 C150 130 162 130 166 118 L150 108 Z', dark(a, .9), 'stroke-width="1.4"');
    s += P('M44 100 C60 80 100 72 140 78 C166 82 184 92 190 100 C184 108 166 118 140 122 C100 128 60 120 44 100 Z', 'url(#fs)');
    s += P('M150 86 C160 92 166 98 168 104 C160 108 152 110 146 108 C148 100 148 92 150 86 Z', dark(a, .92), 'stroke-width="1.2"');
    for (let i = 0; i < 7; i++) s += L(`M${66 + i * 12} ${86 + (i % 2) * 2} C${70 + i * 12} 100 ${70 + i * 12} 108 ${66 + i * 12} ${114 - (i % 2) * 2}`, 1, b, 'opacity=".35"');
    s += E(172, 92, 4, 3, dark(a, .8), 'opacity=".5" stroke-width="1"') + L('M186 104 C182 108 176 110 172 110', 2, b) + SHINE(110, 86, 30, 6, -4, .4);
    return wrap(G('fs', a, b, .4, .3), s);
  },
  olm: o => { // 올름 (옆) — 분홍빛 긴 몸, 작은 다리, 빨간 겉아가미
    const a = o.a || '#F2C4C0', b = dark(a, .6), w = WAVE() * 5;
    let s = L(`M60 118 C50 126 44 134 40 144 M72 120 C70 130 72 140 68 150 M128 116 C124 128 126 138 122 148 M140 114 C148 124 150 134 154 142`, 3.5, dark(a, .85));
    s += P(`M14 ${112 + w} C30 ${100 + w} 50 98 80 98 C110 98 140 92 160 90 C176 88 190 92 194 100 C196 106 190 112 176 116 C150 122 110 124 80 122 C50 120 30 ${124 + w} 14 ${112 + w} Z`, 'url(#ol)');
    for (let i = 0; i < 9; i++) s += L(`M${44 + i * 14} 101 l0 18`, 1, b, 'opacity=".3"');
    if (o.spots) for (let i = 0; i < 12; i++) s += C(40 + (i * 37) % 136, 100 + (i * 17) % 18, 2 + (i % 2), o.spots, 'opacity=".8"');
    if (o.gills !== false) for (const [x, y] of [[166, 86], [172, 84], [178, 86]]) s += L(`M${x} ${y + 6} C${x - 4} ${y - 4} ${x - 2} ${y - 10} ${x + 2} ${y - 12} M${x} ${y + 6} C${x + 2} ${y - 4} ${x + 6} ${y - 8} ${x + 8} ${y - 8}`, 2.4, '#E05060');
    s += (o.eye ? ceye(176, 99, 4, 4, '#15121A') + C(177, 98, 1.4, '#fff') : C(178, 100, 2, dark(a, .75), 'opacity=".6"')) + L('M184 108 C188 108 192 106 194 104', 1.6, b) + SHINE(120, 102, 40, 4, -2, .35);
    return wrap(G('ol', a, b, .4, .3), s);
  },
  lizard: o => { // 가시도마뱀 (옆) — 온몸의 가시, 머리의 뿔, 꼬리 흔들기
    const a = o.a || '#C8884A', b = dark(a, .55), col = dark(a, .8), w = WAVE() * 6;
    let s = L(`M58 114 C40 ${118 + w} 26 ${124 + w} 10 ${118 + w * 1.5}`, 11, OL) + L(`M58 114 C40 ${118 + w} 26 ${124 + w} 10 ${118 + w * 1.5}`, 8, col);
    s += leg([[80, 126], [66, 144], [52, 150]], col, 5) + leg([[140, 124], [156, 140], [170, 146]], col, 5);
    s += P('M58 100 C70 82 110 76 148 84 C170 88 182 98 184 108 C182 120 160 130 130 132 C100 134 70 128 58 118 Z', 'url(#lz)');
    for (let i = 0; i < 9; i++) { const x = 64 + i * 13, y = 92 - Math.sin(i / 8 * Math.PI) * 6; s += P(`M${x} ${y + 8} L${x + 4} ${y - 10} L${x + 9} ${y + 6} Z`, dark(a, 1.15), 'stroke-width="1.2"'); }
    for (let i = 0; i < 6; i++) { const x = 70 + i * 16; s += P(`M${x} 128 L${x + 3} 138 L${x + 7} 128 Z`, dark(a, .9), 'stroke-width="1"'); }
    for (let i = 0; i < 12; i++) s += C(72 + (i * 29) % 100, 100 + (i * 17) % 24, 2.2, dark(a, .7), 'opacity=".5"');
    s += leg([[92, 128], [84, 146], [72, 154]], col, 5) + leg([[148, 126], [160, 144], [176, 150]], col, 5);
    s += P('M150 86 C166 80 182 84 190 96 C192 104 188 112 178 114 C168 116 158 112 152 104 Z', 'url(#lz)');
    s += P('M162 88 L158 70 L170 84 Z', dark(a, 1.1), 'stroke-width="1.2"') + P('M176 90 L180 72 L186 90 Z', dark(a, 1.1), 'stroke-width="1.2"');
    s += ceye(176, 96, 4.5, 4.5, '#15121A') + C(177, 95, 1.6, '#fff') + L('M184 106 C186 108 189 108 191 106', 1.6, b) + SHINE(110, 96, 30, 5, -6, .3);
    return wrap(G('lz', a, b, .4, .3), s);
  },
  minnow: o => { // 민물고기 (옆) — 눈·비늘·지느러미, 꼬리 흔들기 (stripe 옆줄, long 길쭉, small 작게, barbels 수염)
    const a = o.a || '#C8D8E0', b = dark(a, .6), w = WAVE() * 6, ry = o.long ? 13 : o.small ? 17 : 22, fin = dark(a, .85);
    let s = P(`M40 100 C28 ${82 + w} 20 ${76 + w} 12 ${74 + w} C20 ${88 + w * .5} 20 ${112 + w * .5} 12 ${126 + w} C20 ${124 + w} 28 ${118 + w} 40 100 Z`, fin);
    s += o.long ? P(`M76 ${104 - ry} C96 ${90 - ry} 130 ${90 - ry} 150 ${102 - ry} L130 ${104 - ry} Z`, fin) : P(`M70 ${104 - ry} C84 ${70 - ry} 118 ${70 - ry} 132 ${100 - ry} L108 ${104 - ry} Z`, fin);
    s += P(`M80 ${96 + ry} C86 ${116 + ry} 104 ${120 + ry} 118 ${108 + ry} L110 ${94 + ry} Z`, fin);
    s += P(`M40 100 C60 ${100 - ry} 100 ${96 - ry} 140 ${100 - ry} C166 ${102 - ry * .6} 184 94 190 100 C184 106 166 ${98 + ry * .6} 140 ${100 + ry} C100 ${104 + ry} 60 ${100 + ry} 40 100 Z`, 'url(#mn)');
    if (o.stripe) s += L('M50 102 C90 98 140 98 176 102', o.long ? 3 : 4.5, o.stripe, 'opacity=".7"');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const y = 100 - ry * .6 + j * ry * .55; s += C(66 + i * 15 + (j % 2) * 7, y, ry * .18, 'none', `stroke="${b}" stroke-width=".8" opacity=".3"`); }
    s += P(`M136 ${104 + ry * .2} C146 ${108 + ry * .3} 154 ${118 + ry * .4} 160 ${114 + ry * .3} L156 ${104 + ry * .2} Z`, fin, 'stroke-width="1.2"');
    s += L(`M150 ${100 - ry * .4} C156 ${100 - ry * .1} 156 ${100 + ry * .3} 150 ${100 + ry * .6}`, 1.5, b, 'opacity=".5"');
    s += ceye(170, 95, 5, 5, '#15121A') + C(171.5, 93.5, 1.8, '#fff') + L('M186 104 C182 108 176 109 172 108', 1.8, b);
    if (o.barbels) s += L('M184 106 C190 112 194 118 196 124 M178 108 C180 116 182 122 180 128 M188 100 C194 102 198 106 199 110', 1.6, b);
    s += SHINE(110, 100 - ry * .6, 28, ry * .22, -4, .35);
    return wrap(G('mn', a, b, .4, .3), s);
  },
  crayfish: o => { // 가재 (위) — 큰 집게, 긴 더듬이, 마디 배와 부채 꼬리
    const a = o.a || '#8A5A3A', b = dark(a, .55), col = dark(a, .85), w = WAVE() * 3;
    let s = antenna(`M84 50 C70 30 50 ${16 + w} 30 ${8 + w}`, col, 1.6) + antenna(`M116 50 C130 30 150 ${16 - w} 170 ${8 - w}`, col, 1.6);
    s += antenna('M90 56 C80 46 72 44 64 40', col, 1.2) + antenna('M110 56 C120 46 128 44 136 40', col, 1.2);
    [[[74, 84], [40, 80], [26, 96]], [[72, 96], [36, 102], [20, 122]], [[72, 108], [40, 124], [30, 146]], [[76, 120], [48, 142], [44, 166]]].forEach(pts => { s += leg(pts, col, 4) + leg(pts.map(([x, y]) => [200 - x, y]), col, 4); });
    s += P(`M76 180 C62 ${190 + w} 70 200 86 194 L100 190 L114 194 C130 200 138 ${190 + w} 124 180 Z`, dark(a, .9));
    s += P('M78 136 C74 158 82 182 100 186 C118 182 126 158 122 136 Z', 'url(#cf)');
    for (let i = 0; i < 4; i++) { const y = 146 + i * 10; s += L(`M${78 + i} ${y} Q100 ${y + 7} ${122 - i} ${y}`, 1.6, b, 'opacity=".55"'); }
    s += P('M70 66 C70 40 130 40 130 66 L128 138 L72 138 Z', 'url(#cf)') + L('M72 100 L128 100', 1.6, b, 'opacity=".5"') + L('M100 48 L100 96', 1.4, b, 'opacity=".4"') + L('M100 48 L92 40 M100 48 L108 40', 2.2, b);
    const claw = f => { const X = x => 100 - x * f; return P(`M${X(26)} 74 C${X(40)} 66 ${X(52)} 56 ${X(58)} 46 L${X(46)} 40 C${X(44)} 50 ${X(36)} 60 ${X(24)} 64 Z`, dark(a, 1.05)) + P(`M${X(58)} 46 C${X(72)} 36 ${X(80)} 20 ${X(74)} 6 L${X(58)} 4 C${X(62)} 18 ${X(56)} 30 ${X(46)} 40 Z`, dark(a, 1.0)) + P(`M${X(74)} 6 C${X(86)} 0 ${X(96)} 12 ${X(90)} 26 L${X(82)} 24 C${X(84)} 16 ${X(80)} 10 ${X(68)} 12 Z`, dark(a, .95)); };
    s += claw(1) + claw(-1);
    s += ceye(88, 54, 4, 4.5, '#15121A') + ceye(112, 54, 4, 4.5, '#15121A') + SHINE(88, 72, 8, 16, -10, .25);
    return wrap(G('cf', a, b, .4, .3), s);
  },
  frog: o => { // 개구리 (위) — 튀어나온 눈, 접힌 뒷다리와 물갈퀴 발, 등 무늬 (stripe 등줄, spots 점, bumps 돌기)
    const a = o.a || '#7CB84A', b = dark(a, .5), col = dark(a, .85), w = WAVE() * 2;
    let s = '';
    const hind = f => { const X = x => 100 + x * f; return leg([[X(30), 128], [X(64), 148], [X(46), 176], [X(28), 184]], col, 9) + leg([[X(28), 184], [X(10), 196]], col, 3.5) + leg([[X(28), 184], [X(30), 198]], col, 3.5) + leg([[X(28), 184], [X(46), 196]], col, 3.5); };
    const front = f => { const X = x => 100 + x * f; return leg([[X(28), 86], [X(52), 94], [X(58), 118]], col, 6) + leg([[X(58), 118], [X(48), 130]], col, 3) + leg([[X(58), 118], [X(60), 132]], col, 3) + leg([[X(58), 118], [X(70), 128]], col, 3); };
    s += hind(1) + hind(-1) + front(1) + front(-1);
    s += P(`M100 48 C132 48 140 80 ${138 + w} 120 C136 150 120 168 100 168 C80 168 64 150 ${62 - w} 120 C60 80 68 48 100 48 Z`, 'url(#fr)');
    if (o.stripe) s += L('M100 60 L100 160', 5, o.stripe, 'opacity=".85"') + L('M78 70 C72 100 72 130 80 156 M122 70 C128 100 128 130 120 156', 3, o.stripe, 'opacity=".6"');
    if (o.spots) for (let i = 0; i < 10; i++) s += E(72 + (i * 37) % 56, 74 + (i * 23) % 84, 5 + (i % 3) * 2, 4 + (i % 2) * 2, o.spots, 'opacity=".75" stroke="none"');
    if (o.bumps) for (let i = 0; i < 16; i++) s += C(70 + (i * 41) % 60, 68 + (i * 29) % 92, 2.6, dark(a, 1.25), `stroke="${dark(a, .6)}" stroke-width=".8" opacity=".8"`);
    const eye = o.eye || '#C8A030';
    for (const x of [84, 116]) s += C(x, 58, 11, dark(a, .92), `stroke="${OL}" stroke-width="2"`) + C(x, 56, 7, eye, `stroke="${OL}" stroke-width="1.6"`) + E(x, 56, 2.4, 5.2, '#15121A', 'stroke="none"') + C(x - 2.5, 52.5, 1.8, '#fff', 'stroke="none"');
    s += L('M90 46 C96 43 104 43 110 46', 2, b) + E(93, 49, 1.6, 1.1, b, 'stroke="none"') + E(107, 49, 1.6, 1.1, b, 'stroke="none"') + SHINE(84, 100, 10, 24, 0, .2);
    return wrap(G('fr', a, b, .4, .3), s);
  },
});

/* Field guide art pilot: five hand-shaped silhouettes; keep existing motion frames. */
const guidePair = s => s + '<g transform="translate(200 0) scale(-1 1)">' + s + '</g>';
const guideWrap = (defs, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>' + FACET + defs +
  '<filter id="gs" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.8" flood-color="#352b20" flood-opacity=".24"/></filter></defs><g filter="url(#gs)">' + body + '</g></svg>';
const guideLegs = (rows, color, width=4.5) => rows.map(pts => leg(pts,color,width)+leg(pts.map(([x,y])=>[200-x,y]),color,width)).join('');
const guideGloss = (d, w=2.4, op=.55) => L(d,w,'#fff4ce','opacity="'+op+'"');
const FIELD_GUIDE_ART = {
  ladybug: () => {
    let s=guideLegs([[[68,77],[45,67],[37,51]],[[56,107],[34,111],[26,126]],[[67,141],[46,156],[42,171]]],'#3b2926',5);
    s+=guidePair(antenna('M87 53 Q77 34 68 32','#3b2926',2.4)+C(68,32,3.3,'#49352b'));
    s+=E(100,57,27,20,'url(#head)')+ceye(80,54,6,7,'#2b211f')+ceye(120,54,6,7,'#2b211f');
    s+=P('M50 78 Q52 55 74 57 Q100 50 126 57 Q148 55 150 78 L136 100 L64 100 Z','url(#head)','stroke-width="1.8"');
    s+=guidePair(P('M58 73 Q62 62 77 64 Q86 68 80 77 Q70 83 59 80 Z','#fff4d7','stroke="none"'));
    const shell='M100 75 C65 70 37 91 38 126 C39 163 65 181 100 180 Z';
    s+=guidePair(P(shell,'url(#shell)','stroke-width="1.8"'));
    s+=L('M100 77 Q96 125 100 179',2.5,'#652523');
    s+=E(100,82,9,7,'#2a2020','stroke="none"')+guidePair(E(70,100,10,11,'#282123','stroke="none"')+E(58,132,11,12,'#282123','stroke="none"')+E(79,156,8.5,9,'#282123','stroke="none"'));
    s+=P('M49 102 C55 86 69 79 82 83 C65 92 58 104 57 122 Z','#fff5d4','stroke="none" opacity=".32"');
    s+=guideGloss('M49 112 Q46 135 56 150',2.6,.46)+guideGloss('M112 170 Q138 165 150 147',1.6,.35);
    return guideWrap(G('shell','#ff6754','#a71926',.32,.23,.88)+G('head','#52423b','#211c22',.33,.15,.85),s);
  },
  rhino: () => {
    let s=guideLegs([[[66,101],[38,80],[25,100],[15,125]],[[56,132],[30,141],[18,161]],[[66,160],[44,176],[35,193]]],'#65402b',6);
    s+=guidePair(spines(38,80,25,100,4,-4.5)+spines(30,141,18,161,3,-3.5));
    const el='M100 121 C65 116 48 134 51 159 C54 184 74 191 100 193 Z';
    s+=guidePair(P(el,'url(#ely)','stroke-width="1.9"'));
    s+=guidePair(P('M61 143 C65 128 81 125 92 129 C79 135 66 148 64 167 L57 162 Z','#fff0ce','stroke="none" opacity=".18"')+L('M69 141 Q63 168 83 185',1.2,'#3c2119','opacity=".55"'));
    s+=L('M100 121 L100 192',2.2,'#331e17');
    s+=P('M49 98 C54 74 77 66 100 66 C123 66 146 74 151 98 L144 121 Q100 130 56 121 Z','url(#thor)','stroke-width="2.2"');
    s+=guideGloss('M58 101 Q67 82 89 79',3.2,.48);
    s+=P('M82 71 Q81 53 100 49 Q119 53 118 71 Z','url(#thor)','stroke-width="1.8"');
    s+=guidePair(ceye(84,62,4.5,6,'#211b1a')+antenna('M85 64 Q75 61 69 51','#5d3c28',2.4));
    // Thick raised head horn with forked four-tip crown and distinct thoracic horn.
    s+=P('M92 57 C90 42 91 26 95 18 L78 10 L83 2 L94 10 L100 3 L106 10 L117 2 L122 10 L105 18 C109 26 110 42 108 57 Q100 63 92 57 Z','url(#horn)','stroke-width="2"');
    s+=guideGloss('M95 49 Q94 29 98 14',2.4,.6)+P('M90 81 Q94 62 100 56 Q106 62 110 81 Q100 88 90 81 Z','url(#horn)','stroke-width="1.7"');
    s+=guideGloss('M95 79 L99 63',1.5,.42);
    return guideWrap(G('ely','#9a6038','#3b1d17',.35,.18,.88)+G('thor','#754b32','#2d1d19',.33,.25,.88)+G('horn','#a96d3b','#3b2016',.36,.22,.85),s);
  },
  stag_king: () => {
    let s=guideLegs([[[61,83],[36,69],[20,83],[14,101]],[[56,121],[28,132],[17,157]],[[63,151],[35,173],[26,192]]],'#504438',5.8);
    s+=guidePair(spines(36,69,20,83,4,-4)+spines(28,132,17,157,3,-3));
    const el='M100 112 C69 111 53 128 56 156 Q60 184 100 195 Z';
    s+=guidePair(P(el,'url(#ely)','stroke-width="2"'));
    s+=guidePair(P('M63 133 Q73 117 89 118 Q77 130 73 158 Q68 161 64 156 Z','#d9b389','stroke="none" opacity=".26"')+L('M71 135 Q68 169 86 188',.9,'#1a1719','opacity=".55"'));
    s+=P('M49 83 Q62 66 100 66 Q138 66 151 83 L145 109 Q100 117 55 109 Z','url(#thor)','stroke-width="2"');
    s+=guideGloss('M61 85 Q78 75 96 75',2.8,.39)+guideGloss('M111 106 Q130 104 140 96',1.5,.23);
    s+=P('M59 65 Q58 48 77 43 Q100 39 123 43 Q142 48 141 65 L137 79 Q100 84 63 79 Z','url(#head)','stroke-width="2.1"');
    s+=guidePair(ceye(67,65,5,6,'#19171a')+antenna('M69 53 L44 39 L39 28','#514237',2.4)+P('M36 33 L31 24 L35 22 L43 30 Z','#3b302a','stroke-width="1"'));
    const jaw='M89 49 C68 45 49 29 48 11 Q51 3 59 7 L66 22 L70 15 L74 28 L80 23 L84 36 L91 30 L99 46 Z';
    s+=guidePair(P(jaw,'url(#jaw)','stroke-width="2"')+guideGloss('M56 10 Q56 27 82 43',2.1,.43));
    s+=L('M100 113 L100 194',2,'#231d1b');
    return guideWrap(G('ely','#5e4b3b','#161519',.3,.2,.9)+G('thor','#51483e','#1e1b1c',.3,.18,.9)+G('head','#665143','#211a19',.33,.22,.85)+G('jaw','#6a5140','#251c1a',.28,.25,.85),s);
  },
  swallowtail: () => {
    const fore='M98 104 C75 57 39 22 18 32 Q3 38 14 68 C22 90 47 110 96 116 Z';
    const hind='M97 110 C54 103 27 128 41 153 Q50 169 62 161 L57 185 Q68 183 76 161 Q93 145 100 125 Z';
    let s='';
    let one=P(hind,'url(#h)','stroke-width="2"')+P(fore,'url(#f)','stroke-width="2"');
    one+=P('M18 32 Q3 38 14 68 C23 90 47 110 96 116 L82 103 Q43 87 26 62 Q19 47 26 35 Z','#252429','stroke="none"');
    one+=P('M40 140 Q45 167 62 161 L57 185 Q68 183 76 161 L92 139 Q78 154 66 150 Q54 148 48 132 Z','#29242c','stroke="none"');
    one+=['M32 42 Q48 62 70 91','M50 47 Q57 70 81 98','M67 65 Q72 85 90 106','M29 75 Q51 83 75 107','M48 126 Q64 118 90 119','M59 146 Q73 132 94 125'].map(d=>L(d,3.2,'#29242c')).join('');
    one+=E(53,148,5,3,'#8acbdc','stroke="none"')+E(65,155,5,3,'#91bfe2','stroke="none"')+E(72,145,4,6,'#e36b4b','stroke="none"');
    one+=['M24 44 Q33 55 37 64','M22 72 Q29 80 33 82','M41 90 L48 95','M46 142 L51 148'].map(d=>guideGloss(d,2.4,.72)).join('');
    s+=guidePair(one);
    s+=E(100,113,6,29,'url(#body)')+E(100,87,9,16,'url(#body)')+E(100,69,7,8,'url(#body)');
    s+=guidePair(antenna('M96 66 Q86 43 73 37','#41403c',1.8)+C(73,37,2.8,'#372e2e')+ceye(95,68,3.3,4,'#231e22'));
    s+=guideGloss('M99 82 L99 128',1.1,.38);
    return guideWrap(G('f','#fff3a2','#e6b533',.3,.2,.9)+G('h','#fff0a0','#e5b33e',.42,.3,.9)+G('body','#5b4935','#2a2729',.35,.2,.9),s);
  },
  emperor: () => {
    let s='';
    // Distinct long forewing and broader hindwing, with membrane veins and leading-edge marks.
    const fore='M94 74 C70 52 23 42 9 61 Q4 74 28 81 L94 84 Z';
    const hind='M93 85 C67 87 16 92 15 112 Q20 133 66 112 L96 96 Z';
    const membrane=(d, veins)=>P(d,'url(#glass)','stroke="#557b86" stroke-width="1.2"')+veins.map(v=>L(v,.8,'#567d85','opacity=".8"')).join('');
    let one=membrane(fore,['M10 62 Q42 59 93 77','M14 71 Q47 70 94 81','M32 55 L38 77 M48 59 L56 80 M65 65 L72 83 M79 70 L87 84'])+
      membrane(hind,['M18 112 Q50 98 94 90','M27 120 Q60 107 94 95','M36 100 L42 117 M54 95 L60 111 M72 91 L78 102']);
    one+=P('M22 53 L32 52 L36 57 L25 58 Z','#786247','stroke="none"')+guideGloss('M13 64 Q33 49 61 61',1.5,.76);
    s+=guidePair(one);
    s+=guideLegs([[[92,72],[73,59],[64,65]],[[92,82],[72,83],[63,95]],[[92,91],[77,104],[70,119]]],'#463b38',2.8);
    s+=P('M93 92 Q100 87 107 92 L104 184 Q100 194 96 184 Z','url(#abd)','stroke-width="1.4"');
    for(let i=0;i<9;i++){const y=99+i*9.5, w=6-i*.26;s+=P('M'+(100-w)+' '+y+' Q100 '+(y+3)+' '+(100+w)+' '+y+' L'+(100+w-.25)+' '+(y+3)+' Q100 '+(y+6)+' '+(100-w+.25)+' '+(y+3)+' Z','#273d40','stroke="none"')+guideGloss('M98 '+(y+5)+' L98 '+(y+7),.8,.45);}
    s+=E(100,79,14,20,'url(#thor)','stroke-width="1.6"');
    s+=guidePair(P('M88 70 Q90 82 97 89 L94 69 Z','#d9db62','stroke="none" opacity=".68"'));
    s+=E(100,52,19,13,'url(#eye)','stroke-width="1.7"')+ceye(90,49,12,12,'url(#eye)',-12)+ceye(110,49,12,12,'url(#eye)',12);
    s+=guidePair(antenna('M94 39 L90 32','#49443a',1.1))+C(100,43,2,'#374b40');
    const glass='<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f9f9e7" stop-opacity=".84"/><stop offset=".55" stop-color="#a7e3ed" stop-opacity=".48"/><stop offset="1" stop-color="#b7b4f3" stop-opacity=".66"/></linearGradient>';
    return guideWrap(glass+G('abd','#55b5d3','#2d6276',.35,.18,.9)+G('thor','#b5cf68','#426f49',.32,.17,.9)+G('eye','#b8e188','#2c734a',.3,.18,.9),s);
  }
};
