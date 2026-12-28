import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import RU from './plan_ru.json';
import KK from './plan_kk.json';

loadFont({family: 'Onest', url: staticFile('fonts/Onest.ttf'), weight: '100 900'});
loadFont({family: 'Unbounded', url: staticFile('fonts/Unbounded.ttf'), weight: '200 900'});
loadFont({family: 'Marck', url: staticFile('fonts/MarckScript.ttf'), weight: '400'});
loadFont({family: 'Caveat', url: staticFile('fonts/Caveat.ttf'), weight: '400 700'});
loadFont({family: 'Mont', url: staticFile('fonts/Montserrat.ttf'), weight: '100 900'});   // Unbounded and Marck have no Kazakh letters

const CREAM = '#FFF4E4', GOLD = '#F6B860', RED = '#E8383F', NIGHT = '#120B26', PLUM = '#2A1650', LILAC = '#A993F0', CX = 1410;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), IO = Easing.bezier(0.65, 0, 0.35, 1);
const e = (t: number, a: number, d: number, f = OUT) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: f});
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const TEL = '+7 700 355 70 41';

const TX = {
  ru: {disp: 'Unbounded', dw: 800, ds: 1, hand: 'Marck', hw: 400, hs: 1, over: 'Онлайн-интенсив', name: ['Душа,', 'ум, тело'], full: 'Душа, ум, тело', sub: 'для тех, кто хочет жить от души', date: '3 января, онлайн',
    who: 'Айша Аятхановна', role: 'доктор, онкогинеколог, маммолог, психолог',
    list: ['Интенсив для вас, если', ['много работаете, а денег больше не становится', 'здоровье уже не выдерживает', 'всё перепробовали, а ответа нет']],
    nums: [['15', 'лет поиска'], ['150', 'миллионов вложено в этот путь']], cage: ['Что даст интенсив', ['страх', 'вина', 'обиды', 'тревога', 'сомнения'], 'Душе снова есть чем дышать'],
    triad: ['Когда всё на своих местах', [['Душа', 'ведёт'], ['Ум', 'исполняет'], ['Тело', 'делает']]],
    come: 'Приходите на интенсив', gives: ['Понять, где вы застряли в уме', 'Убрать решётки страха и вины', 'Услышать свою душу и жить от неё'], ask: 'Напишите в WhatsApp', word: 'слово «ИНТЕНСИВ»', tail: 'и получите полную информацию'},
  kk: {disp: 'Mont', dw: 900, ds: 1.1, hand: 'Caveat', hw: 700, hs: 1.12, over: 'Онлайн-интенсив', name: ['Жан,', 'ақыл, тән'], full: 'Жан, ақыл, тән', sub: 'жан қалауымен өмір сүргісі келетіндерге', date: '3 қаңтар, онлайн',
    who: 'Айша Аятханқызы', role: 'дәрігер, онкогинеколог, маммолог, психолог',
    list: ['Интенсив сізге керек, егер', ['ісіңіз бір орында тұрып қалса', 'шаршасаңыз, күшіңіз қалмаса', 'бәрін өзіңіз бақылауға мәжбүр болсаңыз', 'енді не істеріңізді білмесеңіз']],
    nums: [], cage: ['Интенсивте не істейміз', ['қорқыныш', 'үрей', 'кінә', 'өкпе', 'күмән'], 'Жанға жол ашамыз'],
    triad: ['Бәрі өз орнында болғанда', [['Жан', 'басқарады'], ['Ақыл', 'орындайды'], ['Тән', 'қозғалады']]],
    come: 'Интенсивке келіңіз', gives: ['Ақылдың түрмесінен шығу', 'Қорқыныш пен өкпе-ренішті босату', 'Жаныңызды тыңдап өмір сүру'], ask: 'WhatsApp-қа жазыңыз:', word: '«ИНТЕНСИВ»', tail: 'және толық ақпарат алыңыз'},
} as const;
type X = any;

const Night: React.FC<{T: number}> = ({T}) => <AbsoluteFill style={{background: NIGHT}}>
  {[[22, 26, PLUM, 900, 0.9, 0.21], [80, 74, '#5A1838', 820, 0.7, 0.17], [58, 12, '#1B2C5E', 760, 0.7, 0.26]].map(([x, y, c, r, o, v], i) =>
    <div key={i} style={{position: 'absolute', width: +r * 2, height: +r * 2, left: `calc(${+x + Math.sin(T * +v + i) * 4}% - ${r}px)`, top: `calc(${+y + Math.cos(T * +v + i * 2) * 5}% - ${r}px)`, background: `radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 66%)`, opacity: +o}} />)}
</AbsoluteFill>;
const Threads: React.FC<{T: number; calm: number; y: number; draw: number; amp?: number}> = ({T, calm, y, draw, amp = 150}) => <svg width={1920} height={1080} style={{position: 'absolute'}}>
  {[LILAC, GOLD, RED].map((c, j) => { let d = ''; for (let i = 0; i <= 160 * draw; i++) { const u = i / 160, A = amp * (1 - calm * 0.86) * Math.sin(Math.PI * u) ** 0.8;
    const v = Math.sin(u * (7 + j * 2.1) + T * (0.9 + j * 0.23) + j * 2) * 0.6 + Math.sin(u * (15 - j * 2) - T * (0.7 + j * 0.2) + j) * 0.4 * (1 - calm); d += `${i ? 'L' : 'M'}${(-20 + u * 1960).toFixed(1)} ${(y + v * A + (j - 1) * 10 * (1 - calm)).toFixed(1)}`; }
    return <path key={j} d={d} fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />; })}
</svg>;
const Core: React.FC<{x: number; y: number; r: number; T: number; o?: number}> = ({x, y, r, T, o = 1}) => { const b = 1 + 0.05 * Math.sin(T * 2.2); return <>
  <div style={{position: 'absolute', left: x - r * 3.2, top: y - r * 3.2, width: r * 6.4, height: r * 6.4, background: 'radial-gradient(circle, rgba(246,184,96,.42) 0%, rgba(232,56,63,.16) 38%, rgba(0,0,0,0) 68%)', opacity: o, transform: `scale(${b})`}} />
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle at 42% 38%, #FFF8EA 0%, #FFDFA2 40%, #F6B860 76%, #EE8F4E 100%)', opacity: o, transform: `scale(${b})`}} /></>; };
const Wa: React.FC<{s: number}> = ({s}) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2a9.900 9.900 0 0 0-8.500 15L2 22l5.200-1.400A9.900 9.900 0 1 0 12 2z" fill="#25C45F" /><path d="M8.700 7c-.3-.6-.5-.6-.8-.6-.7 0-1.700.8-1.700 2.300 0 1.600 1.100 3.100 1.300 3.300.2.3 2.300 3.600 5.600 4.900 2.700 1.100 3.300.7 3.900.7.6-.1 1.900-.8 2.100-1.500.3-.8.3-1.400.2-1.500-.1-.2-.3-.2-.6-.4l-2-1c-.3-.1-.5-.1-.7.2l-.9 1.100c-.2.2-.4.2-.6.1a8 8 0 0 1-4-3.500c-.2-.3 0-.5.1-.6l.6-.7c.2-.3.2-.5.1-.7z" fill="#fff" transform="translate(-.4 .2) scale(.97)" /></svg>;

// ---------- captions: every word lights up as it is spoken ----------
const Caps: React.FC<{P: X; T: number; tx: X}> = ({P, T, tx}) => {
  const c = P.caps.find((x: X) => T >= x.a && T < x.b); if (!c) return null;
  const q0 = e(T, c.a, 0.22), big = !!c.big;
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: big ? 104 : 66, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: big ? 26 : 15, padding: '0 170px', opacity: q0}}>
    {c.w.map((w: X, i: number) => { const q = e(T, w.t - 0.07, 0.26); return <span key={i} style={{display: 'inline-block', fontFamily: big ? tx.disp : 'Onest', fontWeight: big ? (w.c ? tx.dw : 600) : 700, fontSize: big ? (w.c ? 100 : 66) * tx.ds : 54, lineHeight: 1.2, letterSpacing: big ? -2 : -0.4, color: w.c ? GOLD : CREAM, opacity: big ? q : mix(0.42, 1, q), transform: `translateY(${big ? (1 - q) * 30 : (1 - q) * 5}px)`, textShadow: '0 2px 5px rgba(10,4,30,.75), 0 4px 26px rgba(10,4,30,.8)'}}>{w.w}</span>; })}
  </div>;
};

// ---------- full screens ----------
const Title: React.FC<{T: number; D: number; tx: X}> = ({T, D, tx}) => <AbsoluteFill><Night T={T} />
  <Threads T={T} calm={e(T, 0.4, 2.4, IO)} y={800} draw={e(T, 0, 1.3, IO)} amp={230} />
  <AbsoluteFill style={{transform: `scale(${1 + T * 0.008})`, transformOrigin: '30% 45%'}}>
    <div style={{position: 'absolute', left: 150, top: 150, fontFamily: tx.hand, fontWeight: tx.hw, fontSize: 92 * tx.hs, lineHeight: 1.2, color: GOLD, clipPath: `inset(-20% ${(1 - e(T, 0.15, 0.7, IO)) * 104 - 4}% -20% -4%)`}}>{tx.over}</div>
    {tx.name.map((n: string, i: number) => <div key={n} style={{position: 'absolute', left: 142, top: 262 + i * 208, height: 226, overflow: 'hidden'}}><div style={{fontFamily: tx.disp, fontWeight: tx.dw, fontSize: 176 * tx.ds, lineHeight: 1.22, letterSpacing: -8, whiteSpace: 'nowrap', color: CREAM, transform: `translateY(${(1 - e(T, 0.4 + i * 0.16, 0.85)) * 108}%)`}}>{n}</div></div>)}
    <div style={{position: 'absolute', left: 152, top: 872, fontFamily: 'Onest', fontWeight: 600, fontSize: 48, color: CREAM, opacity: e(T, 1.2, 0.6), transform: `translateY(${(1 - e(T, 1.2, 0.7)) * 24}px)`}}>{tx.sub}</div>
    <div style={{position: 'absolute', right: 150, top: 164, background: RED, borderRadius: 14, padding: '14px 30px 17px', fontFamily: 'Onest', fontWeight: 700, fontSize: 46, color: CREAM, opacity: e(T, 1.0, 0.4), transform: `translateX(${(1 - e(T, 1.0, 0.7)) * 60}px)`}}>{tx.date}</div>
  </AbsoluteFill>
  <AbsoluteFill style={{background: CREAM, opacity: 0.6 * (1 - e(T, 0, 0.3))}} /><AbsoluteFill style={{background: NIGHT, opacity: e(T, D - 0.3, 0.28, IO)}} />
</AbsoluteFill>;
const End: React.FC<{T: number; D: number; tx: X}> = ({T, D, tx}) => {
  const q = (a: number) => ({opacity: e(T, a, 0.6), transform: `translateY(${(1 - e(T, a, 0.8)) * 34}px)`}), pulse = 1 + 0.016 * Math.sin(Math.max(T - 4.5, 0) * 3.4) * e(T, 4.5, 1);
  return <AbsoluteFill><Night T={T + 20} /><Threads T={T} calm={e(T, 0.5, 5, IO)} y={985} draw={e(T, 0, 2, IO)} amp={110} />
    <div style={{position: 'absolute', left: 120, top: 120, width: 1000}}>
      <div style={{fontFamily: tx.hand, fontWeight: tx.hw, fontSize: 84 * tx.hs, color: GOLD, lineHeight: 1.1, ...q(0.2)}}>{tx.come}</div>
      <div style={{fontFamily: tx.disp, fontWeight: tx.dw, fontSize: 102 * tx.ds, lineHeight: 1.15, letterSpacing: -4, whiteSpace: 'nowrap', color: CREAM, marginTop: 14, ...q(0.45)}}>{tx.full}</div>
      <div style={{display: 'inline-block', marginTop: 26, background: RED, borderRadius: 14, padding: '10px 26px 13px', fontFamily: 'Onest', fontWeight: 700, fontSize: 44, color: CREAM, ...q(0.8)}}>{tx.date}</div>
      <div style={{marginTop: 56}}>{tx.gives.map((g: string, i: number) => <div key={g} style={{display: 'flex', gap: 24, alignItems: 'center', fontFamily: 'Onest', fontWeight: 500, fontSize: 45, lineHeight: 1.3, color: CREAM, marginBottom: 24, ...q(1.3 + i * 0.45)}}><svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth={3.200} strokeLinecap="round" strokeLinejoin="round" style={{flex: 'none'}}><path d="M4 12.500l5.500 5.500L20 6.500" strokeDasharray={26} strokeDashoffset={26 * (1 - e(T, 1.5 + i * 0.45, 0.5))} /></svg>{g}</div>)}</div>
    </div>
    <div style={{position: 'absolute', right: 110, top: 270, width: 640, boxSizing: 'border-box', background: CREAM, borderRadius: 28, padding: '44px 44px 46px', transform: `scale(${(0.94 + 0.06 * e(T, 2.8, 0.7)) * pulse})`, opacity: e(T, 2.8, 0.5)}}>
      <div style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 45, color: NIGHT, lineHeight: 1.25}}>{tx.ask}<br /><span style={{color: RED}}>{tx.word}</span></div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 30}}><Wa s={70} /><span style={{fontFamily: 'Onest', fontWeight: 800, fontSize: 56, letterSpacing: -1.2, color: NIGHT, whiteSpace: 'nowrap'}}>{TEL}</span></div>
      <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 36, color: '#4E4163', marginTop: 24}}>{tx.tail}</div>
    </div>
    <div style={{position: 'absolute', right: 110, top: 760, width: 640, textAlign: 'center', color: CREAM, fontFamily: 'Onest', fontWeight: 600, fontSize: 36, lineHeight: 1.3, ...q(3.4)}}>{tx.who}</div>
    <AbsoluteFill style={{background: NIGHT, opacity: Math.max(1 - e(T, 0, 0.4), e(T, D - 0.9, 0.86, IO))}} />
  </AbsoluteFill>;
};

// ---------- pictures on the right ----------
const Panel: React.FC<{T: number; title: string; tx: X; children: React.ReactNode}> = ({T, title, tx, children}) => { const k = e(T, 0, 0.6); return <AbsoluteFill>
  <div style={{position: 'absolute', left: 740, top: 0, width: 1180, height: 1080, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)', transform: `translateX(${(1 - k) * 220}px)`, opacity: mix(0.6, 1, k)}}><div style={{position: 'absolute', left: -740, width: 1920, height: 1080}}><Night T={T + 9} /></div></div>
  <div style={{position: 'absolute', left: 1010, width: 850, top: 96, fontFamily: tx.hand, fontWeight: tx.hw, fontSize: 70 * tx.hs, lineHeight: 1.12, color: GOLD, clipPath: `inset(-20% ${(1 - e(T, 0.15, 0.7, IO)) * 104 - 4}% -20% -4%)`}}>{title}</div>{children}</AbsoluteFill>; };
const List: React.FC<X> = ({T, ev, tx}) => { const it = tx.list[1], h = it.length > 3 ? 158 : 200; return <Panel T={T} title={tx.list[0]} tx={tx}>
  {it.map((s: string, i: number) => { const q = e(T, ev[i] - 0.15, 0.6), next = ev[i + 1] ?? 1e9, on = q * (1 - 0.35 * e(T, next, 0.5)); return <div key={s} style={{position: 'absolute', left: 1010, top: 226 + i * h, width: 800, height: h, display: 'flex', alignItems: 'center', gap: 32}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 800 * q, height: 3, background: 'rgba(255,244,228,.28)'}} />
    <div style={{flex: 'none', width: 22, height: 22, borderRadius: 11, background: RED, transform: `scale(${q})`}} />
    <div style={{fontFamily: 'Onest', fontWeight: 700, fontSize: h > 180 ? 50 : 45, lineHeight: 1.18, color: CREAM, opacity: on, transform: `translateX(${(1 - q) * 46}px)`}}>{s}</div></div>; })}</Panel>; };
const Nums: React.FC<X> = ({T, ev, tx}) => <Panel T={T} title={tx.who} tx={tx}>
  {tx.nums.map(([n, s]: [string, string], i: number) => { const q = e(T, ev[i] - 0.1, 0.5), v = Math.round(+n * e(T, ev[i] - 0.1, 1.1)); return <div key={s} style={{position: 'absolute', left: 1004, top: 216 + i * 330, opacity: q}}>
    <div style={{fontFamily: tx.disp, fontWeight: 900, fontSize: 208, lineHeight: 1.08, letterSpacing: -10, color: i ? GOLD : CREAM}}>{i ? '>' : ''}{v}</div>
    <div style={{fontFamily: 'Onest', fontWeight: 600, fontSize: 46, color: CREAM, marginTop: 2, marginLeft: 8}}>{s}</div></div>; })}</Panel>;
const Cage: React.FC<X> = ({T, D, ev, tx}) => { const n = tx.cage[1].length, open = (i: number) => e(T, mix(ev[2], ev[4], i / (n - 1)) + (tx === TX.kk ? 0.6 : 0), 0.9, IO), all = open(n - 1); void D; return <Panel T={T} title={tx.cage[0]} tx={tx}>
  <Core x={CX} y={516} r={mix(70, 132, all)} T={T} o={e(T, 0.2, 0.7) * mix(0.62, 1, all)} />
  {tx.cage[1].map((w: string, i: number) => { const q = e(T, 0.15 + i * 0.09, 0.5), u = open(i), x = CX + (i - 2) * 168; return <React.Fragment key={w}>
    <div style={{position: 'absolute', left: x - 9, top: 246 - u * 760, width: 18, height: 540 * q, borderRadius: 9, background: 'linear-gradient(90deg,#6E5CB4,#C8B9F7 45%,#5B4A9C)', opacity: 1 - u}} />
    <div style={{position: 'absolute', left: x - 150, width: 300, top: (i % 2 ? 200 : 796) - u * 60, textAlign: 'center', fontFamily: 'Onest', fontWeight: 700, fontSize: 36, color: CREAM, opacity: q * (1 - u)}}>{w}</div></React.Fragment>; })}
  <div style={{position: 'absolute', left: CX - 460, width: 920, top: 782, textAlign: 'center', fontFamily: tx.disp, fontWeight: 700, fontSize: 44 * tx.ds, letterSpacing: -1, color: CREAM, opacity: e(T, ev[4] + (tx === TX.kk ? 1.1 : 0.7), 0.6)}}>{tx.cage[2]}</div></Panel>; };
const Triad: React.FC<X> = ({T, ev, tx}) => { const C = [GOLD, LILAC, RED]; return <Panel T={T} title={tx.triad[0]} tx={tx}>{tx.triad[1].map(([n, v]: [string, string], i: number) => { const y = 236 + i * 212, q = e(T, ev[i] - 0.15, 0.6); return <React.Fragment key={n}>
  {i > 0 && <div style={{position: 'absolute', left: 1072, top: y - 84, width: 6, height: 78 * q, background: `linear-gradient(${C[i - 1]}, ${C[i]})`, borderRadius: 3}} />}
  <div style={{position: 'absolute', left: 1013, top: y + 2, width: 124, height: 124, borderRadius: '50%', background: C[i], opacity: q, transform: `scale(${0.5 + 0.5 * q})`, boxShadow: `0 0 ${60 + 14 * Math.sin(T * 2 + i)}px ${C[i]}88`}} />
  <div style={{position: 'absolute', left: 1186, top: y + 22, whiteSpace: 'nowrap', fontFamily: tx.disp, fontWeight: 700, fontSize: 58 * tx.ds, lineHeight: 1.35, letterSpacing: -2, color: CREAM, opacity: q, transform: `translateX(${(1 - q) * 40}px)`}}>{n} <span style={{color: C[i] === RED ? '#FF7F7A' : C[i]}}>{v}</span></div></React.Fragment>; })}</Panel>; };
const DateP: React.FC<X> = ({T, ev, tx}) => { const q = e(T, ev[0] - 0.05, 0.7); return <Panel T={T} title={tx.over} tx={tx}>
  <div style={{position: 'absolute', left: 990, top: 170, fontFamily: tx.disp, fontWeight: 900, fontSize: 470, lineHeight: 1.1, letterSpacing: -20, color: GOLD, opacity: q, transform: `scale(${mix(0.8, 1, q)})`, transformOrigin: '20% 60%'}}>3</div>
  <div style={{position: 'absolute', left: 1330, top: 384, fontFamily: tx.disp, fontWeight: 900, fontSize: 112, letterSpacing: -4, color: CREAM, opacity: e(T, ev[0] + 0.3, 0.6), transform: `translateX(${(1 - e(T, ev[0] + 0.3, 0.7)) * 50}px)`}}>қаңтар</div>
  <div style={{position: 'absolute', left: 1010, top: 716, fontFamily: tx.disp, fontWeight: 800, fontSize: 84, letterSpacing: -3, color: CREAM, whiteSpace: 'nowrap', opacity: e(T, ev[0] + 1.2, 0.6)}}>{tx.full}</div></Panel>; };
const Name: React.FC<X> = ({T, D, tx}) => { const out = e(T, D - 0.45, 0.42, IO), a = e(T, 0, 0.7, IO); return <div style={{position: 'absolute', left: 96, top: 84, clipPath: `inset(-10% ${out * 104}% -10% 0)`, filter: 'drop-shadow(0 2px 14px rgba(10,4,30,.7))'}}>
  <div style={{fontFamily: tx.disp, fontWeight: 700, fontSize: 56 * tx.ds, letterSpacing: -1.5, color: CREAM, clipPath: `inset(-10% ${(1 - a) * 100}% -10% 0)`}}>{tx.who}</div>
  <div style={{fontFamily: 'Onest', fontWeight: 600, fontSize: 33, color: CREAM, opacity: e(T, 0.3, 0.6), marginTop: 8}}>{tx.role}</div></div>; };
const PIC: Record<string, React.FC<X>> = {list: List, nums: Nums, cage: Cage, triad: Triad, date: DateP, name: Name, title: Title, end: End};

const Promo: React.FC<{lang: 'ru' | 'kk'}> = ({lang}) => {
  const f = useCurrentFrame(), P: X = lang === 'ru' ? RU : KK, tx: X = TX[lang], T = f / 25;
  const s = P.shots.filter((x: X) => x.o <= f).slice(-1)[0], card = !s.cam;
  return <AbsoluteFill>
    {P.beats.filter((b: X) => f >= b.a && f < b.b).map((b: X) => { const C = PIC[b.k]; return <C key={b.k + b.a} T={(f - b.a) / 25} D={(b.b - b.a) / 25} ev={(b.ev || []).map((x: number) => x - b.a / 25)} tx={tx} />; })}
    {!card && <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(14,6,34,.86) 0%, rgba(14,6,34,.5) 16%, rgba(14,6,34,0) 36%)'}} />}
    {!card && <Caps P={P} T={T} tx={tx} />}
  </AbsoluteFill>;
};
registerRoot(() => <>{(['ru', 'kk'] as const).map((l) => <Composition key={l} id={l} component={Promo} defaultProps={{lang: l}} durationInFrames={(l === 'ru' ? RU : KK).frames} fps={25} width={1920} height={1080} />)}</>);
