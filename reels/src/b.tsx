// Тетрадь, Чат, Коллаж, Чертёж
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BACK, Cap, Cover, Ctx, e, End, Ev, fit, fitBox, Foot, INOUT, last, mix, NAME, OUT, Words, Yt} from './kit';

// ---------------------------------------------------------------- ТЕТРАДЬ: squared paper, taped photo, pen and marker
const Paper = () => <AbsoluteFill style={{background: '#FCFBF5'}}><svg width={1080} height={1920}><defs><pattern id="g" width="45" height="45" patternUnits="userSpaceOnUse"><path d="M45 0H0V45" fill="none" stroke="#BFD4EE" strokeWidth="2" /></pattern></defs><rect width="1080" height="1920" fill="url(#g)" /><line x1="1010" y1="0" x2="1010" y2="1920" stroke="#F0A6A0" strokeWidth="4" /></svg></AbsoluteFill>;
const Tape: React.FC<{x: any; y: number; r: number}> = ({x, y, r}) => <div style={{position: 'absolute', left: x, top: y, width: 190, height: 54, background: 'rgba(247,214,110,.82)', transform: `rotate(${r}deg)`, boxShadow: '0 3px 8px rgba(0,0,0,.12)'}} />;
const wob = (T: number, k = 1) => (Math.floor(T * 5) % 3 - 1) * k;
export const Tetrad: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, BLUE = '#2447C6', RED = '#E1382B';
  const items: Ev[] = P.ev.filter((v: Ev) => ['todo', 'check'].includes(v.k)), hd = last(P, T, ['head']), strike = P.ev.find((v: Ev) => v.k === 'strike');
  // a heading after a finished list opens a new page: earlier items leave with it
  const vis = items.filter((v) => v.t <= T + 0.05), page0 = P.ev.filter((v: Ev) => v.k === 'head' && v.t <= T && !strike).pop(), live = vis.filter((v) => !page0 || v.t > page0.t || T < page0.t + 0.35);
  const first = live[0]?.t, li = live.length ? Math.min(e(T, first! - 0.3, 0.7, INOUT), 1) : 0;
  const text = hd ? hd.v : P.title, t0 = hd ? hd.t : -0.3, fs = fitBox(text, 900, 220, 118, 0.42, 1), W = mix(860, 520, li), H = mix(690, 720, li);
  return <AbsoluteFill><Paper />
    <div style={{position: 'absolute', left: 80, top: 196, width: 900, height: 250, display: 'flex', alignItems: 'center', opacity: 1 - ban, fontFamily: 'Caveat', fontWeight: 700, fontSize: fs, lineHeight: 0.98, color: BLUE}}><span>{text.split(' ').map((w: string, i: number) => { const a = e(T, t0 + i * 0.09, 0.25); return <span key={text + i} style={{display: 'inline-block', marginRight: '.24em', clipPath: `inset(-20% ${(1 - a) * 112 - 12}% -20% -10%)`}}>{w}</span>; })}</span></div>
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: 1 - ban}}><path d="M84 462 C 260 446, 430 474, 620 456 S 800 452 860 462" fill="none" stroke={RED} strokeWidth="8" strokeLinecap="round" strokeDasharray="800" strokeDashoffset={800 * (1 - e(T, t0 + 0.4, 0.8, INOUT))} /></svg>
    {ban > 0 && <div style={{position: 'absolute', left: 80, top: 190, width: 900, height: 280, opacity: Math.min(1, ban * 2), transform: `rotate(${-1.5 + (1 - ban) * -8}deg) translateY(${(1 - ban) * -200}px)`, display: 'flex', alignItems: 'center', gap: 30}}><div style={{padding: 10, background: '#fff', boxShadow: '0 8px 22px rgba(0,0,0,.22)'}}><Cover w={470} /></div><div style={{fontFamily: 'Caveat', fontWeight: 700, fontSize: 62, lineHeight: 0.95, color: RED}}>← весь подкаст<br />на YouTube!</div></div>}
    <div style={{position: 'absolute', left: 80, top: 505, width: W, height: H, background: '#fff', padding: 0, boxShadow: '0 14px 36px rgba(20,30,60,.25)', transform: `rotate(${-1.2 + wob(T, 0.12)}deg)`}}>
      <Foot c={c} w={W - 36} h={H - 36} fx={(W - 36) / 2} fy={300} s={0.84} style={{left: 18, top: 18}} filter="saturate(.95) brightness(1.06)" />
      <Tape x={-60} y={-22} r={-32} /><Tape x={W - 130} y={-22} r={30} /></div>
    {li > 0 && <div style={{position: 'absolute', left: 635, top: 540, width: 360, opacity: li, fontFamily: 'Caveat', fontWeight: 700, fontSize: 58, lineHeight: 0.98, color: '#1C2E66'}}>
      {live.map((v, i) => { const a = e(T, v.t - 0.05, 0.35), s = strike ? e(T, strike.t + i * 0.25, 0.4) : 0, chk = v.k === 'check' ? e(T, v.t + 0.3, 0.3) : 0; return <div key={v.v} style={{display: 'flex', gap: 16, marginBottom: 34, opacity: a, transform: `translateX(${(1 - a) * 60}px)`}}>
        <svg width={54} height={54} viewBox="0 0 54 54" style={{flex: 'none', marginTop: 4}} fill="none" strokeLinecap="round"><path d="M8 10 L46 7 L47 46 L9 47 Z" stroke={BLUE} strokeWidth="5" /><path d="M13 27 L24 40 L50 2" stroke={RED} strokeWidth="8" strokeDasharray="70" strokeDashoffset={70 * (1 - (v.k === 'check' ? chk : 0))} /></svg>
        <span style={{position: 'relative', clipPath: `inset(-20% ${(1 - a) * 112 - 12}% -20% -10%)`}}>{v.v}{s > 0 && <span style={{position: 'absolute', left: -6, top: '46%', height: 8, width: `${s * 104}%`, background: RED, borderRadius: 9, transform: 'rotate(-3deg)'}} />}</span></div>; })}</div>}
    {cap && <div style={{position: 'absolute', left: 80, width: 880, top: 1275, fontFamily: 'Pangolin', fontSize: 60, lineHeight: 1.3, color: '#1D2440'}}>
      {cap.p.map((w, i) => { const a = e(T, w.t - 0.06, 0.22); return <span key={i} style={{display: 'inline-block', marginRight: 16, position: 'relative', opacity: a}}>{w.k ? <span style={{position: 'absolute', left: -8, right: -8, top: '22%', bottom: '10%', background: '#FFE45C', borderRadius: '12px 26px 14px 22px', transform: `rotate(-1deg) scaleX(${e(T, w.t, 0.3)})`, transformOrigin: 'left'}} /> : null}<span style={{position: 'relative'}}>{w.x}</span></span>; })}</div>}
    <End c={c} th={{bg: <Paper />, ink: '#1D2440', ac: '#FFE45C', acInk: '#1D2440', big: {fontFamily: 'Caveat', fontWeight: 700, color: BLUE}, txt: {fontFamily: 'Pangolin'}, radius: 26, align: 'left', rot: -1.2, nameSize: 172, coverStyle: {border: '12px solid #fff', boxSizing: 'border-box'}}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- ЧАТ: a round video message and a live conversation
const WHO: Record<string, [string, string]> = {'ум': ['#FFB1A8', '#5B1610'], 'душа': ['#BDF0C9', '#0F4A22'], 'разум': ['#BFE0FF', '#0E3A66'], 'муж': ['#D9D3FF', '#2C1F7A'], 'я': ['#BDF0C9', '#0F4A22'], 'клиент': ['#D9D3FF', '#2C1F7A'], '…': ['#E8E8EE', '#6A6A78']};
const nz = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const ChatBg = () => <AbsoluteFill style={{background: 'linear-gradient(160deg,#F7D9C9,#E9CFEA 48%,#BFD6F6)'}} />;
export const Chat: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, ban} = c, CW = 30, talk = c.talk;
  type It = {t: number; k: string; cap?: Cap; v?: any; h: number};
  const says: Ev[] = P.ev.filter((v: Ev) => v.k === 'say');
  const caps: It[] = P.caps.filter((q: Cap) => { const s = nz(q.p.map((w) => w.x).join(' ')); return !says.some((v) => Math.abs(v.t - q.t) < 1.6 && nz(v.v[1]).includes(s)); }).map((q: Cap) => { const n = q.p.map((w) => w.x).join(' ').length; return {t: q.t, k: 'cap', cap: q, h: 62 + Math.ceil(n / CW + 0.12) * 64}; });
  const its: It[] = [...caps, ...says.map((v) => ({t: v.t + 0.02, k: 'say', v: v.v, h: 106 + Math.ceil(v.v[1].length / 25) * 62}))].sort((a, b) => a.t - b.t).filter((i) => i.t <= T + 0.06);
  const BOT = mix(1560, 1600, ban), TOP = mix(1140, 1335, ban); let y = BOT; const seen: React.ReactNode[] = [];
  for (let i = its.length - 1; i >= 0 && y > 900; i--) {
    const it = its[i], a = e(T, it.t - 0.05, 0.34), H = it.h + 20; y -= H * a;
    const me = it.k === 'say', col = me ? WHO[it.v[0]] || WHO['я'] : null;
    seen.push(<div key={it.k + it.t} style={{position: 'absolute', top: y, left: 60, width: 900, opacity: a, display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', transform: `scale(${0.8 + 0.2 * a})`, transformOrigin: me ? 'right top' : 'left top'}}>
      {<div style={{maxWidth: 850, background: col ? col[0] : '#fff', color: col ? col[1] : '#1E1830', borderRadius: me ? '38px 38px 10px 38px' : '38px 38px 38px 10px', padding: '18px 34px 24px', fontFamily: 'Manrope', fontWeight: 700, fontSize: 48, lineHeight: '62px', letterSpacing: -1, boxShadow: '0 8px 26px rgba(60,30,90,.14)'}}>
          {me && it.v[0] !== '…' && <div style={{fontSize: 34, lineHeight: '42px', fontWeight: 800, opacity: 0.75}}>{it.v[0][0].toUpperCase() + it.v[0].slice(1)}</div>}
          {it.cap ? <Words c={it.cap} T={T} base={{marginRight: 13}} acc={{color: '#7A35E0', fontWeight: 800}} /> : it.v[1]}</div>}</div>);
  }
  const R0 = 352, cx = 540, cyc = 770, prog = Math.min(1, T / talk), C = 2 * Math.PI * (R0 + 14);
  return <AbsoluteFill style={{fontFamily: 'Manrope'}}><ChatBg />
    <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `linear-gradient(transparent ${TOP}px, #000 ${TOP + 45}px)`}}>{seen}</div>
    {ban > 0 && <div style={{position: 'absolute', left: 230, top: 922, width: 620, opacity: Math.min(1, ban * 2), transform: `scale(${0.7 + 0.3 * ban})`, transformOrigin: '50% 100%', background: '#fff', borderRadius: 34, padding: 16, boxSizing: 'border-box', boxShadow: '0 8px 26px rgba(60,30,90,.16)'}}><Cover w={588} style={{borderRadius: 22}} /><div style={{fontFamily: 'Manrope', fontWeight: 800, fontSize: 36, padding: '10px 10px 0', color: '#221A33', display: 'flex', alignItems: 'center', gap: 16}}><Yt s={52} />Полная версия на YouTube</div></div>}
    <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 400px', transform: `scale(${mix(1, 0.67, ban)})`}}>
    <div style={{position: 'absolute', left: cx - R0, top: cyc - R0, width: 2 * R0, height: 2 * R0, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 24px 60px rgba(60,30,90,.3)', transform: `scale(${1 - 0.03 * (1 - e(c.ss, 0, 0.35))})`}}>
      <Foot c={c} w={2 * R0} h={2 * R0} fx={R0} fy={R0 * 0.92} s={0.92} filter="saturate(.95) brightness(1.05)" /></div>
    <svg width={1080} height={1920} style={{position: 'absolute'}} fill="none"><circle cx={cx} cy={cyc} r={R0 + 14} stroke="rgba(255,255,255,.6)" strokeWidth="10" /><circle cx={cx} cy={cyc} r={R0 + 14} stroke="#7A35E0" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${C * prog} ${C}`} transform={`rotate(-90 ${cx} ${cyc})`} /></svg></div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 372, background: 'rgba(255,255,255,.94)', boxShadow: '0 6px 24px rgba(60,30,90,.12)'}} />
    <div style={{position: 'absolute', left: 60, top: 196, width: 960, height: 160, display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{width: 12, height: 116, borderRadius: 9, background: '#7A35E0'}} /><div><div style={{fontSize: 32, fontWeight: 700, color: '#7A35E0'}}>{NAME}</div><div style={{fontSize: fitBox(P.title, 860, 90, 72, 0.6), fontWeight: 800, color: '#1E1830', letterSpacing: -2, lineHeight: 1.2}}>{P.title}</div></div></div>
    <End c={c} th={{bg: <ChatBg />, ink: '#1E1830', ac: '#fff', acInk: '#1E1830', big: {fontFamily: 'Manrope', fontWeight: 800, letterSpacing: -5}, txt: {fontFamily: 'Manrope', fontWeight: 700}, radius: 44, from: 'scale', nameSize: 132}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- КОЛЛАЖ: cut-out figure on coloured paper, giant words, torn strips
const COL = ['#F7B733', '#8CCBF2', '#A6DDB6', '#F5B5C8'];
const Torn: React.FC<{w: number; h: number; c?: string; seed?: number}> = ({w, h, c = '#FFFDF7', seed = 1}) => { const p: string[] = []; const r = (i: number) => (Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1; for (let x = 0; x <= w; x += 22) p.push(`${x},${14 + r(x) * 12}`); for (let x = w; x >= 0; x -= 22) p.push(`${x},${h - 14 + r(x + 999) * 12}`); return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.25))'}}><polygon points={p.join(' ')} fill={c} /></svg>; };
const Burst: React.FC<{x: number; y: number; r: number; c: string; rot: number; n?: number}> = ({x, y, r, c, rot, n = 12}) => <polygon transform={`translate(${x} ${y}) rotate(${rot})`} fill={c} points={Array.from({length: n * 2}, (_, i) => { const q = i * Math.PI / n, k = i % 2 ? r * 0.72 : r; return `${Math.cos(q) * k},${Math.sin(q) * k}`; }).join(' ')} />;
export const Kollazh: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, st = Math.floor(T * 7), j = (k: number, a: number) => Math.sin(st * 2.1 + k) * a, bg = COL[(P.n + c.si) % 4], bg2 = COL[(P.n + c.si + 2) % 4], K = '#17130F';
  const wd = last(P, T, ['word']), word = wd && T < wd.t + 4.2 ? wd.v : null, tt = !word, text = word || P.title.toUpperCase(), t0 = word ? wd!.t : -0.5, a = e(T, t0 - 0.05, 0.3, BACK), pop = c.si ? e(c.ss, -0.08, 0.32, BACK) : 1;
  const fc = c.F[c.si], k0 = Math.min(0.95, 745 / (990 - fc.y0 + 0.42 * fc.h)); // shoulders end under the torn paper, hair stays below the headline
  const cs = cap ? fitBox(cap.p.map((w) => w.x).join(' '), 860, 360, 92, 0.66, 1.22) : 74;
  const fs = tt ? fitBox(text, 900, 230, 128, 0.9, 1.02) : fit(text, 900, 220, 0.93);
  return <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><defs><pattern id="h" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="17" cy="17" r="8" fill={K} opacity=".16" /></pattern></defs>
      <Burst x={540 + (c.si % 2 ? 150 : -150)} y={760} r={560} c={bg2} rot={st * 3} n={16} /><circle cx={c.si % 2 ? 180 : 900} cy={900} r={330} fill="url(#h)" /></svg>
    <div style={{position: 'absolute', left: 60, top: 196, width: 960, height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'Dela', fontSize: fs, lineHeight: 1.02, letterSpacing: -2, color: K, transform: `scale(${0.4 + 0.6 * a}) rotate(${j(1, 0.8) - 2}deg)`, opacity: Math.min(1, a * 3)}}>{text}</div>
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '540px 1200px', transform: `translateY(${(1 - pop) * 260}px) rotate(${j(4, 0.5)}deg)`, filter: 'drop-shadow(14px 16px 0 rgba(23,19,15,.28))'}}>
      <Foot c={c} w={1080} h={1190} fx={540} fy={1172 - (990 - fc.cy) * k0} s={k0 / mix(c.shot.z, 1, ban)} push={0.02} ph={990} mov free filter="contrast(1.06) saturate(1.05) brightness(1.05)" /></div>
    <div style={{position: 'absolute', left: -40, top: 1120, width: 1160, height: 900}}><Torn w={1160} h={900} seed={c.si + 1} /></div>
    {cap && <div style={{position: 'absolute', left: 80, width: 890, top: 1180, transform: `rotate(${-1.2 + j(2, 0.25)}deg)`, fontFamily: 'Rubik', fontWeight: 800, fontSize: ban > 0.1 ? 52 : cs, lineHeight: 1.22, letterSpacing: -1.5, color: K}}>
      <Words c={cap} T={T} d={0.18} gap={17} base={{}} acc={{background: bg, padding: '0 14px', marginLeft: -6, transform: 'rotate(-1.5deg)'}} anim={(q) => ({opacity: Math.min(1, q * 2)})} /></div>}
    {ban > 0 && <div style={{position: 'absolute', left: 80, top: 1318, width: 880, display: 'flex', alignItems: 'center', gap: 28, transform: `translateY(${(1 - ban) * 700}px) rotate(${1.5 + (1 - ban) * 14}deg)`}}><Cover w={560} style={{border: '10px solid #fff', boxShadow: '0 12px 26px rgba(0,0,0,.35)'}} /><div style={{fontFamily: 'Dela', fontSize: 40, lineHeight: 1.12, color: K}}>Весь подкаст на YouTube</div></div>}
    <End c={c} th={{bg: <AbsoluteFill style={{background: COL[P.n % 4], overflow: 'hidden'}}><svg width={1080} height={1920}><Burst x={540} y={860} r={900} c={COL[(P.n + 2) % 4]} rot={st * 2} n={18} /></svg></AbsoluteFill>, ink: K, ac: '#FFFDF7', acInk: K, big: {fontFamily: 'Dela', letterSpacing: -4}, txt: {fontFamily: 'Rubik', fontWeight: 700}, radius: 18, from: 'scale', rot: -2, nameSize: 124, coverStyle: {border: '12px solid #fff', boxSizing: 'border-box'}}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- ЧЕРТЁЖ: cobalt sheet, white lines, a drawing that follows the thought
const CB = '#1438D6', YE = '#FFD84A';
const Sheet = () => <AbsoluteFill style={{background: CB}}><svg width={1080} height={1920}><defs><pattern id="b1" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="2" /></pattern></defs><rect width="1080" height="1920" fill="url(#b1)" /></svg></AbsoluteFill>;
const Tx: React.FC<{x: number; y: number; s?: number; c?: string; a?: any; o?: number; children: any}> = ({x, y, s = 40, c = '#fff', a = 'middle', o = 1, children}) => <text x={x} y={y} fill={c} opacity={o} textAnchor={a} fontFamily="JBMono" fontWeight={700} fontSize={s} stroke="none">{children}</text>;
const Draw: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P} = c, ev: Ev[] = P.ev.filter((v: Ev) => v.k === 'chart'), t = (n: string, i = 0) => ev.filter((v) => v.v === n)[i]?.t ?? 1e9, k = (n: string, d = 0.9, i = 0) => e(T, t(n, i), d, INOUT);
  const base = <path d="M40 440 H900 M40 440 V30" stroke="#fff" strokeWidth="5" />;
  if (P.id === 'dofamin') { const u = k('up', 1.4), l = k('loop', 1.2), d = k('down', 1.6);
    return <g>{base}<Tx x={56} y={62} a="start" s={36}>дофамин</Tx>
      <path d="M40 400 C 180 390, 220 330, 320 230 S 460 90, 560 80" stroke={YE} strokeWidth="12" strokeDasharray="800" strokeDashoffset={800 * (1 - u)} opacity={d > 0 ? 0.35 : 1} /><Tx x={300} y={130} c={YE} o={u * (1 - d)} s={42}>спорт, книги</Tx>
      <path d="M560 80 C 760 60, 820 260, 640 300 S 420 300, 380 330 m0 0 l38 -40 m-38 40 l52 22" stroke="#fff" strokeWidth="8" strokeDasharray="1100" strokeDashoffset={1100 * (1 - l)} opacity={1 - d * 0.7} /><Tx x={650} y={385} o={l * (1 - d)} s={38}>хочет ещё</Tx>
      <path d="M40 420 L120 240 L200 410 L290 260 L380 415 L470 290 L560 420 L650 330 L740 425 L860 400" stroke="#FF8F7A" strokeWidth="10" strokeDasharray="1700" strokeDashoffset={1700 * (1 - d)} /><Tx x={560} y={210} c="#FF8F7A" o={d} s={42}>лента, сладкое</Tx></g>; }
  if (P.id === 'planka') { const f = k('flat'), a = k('step1'), b = k('step2'), q = k('step3', 0.8), step = (x: number, h: number, o: number, l: string) => <g opacity={Math.min(1, o * 2)}><rect x={x} y={440 - h * o} width={190} height={h * o} fill={YE} fillOpacity={0.18 + 0.14 * o} stroke={YE} strokeWidth="6" /><Tx x={x + 95} y={440 - h - 22} s={34} o={o}>{l}</Tx></g>;
    return <g>{base}<g opacity={Math.min(1, f * 2)}><rect x={50} y={360} width={190} height={80} stroke="#fff" strokeWidth="6" /><Tx x={145} y={336} s={34} o={f}>5 лет</Tx></g>{step(262, 150, a, 'чуть дороже')}{step(474, 235, b, 'раз в месяц')}{step(686, 330, q, 'ещё выше')}</g>; }
  if (P.id === 'stress') { const L = ['не выспалась', 'опаздываю', 'работа', 'терплю'], calm = k('calm', 1.4), z = k('zero', 1);
    return <g>{base}<Tx x={56} y={62} a="start" s={36} o={1 - calm}>стресс</Tx>{L.map((l, i) => { const o = k(`bar${i + 1}`, 0.6), h = (110 + i * 80) * o * (1 - calm * 0.75) * (1 - z); return <g key={l} opacity={Math.min(1, o * 3)}><rect x={62 + i * 212} y={440 - h} width={176} height={h} fill="#FF8F7A" fillOpacity={0.35 + i * 0.18} stroke="#FF8F7A" strokeWidth="5" /><Tx x={150 + i * 212} y={478} s={28} o={o}>{l}</Tx></g>; })}<g opacity={calm}><path transform="translate(80 0)" d="M560 60 a80 80 0 1 0 70 120 a62 62 0 1 1 -70 -120" fill={YE} stroke="none" /><Tx x={340} y={150} c={YE} s={46}>спать в 21–22</Tx></g></g>; }
  // telo
  const tg = k('tight', 0.7), op = k('open', 0.7), tg2 = k('tight', 0.7, 1), op2 = k('open', 0.7, 1), sg = k('signal', 1.2), open = Math.max(op - tg2, op2), tight = Math.max(tg - op, tg2 - op2), arm = 90 * open - 50 * tight, col = open > 0.4 ? YE : tight > 0.4 ? '#FF8F7A' : '#fff';
  return <g stroke={col} strokeWidth="10"><circle cx={450} cy={110 + tight * 26} r={58} /><path d={`M450 ${170 + tight * 26} V330 M450 330 L${390 + tight * 30} 445 M450 330 L${510 - tight * 30} 445`} /><path d={`M450 215 Q ${380 - arm * 0.5} ${255 - arm * 0.4} ${330 - arm * 1.6 + tight * 60} ${300 - arm * 1.6} M450 215 Q ${520 + arm * 0.5} ${255 - arm * 0.4} ${570 + arm * 1.6 - tight * 60} ${300 - arm * 1.6}`} />
    {[0, 1, 2].map((i) => <circle key={i} cx={450} cy={240} r={(60 + ((T * 90 + i * 110) % 330))} stroke={YE} strokeWidth="5" opacity={sg * (1 - ((T * 90 + i * 110) % 330) / 330)} />)}
    <Tx x={730} y={110} c={col} s={46} o={open}>обнять</Tx><Tx x={740} y={110} c={col} s={46} o={tight}>сжаться</Tx><Tx x={170} y={110} c={YE} s={44} o={sg}>интуиция</Tx></g>;
};
export const Chertezh: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, first = P.ev.find((v: Ev) => v.k === 'chart')?.t ?? 1e9, d = e(T, first - 0.7, 0.6, INOUT), fs = mix(fitBox(P.title, 900, 420, 128, 0.56, 1.06), 46, d);
  const X = 70, Y = 806, W = 940, H = 540, sw = c.si ? 1 - e(c.ss, 0, 0.4, INOUT) : 0;
  return <AbsoluteFill style={{color: '#fff'}}><Sheet />
    <div style={{position: 'absolute', left: 70, top: mix(270, 200, d), width: 940, fontFamily: 'Golos', fontWeight: 800, fontSize: fs, lineHeight: 1.06, letterSpacing: -fs * 0.03, color: d > 0.5 ? '#fff' : YE, opacity: (1 - ban) * (1 - 2 * Math.min(d, 1 - d)), whiteSpace: d > 0.5 ? 'nowrap' : 'normal'}}>{P.title}</div>
    <svg width={940} height={500} viewBox="0 0 940 500" style={{position: 'absolute', left: 70, top: 280, opacity: d * (1 - ban)}} fill="none" strokeLinecap="round" strokeLinejoin="round"><Draw c={c} /></svg>
    {ban > 0 && <div style={{position: 'absolute', left: 70, top: 196, width: 940, height: 580, clipPath: `inset(0 ${(1 - ban) * 100}% 0 0)`}}><Cover w={900} style={{border: '5px solid #fff', boxSizing: 'border-box', marginLeft: 20}} /><div style={{fontFamily: 'JBMono', fontWeight: 700, fontSize: 36, textAlign: 'center', marginTop: 14, color: YE}}>полная версия на YouTube</div></div>}
    <Foot c={c} w={W} h={H} fx={W / 2} fy={235} s={0.72} push={0.04} style={{left: X, top: Y}} filter="saturate(.9) contrast(1.05) brightness(1.04)" />
    <div style={{position: 'absolute', left: X, top: Y, width: W, height: H, overflow: 'hidden'}}>{sw > 0 && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', top: i * 90, left: i % 2 ? 'auto' : 0, right: i % 2 ? 0 : 'auto', height: 91, width: `${100 * sw}%`, background: CB}} />)}</div>
    <svg width={1080} height={1920} style={{position: 'absolute'}} fill="none" stroke="#fff" strokeWidth="6">{[[X, Y, 1, 1], [X + W, Y, -1, 1], [X, Y + H, 1, -1], [X + W, Y + H, -1, -1]].map(([x, y, a, b], i) => <path key={i} d={`M${x - 16 * a} ${y + 60 * b} V${y - 16 * b} H${x + 60 * a}`} />)}<path d={`M${X} ${Y + H + 34} h${W * Math.min(1, T / c.talk)}`} stroke={YE} strokeWidth="8" /></svg>
    {cap && <div style={{position: 'absolute', left: 70, width: 890, top: 1400, fontFamily: 'Golos', fontWeight: 700, fontSize: 58, lineHeight: 1.24, letterSpacing: -1}}>
      <Words c={cap} T={T} d={0.08} gap={15} base={{}} acc={{color: YE}} anim={(q) => ({opacity: q > 0.5 ? 1 : 0.18})} /></div>}
    <End c={c} th={{bg: <Sheet />, ink: '#fff', ac: YE, acInk: '#0B1F7A', big: {fontFamily: 'Golos', fontWeight: 800, letterSpacing: -5}, txt: {fontFamily: 'Golos', fontWeight: 600}, phoneFont: {fontFamily: 'Golos'}, radius: 0, align: 'left', from: 'left', nameSize: 158, coverStyle: {border: '5px solid #fff', boxSizing: 'border-box'}}} />
  </AbsoluteFill>;
};
