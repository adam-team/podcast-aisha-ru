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
  ru: {disp: 'Unbounded', dw: 800, ds: 1, hand: 'Marck', hw: 400, hs: 1, over: 'Онлайн-интенсив', name: ['Душа,', 'ум, тело'], full: 'Душа, ум, тело', sub: 'для тех, кто хочет жить от души', date: '3 января, онлайн', logo: ['АЙША', 'Аятхановна', 'УМ · ДУША · ТЕЛО'],
    come: 'Приходите на интенсив', gives: ['Понять, где вы застряли в уме', 'Убрать решётки страха и вины', 'Услышать свою душу и жить от неё'], ask: ['Хотите участвовать?', 'Напишите в WhatsApp'], tail: 'и получите от меня полную информацию',
    list: ['Кому нужен интенсив', [['work', 'Работаете без остановки,', 'а денег больше не становится'], ['heart', 'Здоровье сдаёт', 'раньше, чем дела'], ['maze', 'Всё перепробовали,', 'а ответа так и нет']]],
    mind: ['Кто у вас руководит?', 'ум', 'душа', 'отличный исполнитель', 'руководитель'], cage: ['Как выйти из ума', ['страх', 'вина', 'обиды', 'тревога', 'сомнения'], 'Душа снова живёт'],
    triad: ['Когда душе дают вдох', [['Душа', 'ведёт'], ['Ум', 'исполняет'], ['Тело', 'делает']]]},
  kk: {disp: 'Mont', dw: 900, ds: 1.1, hand: 'Caveat', hw: 700, hs: 1.12, over: 'Онлайн-интенсив', name: ['Жан,', 'ақыл, тән'], full: 'Жан, ақыл, тән', sub: 'жан қалауымен өмір сүргісі келетіндерге', date: '3 қаңтар, онлайн', logo: ['АЙША', 'Аятханқызы', 'АҚЫЛ · ЖАН · ТӘН'],
    come: 'Интенсивке келіңіз', gives: ['Ақылдың түрмесінен шығу', 'Қорқыныш пен өкпе-ренішті босату', 'Жаныңызды тыңдап өмір сүру'], ask: ['Қатысқыңыз келе ме?', 'WhatsApp-қа жазыңыз'], tail: 'және толық ақпарат алыңыз',
    list: ['Интенсив кімге керек?', [['work', 'Бизнес бір орында', 'тұрып қалды'], ['battery', 'Шаршадыңыз,', 'күшіңіз қалмады'], ['eye', 'Бәрін өзіңіз', 'бақылап жүрсіз'], ['maze', 'Не істеріңізді', 'білмейсіз']]],
    areas: ['Қай жерде қиын?', [['pair', 'Қарым-қатынаста', ''], ['coin', 'Бизнесте, ақшада', ''], ['mirror', 'Өзімді жоғалтып алдым', '']]],
    mind: ['Кім басқаруы керек?', 'ақыл', 'жан', 'орындаушы, көмекші', 'басшы'], cage: ['Интенсивте не істейміз?', ['қорқыныш', 'үрей', 'кінә', 'өкпе', 'күмән'], 'Жан босайды'],
    triad: ['', []]},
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
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: big ? 104 : 66, display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', columnGap: big ? 26 : 15, padding: '0 170px', opacity: q0}}>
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
const Logo: React.FC<{s: number; T: number; tx: X}> = ({s, T, tx}) => { const kk = tx.disp === 'Mont'; return <div style={{position: 'relative', width: 640 * s, height: 320 * s}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 640 * s, display: 'flex', justifyContent: 'center', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 158 * s, lineHeight: 1.15, letterSpacing: -5 * s, color: CREAM}}>{tx.logo[0].split('').map((c: string, i: number) => { const q = e(T, i * 0.09, 0.7); return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - q) * 70 * s}px)`, opacity: q}}>{c}</span>; })}</div>
  <div style={{position: 'absolute', left: 0, width: 640 * s, top: (kk ? 108 : 118) * s, textAlign: 'center', fontFamily: tx.hand, fontWeight: tx.hw, fontSize: (kk ? 150 : 124) * s, lineHeight: 1.2, color: RED, whiteSpace: 'nowrap', transform: 'rotate(-5deg)', clipPath: `inset(-30% ${(1 - e(T, 0.35, 0.8, IO)) * 115 - 15}% -30% -10%)`}}>{tx.logo[1]}</div>
  <div style={{position: 'absolute', left: 0, width: 640 * s, top: (kk ? 284 : 262) * s, textAlign: 'center', fontFamily: 'Onest', fontWeight: 600, fontSize: 27 * s, letterSpacing: 9 * s, color: CREAM, opacity: 0.92 * e(T, 0.9, 0.6)}}>{tx.logo[2]}</div></div>; };
const Insta: React.FC<{s: number}> = ({s}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={CREAM} strokeWidth={2}><rect x={3} y={3} width={18} height={18} rx={5.4} /><circle cx={12} cy={12} r={4.2} /><circle cx={17.2} cy={6.8} r={0.7} fill={CREAM} /></svg>;
const End: React.FC<{T: number; D: number; tx: X}> = ({T, D, tx}) => {
  const q = (a: number) => ({opacity: e(T, a, 0.6), transform: `translateY(${(1 - e(T, a, 0.8)) * 34}px)`}), pulse = 1 + 0.018 * Math.sin(Math.max(T - 6, 0) * 3.4) * e(T, 6, 1);
  return <AbsoluteFill><Night T={T + 20} /><Threads T={T} calm={e(T, 0.5, 5, IO)} y={985} draw={e(T, 0, 2, IO)} amp={110} />
    <div style={{position: 'absolute', left: 120, top: 116, width: 1040}}>
      <div style={{fontFamily: tx.hand, fontWeight: tx.hw, fontSize: 84 * tx.hs, color: GOLD, lineHeight: 1.1, ...q(0.2)}}>{tx.come}</div>
      <div style={{fontFamily: tx.disp, fontWeight: tx.dw, fontSize: 102 * tx.ds, lineHeight: 1.15, letterSpacing: -4, whiteSpace: 'nowrap', color: CREAM, marginTop: 14, ...q(0.5)}}>{tx.full}</div>
      <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 44, lineHeight: 1.25, color: CREAM, marginTop: 16, ...q(0.9)}}>{tx.sub}</div>
      <div style={{display: 'inline-block', marginTop: 28, background: RED, borderRadius: 14, padding: '10px 26px 13px', fontFamily: 'Onest', fontWeight: 700, fontSize: 44, color: CREAM, ...q(1.3)}}>{tx.date}</div>
      <div style={{marginTop: 48}}>{tx.gives.map((g: string, i: number) => <div key={g} style={{display: 'flex', gap: 24, alignItems: 'center', fontFamily: 'Onest', fontWeight: 500, fontSize: 43, lineHeight: 1.3, color: CREAM, marginBottom: 20, ...q(1.9 + i * 0.6)}}><svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth={3.200} strokeLinecap="round" strokeLinejoin="round" style={{flex: 'none'}}><path d="M4 12.500l5.500 5.500L20 6.500" strokeDasharray={26} strokeDashoffset={26 * (1 - e(T, 2.1 + i * 0.6, 0.5))} /></svg>{g}</div>)}</div>
    </div>
    <div style={{position: 'absolute', right: 125, top: 120, opacity: e(T, 0.9, 0.3)}}><Logo s={0.88} T={T - 0.9} tx={tx} /></div>
    <div style={{position: 'absolute', right: 110, top: 474, width: 620, boxSizing: 'border-box', background: CREAM, borderRadius: 26, padding: '34px 38px 38px', transform: `scale(${(0.94 + 0.06 * e(T, 3.8, 0.7)) * pulse})`, opacity: e(T, 3.8, 0.5)}}>
      <div style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 40, color: NIGHT, lineHeight: 1.25}}>{tx.ask[0]}<br />{tx.ask[1]}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 22}}><Wa s={68} /><span style={{fontFamily: 'Onest', fontWeight: 800, fontSize: 55, letterSpacing: -1.2, color: NIGHT, whiteSpace: 'nowrap'}}>{TEL}</span></div>
      <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 32, color: '#4E4163', marginTop: 18}}>{tx.tail}</div>
    </div>
    <div style={{position: 'absolute', right: 110, top: 846, width: 620, display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center', color: CREAM, fontFamily: 'Onest', fontWeight: 600, fontSize: 35, ...q(4.8)}}><Insta s={36} />@dr.aisha_ayatkhakyzy</div>
    <AbsoluteFill style={{background: NIGHT, opacity: Math.max(1 - e(T, 0, 0.4), e(T, D - 0.9, 0.86, IO))}} />
  </AbsoluteFill>;
};

// ---------- pictures on the right, drawn as she speaks ----------
const Txt: React.FC<{x: number; y: number; s?: number; c?: string; o?: number; f?: string; w?: number; children: React.ReactNode}> = ({x, y, s = 38, c = CREAM, o = 1, f = 'Onest', w = 600, children}) =>
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', fontFamily: f, fontWeight: w, fontSize: s, lineHeight: 1.18, color: c, opacity: o}}>{children}</div>;
const Panel: React.FC<{T: number; title: string; tx: X; children: React.ReactNode}> = ({T, title, tx, children}) => <AbsoluteFill>
  <div style={{position: 'absolute', left: 760, top: 0, width: 1160, height: 1080, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 24%)'}}><div style={{position: 'absolute', left: -760, width: 1920, height: 1080}}><Night T={T + 9} /></div></div>
  <Txt x={CX} y={72} f={tx.disp} w={tx.dw} s={48 * tx.ds} o={e(T, 0.1, 0.6)}>{title}</Txt>{children}</AbsoluteFill>;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} style={{position: 'absolute'}}>{children}</svg>;
const S = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
const IC: Record<string, React.ReactNode> = {
  work: <><rect x={3} y={8} width={18} height={12} rx={2.5} /><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13.500h18M12 12.500v2.500" /></>,
  heart: <><path d="M12 20s-8-4.800-8-10.600A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.400C20 15.200 12 20 12 20z" /><path d="M6.500 12.500h3l1.500-3 2 5 1.300-2h3.200" /></>,
  maze: <><path d="M4 4h16v16H4V8h12v8H8v-4h4" /></>,
  battery: <><rect x={3} y={8} width={16} height={9} rx={2.200} /><path d="M21.500 11v3M6 11v3" /></>,
  eye: <><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z" /><circle cx={12} cy={12} r={3} /></>,
  pair: <><circle cx={8} cy={8} r={3.200} /><circle cx={16.500} cy={9} r={2.700} /><path d="M2 20c0-4 2.500-6.500 6-6.500s6 2.500 6 6.500M15.500 14.500c3.500-.5 6.500 1.500 6.500 5.500" /></>,
  coin: <><circle cx={12} cy={12} r={8.500} /><path d="M8.500 8.500h7M8.500 11.500h7M12 11.500V17" /></>,
  mirror: <><ellipse cx={12} cy={9.500} rx={6} ry={7} strokeDasharray="2.600 2.200" /><path d="M12 16.500V21M8.500 21h7" /></>,
};
const List: React.FC<X> = ({T, ev, tx, src = 'list'}) => { const it = tx[src][1], h = it.length > 3 ? 206 : 262, r = it.length > 3 ? 70 : 84; return <Panel T={T} title={tx[src][0]} tx={tx}>
  {it.map(([ic, a, b]: string[], i: number) => { const p = e(T, 0.25 + i * 0.1, 0.6), q = e(T, ev[i] - 0.1, 0.7), y = 200 + i * h; return <React.Fragment key={a}>
    <div style={{position: 'absolute', left: 1020, top: y, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: r * 0.52, border: `3px solid ${q > 0.4 ? GOLD : 'rgba(255,244,228,.6)'}`, background: `rgba(246,184,96,${0.2 * q})`, boxShadow: `0 0 ${60 * q}px rgba(246,184,96,.35)`, opacity: p * mix(0.35, 1, q), transform: `scale(${mix(0.88, 1, q)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={r * 1.18} height={r * 1.18} viewBox="0 0 24 24" {...S} strokeWidth={1.700} stroke={q > 0.4 ? GOLD : CREAM} strokeDasharray={undefined}>{IC[ic]}</svg></div>
    <div style={{position: 'absolute', left: 1020 + r * 2 + 40, top: y, height: r * 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: q, transform: `translateX(${(1 - q) * 40}px)`, whiteSpace: 'nowrap'}}><div style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 45, lineHeight: 1.2, color: CREAM}}>{a}</div>{b && <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 38, lineHeight: 1.25, color: CREAM}}>{b}</div>}</div></React.Fragment>; })}</Panel>; };
const Areas: React.FC<X> = (p) => <List {...p} src="areas" />;
// the crown goes from the mind to the soul, the two change places
const Mind: React.FC<X> = ({T, ev, tx}) => { const k = e(T, ev[2] - 0.1, 1.3, IO), a = -Math.PI / 2 + k * Math.PI, R = 186, cy = 592, mx = CX + Math.cos(a) * R, my = cy + Math.sin(a) * R, sx = CX - Math.cos(a) * R, sy = cy - Math.sin(a) * R, cr = e(T, ev[2] - 0.1, 1.0, IO), rm = mix(118, 92, k), rs = mix(82, 122, k);
  const kx = mix(mx, sx, cr), ky = mix(my - rm, sy - rs, cr) - 62 - Math.sin(cr * Math.PI) * 40, no = e(T, ev[1], 0.5) * (1 - k);
  return <Panel T={T} title={tx.mind[0]} tx={tx}>
    <Svg><path d={`M${CX} ${cy - R} A ${R} ${R} 0 0 1 ${CX} ${cy + R} A ${R} ${R} 0 0 1 ${CX} ${cy - R}`} {...S} stroke={CREAM} strokeWidth={2.500} strokeDasharray="3 15" opacity={0.45 * e(T, 0.2, 0.7)} /></Svg>
    <div style={{position: 'absolute', left: mx - rm, top: my - rm, width: rm * 2, height: rm * 2, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #D8CCFF, #A993F0 55%, #6E5CB4)', transform: `translateX(${Math.sin(T * 30) * 5 * no}px)`}} />
    <Core x={sx} y={sy} r={rs} T={T} o={mix(0.55, 1, k)} />
    <Txt x={mx} y={my - 30} s={46} w={800} c={NIGHT}>{tx.mind[1]}</Txt><Txt x={sx} y={sy - 30} s={mix(38, 50, k)} w={800} c={NIGHT}>{tx.mind[2]}</Txt>
    <svg width={150} height={104} viewBox="0 0 150 104" style={{position: 'absolute', left: kx - 75, top: ky - 40, transform: `rotate(${Math.sin(cr * Math.PI) * 14 + no * Math.sin(T * 9) * 6}deg)`}}><path d="M12 92L4 24l36 28L75 6l35 46 36-28-8 68z" fill={GOLD} stroke={NIGHT} strokeWidth={5} strokeLinejoin="round" /></svg>
    <Txt x={CX} y={900} s={44} w={700} c={GOLD} o={e(T, ev[3] - 0.1, 0.6)}>{tx.mind[2]} — {tx.mind[4]}</Txt><Txt x={CX} y={962} s={38} o={e(T, ev[3] + 0.25, 0.6)}>{tx.mind[1]} — {tx.mind[3]}</Txt></Panel>; };
// fifteen years of a winding road that ends in light
const Nums: React.FC<X> = ({T, ev, tx}) => { const k = e(T, ev[0] - 0.2, 5.4, IO), N = 150, pt = (u: number) => [1010 + u * 800, 900 - u * 250 + Math.sin(u * 15) * 74 * (1 - u * 0.75)]; let d = ''; for (let i = 0; i <= N * k; i++) { const [x, y] = pt(i / N); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } const [hx, hy] = pt(k), done = e(T, ev[2] - 0.1, 0.9);
  const a = e(T, ev[0] - 0.1, 0.5), b = e(T, ev[1] - 0.1, 0.5);
  return <Panel T={T} title="Мой путь к этому состоянию" tx={tx}>
    <div style={{position: 'absolute', left: 1010, top: 190, opacity: a}}><span style={{fontFamily: tx.disp, fontWeight: 900, fontSize: 176, letterSpacing: -8, lineHeight: 1, color: CREAM}}>{Math.round(15 * e(T, ev[0] - 0.1, 1.2))}</span><span style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 56, color: CREAM, marginLeft: 26}}>лет поиска</span></div>
    <div style={{position: 'absolute', left: 1010, top: 396, opacity: b, whiteSpace: 'nowrap'}}><div style={{fontFamily: tx.disp, fontWeight: 900, fontSize: 104, letterSpacing: -5, lineHeight: 1.1, color: GOLD}}>&gt; {Math.round(150 * e(T, ev[1] - 0.1, 1.3))} млн</div><div style={{fontFamily: 'Onest', fontWeight: 600, fontSize: 42, color: CREAM}}>вложено в этот путь</div></div>
    <Svg><path d={d} {...S} stroke={LILAC} strokeWidth={9} opacity={0.9} />{Array.from({length: 15}, (_, i) => { const u = (i + 0.5) / 15.500, [x, y] = pt(u); return <circle key={i} cx={x} cy={y} r={10 * e(k, u, 0.03, Easing.linear)} fill={CREAM} />; })}</Svg>
    <Core x={mix(hx, 1810, done)} y={mix(hy, 650, done)} r={mix(20, 58, done)} T={T} o={a} /></Panel>; };
const Bars: React.FC<X> = ({T, tx, inn, open}) => <>{tx.cage[1].map((w: string, i: number) => { const q = inn(i), u = open(i), x = CX + (i - 2) * 164; return <React.Fragment key={w}>
    <div style={{position: 'absolute', left: x - 9, top: 256 - u * 800, width: 18, height: 560 * q, borderRadius: 9, background: 'linear-gradient(90deg,#6E5CB4,#C8B9F7 45%,#5B4A9C)', opacity: 1 - u * 0.8}} />
    <Txt x={x} y={(i % 2 ? 198 : 836) - u * 60} s={36} w={700} o={q * (1 - u)}>{w}</Txt></React.Fragment>; })}</>;
const Cage: React.FC<X> = ({T, ev, tx}) => { const d = tx.disp === 'Mont' ? 0.7 : 0.1, open = (i: number) => e(T, ev[3] + d + i * 0.2, 0.9, IO), all = open(4);
  return <Panel T={T} title={tx.cage[0]} tx={tx}>{all > 0 && <Svg>{Array.from({length: 14}, (_, i) => { const a = (i * Math.PI) / 7 + T * 0.12, r1 = 176, r2 = 176 + 120 * all * (0.7 + 0.3 * Math.sin(T * 2 + i)); return <line key={i} x1={CX + Math.cos(a) * r1} y1={536 + Math.sin(a) * r1} x2={CX + Math.cos(a) * r2} y2={536 + Math.sin(a) * r2} stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={0.75 * all} />; })}</Svg>}
    <Core x={CX} y={536} r={mix(74, 142, all)} T={T} o={e(T, 0.1, 0.6) * mix(0.62, 1, all)} /><Bars T={T} tx={tx} inn={(i: number) => e(T, 0.1 + i * 0.09, 0.5)} open={open} />
    <Txt x={CX} y={900} s={48 * tx.ds} f={tx.disp} w={tx.dw} c={GOLD} o={e(T, ev[3] + d + 1.5, 0.6)}>{tx.cage[2]}</Txt></Panel>; };
const Trap: React.FC<X> = ({T, ev, tx}) => <Panel T={T} title="Ақылдың түрмесі" tx={tx}><Core x={CX} y={536} r={mix(120, 74, e(T, ev[1], 1.2, IO))} T={T} o={mix(1, 0.6, e(T, ev[1], 1.2, IO))} /><Bars T={T} tx={tx} inn={(i: number) => e(T, ev[0] - 0.1 + i * 0.2, 0.4, Easing.bezier(0.5, 0, 0.2, 1))} open={() => 0} /><Txt x={CX} y={918} s={46} f="Mont" w={800} c={GOLD} o={e(T, ev[2], 0.6)}>Қалай шығуға болады?</Txt></Panel>;
// a flat line of days with two bright moments
const Wave: React.FC<X> = ({T, ev, tx}) => { const k = e(T, 0.2, 4.6, Easing.linear), A = e(T, ev[1] - 0.2, 0.9), B = e(T, ev[2] - 0.2, 0.9), g = (x: number, c: number) => Math.exp(-(((x - c) / 74) ** 2)); let d = ''; for (let i = 0; i <= 200 * k; i++) { const x = 1000 + i * 4.100; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(700 - 270 * A * g(x, 1230) - 330 * B * g(x, 1590) + Math.sin(i * 0.5 + T * 2) * 3).toFixed(1)}`; }
  return <Panel T={T} title="Когда мы живём душой" tx={tx}><Svg><defs><linearGradient id="wv" x1="0" y1="350" x2="0" y2="700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={GOLD} /><stop offset="0.75" stopColor={GOLD} /><stop offset="1" stopColor={LILAC} /></linearGradient></defs><path d={d} {...S} stroke="url(#wv)" strokeWidth={10} /></Svg>
    <Core x={1230} y={mix(690, 376, A)} r={34} T={T} o={A} /><Core x={1590} y={mix(690, 312, B)} r={42} T={T} o={B} /><Txt x={1230} y={258} s={42} w={700} o={A}>отдых</Txt><Txt x={1590} y={186} s={42} w={700} o={B}>праздник</Txt>
    <Txt x={CX} y={760} s={40} o={e(T, 0.6, 0.6)}>обычные дни в уме</Txt><Txt x={CX} y={900} s={48} f={tx.disp} w={800} c={GOLD} o={e(T, ev[2] + 1.1, 0.6)}>Так редко?</Txt></Panel>; };
const Triad: React.FC<X> = ({T, ev, tx}) => { const C = [GOLD, LILAC, RED]; return <Panel T={T} title={tx.triad[0]} tx={tx}>{tx.triad[1].map(([n, v]: [string, string], i: number) => { const y = 250 + i * 246, q = e(T, ev[i] - 0.15, 0.6), next = i < 2 ? e(T, ev[i + 1] - 0.4, 0.6) : 0, run = i < 2 && next === 1 ? (T * 0.7 + i * 0.3) % 1 : -1; return <React.Fragment key={n}>
  {i < 2 && <div style={{position: 'absolute', left: 1092, top: y + 148, width: 8, height: 90 * next, background: `linear-gradient(${C[i]}, ${C[i + 1]})`, borderRadius: 4}} />}{run >= 0 && <div style={{position: 'absolute', left: 1084, top: y + 140 + run * 90, width: 24, height: 24, borderRadius: 12, background: CREAM, opacity: Math.sin(run * Math.PI)}} />}
  <div style={{position: 'absolute', left: 1024, top: y, width: 144, height: 144, borderRadius: '50%', background: C[i], opacity: q, transform: `scale(${0.5 + 0.5 * q})`, boxShadow: `0 0 ${64 + 16 * Math.sin(T * 2 + i)}px ${C[i]}88`}} />
  <div style={{position: 'absolute', left: 1220, top: y + 34, whiteSpace: 'nowrap', fontFamily: tx.disp, fontWeight: 700, fontSize: 56 * tx.ds, lineHeight: 1.35, letterSpacing: -2, color: CREAM, opacity: q, transform: `translateX(${(1 - q) * 40}px)`}}>{n} {v}</div></React.Fragment>; })}</Panel>; };
// the road in perspective: she shows it, you hold the wheel
const Road: React.FC<X> = ({T, ev, tx}) => { const k = e(T, ev[1] - 0.2, 1.3, IO), sun = e(T, ev[3] - 0.3, 1.0), hy = 430; const L = Array.from({length: 7}, (_, i) => ((i / 7 + T * 0.16) % 1) ** 2.200);
  return <Panel T={T} title="Дорогу вам покажут" tx={tx}><Core x={CX} y={mix(hy + 90, hy - 40, sun)} r={mix(46, 104, sun)} T={T} o={mix(0.35, 1, sun) * e(T, 0.2, 0.6)} />
    <Svg><path d={`M${CX - 26} ${hy} L${CX + 26} ${hy} L${mix(CX + 26, CX + 330, k)} ${mix(hy, 800, k)} L${mix(CX - 26, CX - 330, k)} ${mix(hy, 800, k)}Z`} fill="#3A2468" stroke={LILAC} strokeWidth={5} strokeLinejoin="round" />{k === 1 && L.map((u, i) => { const y = hy + u * 370, w = 3 + u * 15, h = 6 + u * 50; return y + h < 800 ? <rect key={i} x={CX - w / 2} y={y} width={w} height={h} rx={w / 3} fill={CREAM} opacity={0.9} /> : null; })}
      <line x1={1010} y1={hy} x2={1810} y2={hy} stroke={LILAC} strokeWidth={4} strokeLinecap="round" opacity={0.6 * e(T, 0.2, 0.7)} /></Svg>
    <svg width={270} height={270} viewBox="0 0 100 100" style={{position: 'absolute', left: CX - 135, top: 690, opacity: e(T, 0.1, 0.5), transform: `rotate(${Math.sin(T * 1.300) * 16}deg)`}}><circle cx={50} cy={50} r={42} fill="none" stroke={CREAM} strokeWidth={8} /><circle cx={50} cy={50} r={11} fill={CREAM} /><path d="M12 46Q32 40 50 50Q68 40 88 46M50 58V88" fill="none" stroke={CREAM} strokeWidth={7} /></svg>
    <Txt x={CX} y={980} s={42} w={700} c={GOLD} o={e(T, ev[2] - 0.1, 0.6)}>а рулите жизнью вы сами</Txt></Panel>; };
// back to the first spark
const Start: React.FC<X> = ({T, ev, tx}) => { const g = e(T, 0.2, 2.2, IO), r = e(T, ev[2] - 0.1, 1.4, IO), X0 = 1070, X1 = 1760, y = 600, pos = mix(X1, X0, r), sp = e(T, ev[1] - 0.1, 0.7), P5 = [0, 1, 2, 3, 4];
  return <Panel T={T} title="Бәрі неден басталды?" tx={tx}><Svg><line x1={X0} y1={y} x2={mix(X0, X1, g)} y2={y} stroke={LILAC} strokeWidth={8} strokeLinecap="round" opacity={0.7} />{P5.map((i) => { const x = mix(X0 + 130, X1, i / 4), h = 60 + i * 44, q = e(g, 0.1 + i * 0.17, 0.2, Easing.linear); return <rect key={i} x={x - 34} y={y - 24 - h * q} width={68} height={h * q} rx={10} fill={LILAC} opacity={mix(0.9, 0.35, r)} />; })}
      <path d={`M${X1} ${y + 60} Q ${(X0 + X1) / 2} ${y + 260} ${mix(X1, X0 + 20, r)} ${mix(y + 60, y + 74, r) + Math.sin(r * Math.PI) * 100}`} {...S} stroke={GOLD} strokeWidth={8} strokeDasharray="4 20" opacity={r > 0 ? 1 : 0} />
      {sp > 0 && P5.concat([5, 6, 7]).map((i) => { const a = (i * Math.PI) / 4 + T * 0.3; return <line key={'s' + i} x1={X0 + Math.cos(a) * 74} y1={y + Math.sin(a) * 74} x2={X0 + Math.cos(a) * (74 + 40 * sp)} y2={y + Math.sin(a) * (74 + 40 * sp)} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />; })}
      <circle cx={pos} cy={y} r={20} fill={RED} stroke={CREAM} strokeWidth={5} opacity={g * (1 - e(T, ev[2] + 1.1, 0.3))} /></Svg>
    <Core x={X0} y={y} r={mix(34, 56, sp)} T={T} o={mix(0.5, 1, sp)} /><Txt x={X0 + 30} y={y - 210} s={42} w={700} c={GOLD} o={sp}>импульс</Txt><Txt x={X1 - 70} y={y + 50} s={36} o={g * (1 - r)}>бүгін</Txt>
    <Txt x={CX} y={900} s={48} f="Mont" w={800} c={GOLD} o={e(T, ev[2] + 0.5, 0.6)}>Сол сезімге қайта ораламыз</Txt></Panel>; };
// a mind that swings between past and future loses energy; then it stops
const Swing: React.FC<X> = ({T, ev, tx}) => { const stop = e(T, ev[2], 1.3), on = e(T, 0, 0.6, IO), A = 42 * on * (1 - stop), ang = A * Math.cos((T * Math.PI) / 0.95), px = CX, py = 186, L = 400, a = (ang * Math.PI) / 180, x = px - Math.sin(a) * L, y = py + Math.cos(a) * L, en = mix(1, 0.14, e(T, ev[1] - 0.3, 1.6, IO)) + 0.86 * e(T, ev[2] + 0.4, 1.6, IO);
  return <Panel T={T} title="Ақыл шайқалғанда" tx={tx}><Svg><path d={`M${px - Math.sin(0.8) * L} ${py + Math.cos(0.8) * L} A ${L} ${L} 0 0 0 ${px + Math.sin(0.8) * L} ${py + Math.cos(0.8) * L}`} fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="3 16" strokeLinecap="round" opacity={0.5} /><line x1={px} y1={py} x2={x} y2={y} stroke={CREAM} strokeWidth={5} strokeLinecap="round" /><circle cx={px} cy={py} r={10} fill={CREAM} /></Svg>
    <Core x={x} y={y} r={50} T={T} /><Txt x={1112} y={534} s={38} w={700} o={on * (1 - 0.6 * stop)}>өткен шақ</Txt><Txt x={1728} y={534} s={38} w={700} o={on * (1 - 0.6 * stop)}>болашақ</Txt><Txt x={CX} y={668} s={44} f="Mont" w={800} c={GOLD} o={stop}>қазіргі сәт</Txt>
    <Txt x={CX} y={764} s={36} o={on}>энергия</Txt><div style={{position: 'absolute', left: CX - 280, top: 820, width: 560, height: 34, borderRadius: 17, background: 'rgba(255,244,228,.16)', opacity: on}}><div style={{width: `${en * 100}%`, height: 34, borderRadius: 17, background: en < 0.45 ? RED : GOLD}} /></div>
    <Txt x={CX} y={910} s={44} f="Mont" w={800} o={e(T, ev[3] - 0.1, 0.5)}>ақыл тоқтайды, жан басқарады</Txt></Panel>; };
// a knot of fears that turns into one straight way
const Knot: React.FC<X> = ({T, ev, tx}) => { const k = e(T, ev[4] - 0.1, 2.2, IO), dr = e(T, 0.1, 1.8, IO), way = e(T, ev[5], 0.9), N = 420; let d = ''; for (let i = 0; i <= N * dr; i++) { const u = i / N, w = Math.sin(Math.PI * u) ** 0.35, tx0 = CX + 250 * w * Math.sin(u * 23 + 0.6) * Math.cos(u * 9.300), ty0 = 500 + 205 * w * Math.sin(u * 31) * Math.cos(u * 5.100 + 1) + Math.sin(T * 1.400 + u * 20) * 5, lx = 1010 + u * 800, ly = 500; d += `${i ? 'L' : 'M'}${mix(tx0, lx, k).toFixed(1)} ${mix(ty0, ly, k).toFixed(1)}`; }
  return <Panel T={T} title={T < ev[4] ? 'Ақылда не жиналған?' : 'Жанға жол'} tx={tx}><Svg><path d={d} {...S} stroke={k > 0.6 ? GOLD : LILAC} strokeWidth={mix(6, 12, k)} /></Svg>
    {([['қорқыныш', 1, 1110, 236], ['үрей', 2, 1722, 330], ['өкпе-реніш', 3, 1400, 752]] as [string, number, number, number][]).map(([n, i, x, y]) => { const q = e(T, ev[i] - 0.1, 0.5); return <div key={n} style={{position: 'absolute', left: x - 300, width: 600, top: y - k * 90, textAlign: 'center', opacity: q * (1 - k)}}><span style={{display: 'inline-block', background: RED, borderRadius: 16, padding: '8px 28px 13px', fontFamily: 'Onest', fontWeight: 700, fontSize: 44, color: CREAM, transform: `scale(${0.8 + 0.2 * q}) rotate(${(i - 2) * 3}deg)`}}>{n}</span></div>; })}
    <Core x={mix(1010, 1800, way)} y={500} r={64} T={T} o={e(T, ev[4] + 1.6, 0.6)} /><Txt x={CX} y={900} s={43} f="Mont" w={800} c={GOLD} o={way}>Содан шығып, жанға жол береміз</Txt></Panel>; };
const DateP: React.FC<X> = ({T, ev, tx}) => { const q = e(T, ev[0] - 0.1, 0.7), dn = e(T, ev[2] - 0.1, 0.6); return <Panel T={T} title={tx.over} tx={tx}>
  <div style={{position: 'absolute', left: CX - 230, top: 206, width: 460, height: 470, borderRadius: 44, background: CREAM, overflow: 'hidden', opacity: e(T, 0, 0.5), transform: `translateY(${(1 - e(T, 0, 0.7)) * 60}px) rotate(${-3 * (1 - q)}deg)`, boxShadow: '0 30px 80px rgba(0,0,0,.45)'}}><div style={{height: 120, background: RED, textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 62, lineHeight: '112px', color: CREAM}}>қаңтар</div><div style={{textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 320, lineHeight: '330px', letterSpacing: -10, color: NIGHT, opacity: q, transform: `translateY(${(1 - q) * 120}px)`}}>3</div></div>
  <Txt x={CX} y={734} s={78} f="Mont" w={900} o={e(T, ev[1] - 0.1, 0.6)}>{tx.full}</Txt><div style={{position: 'absolute', left: CX - 330, width: 660, top: 866, display: 'flex', justifyContent: 'center', gap: 18, alignItems: 'center', opacity: dn, transform: `translateY(${(1 - dn) * 24}px)`}}><Wa s={62} /><span style={{fontFamily: 'Onest', fontWeight: 800, fontSize: 52, color: CREAM}}>{TEL}</span></div></Panel>; };
const PIC: Record<string, React.FC<X>> = {list: List, areas: Areas, mind: Mind, nums: Nums, cage: Cage, trap: Trap, wave: Wave, triad: Triad, road: Road, start: Start, swing: Swing, knot: Knot, date: DateP, title: Title, end: End};

const Promo: React.FC<{lang: 'ru' | 'kk'}> = ({lang}) => {
  const f = useCurrentFrame(), P: X = lang === 'ru' ? RU : KK, tx: X = TX[lang], T = f / 25;
  const s = P.shots.filter((x: X) => x.o <= f).slice(-1)[0], card = !s.cam;
  return <AbsoluteFill>
    {P.beats.filter((b: X) => f >= b.a && f < b.b).map((b: X) => { const C = PIC[b.k] as React.FC<X>; return <C key={b.k + b.a} T={(f - b.a) / 25} D={(b.b - b.a) / 25} ev={(b.ev || []).map((x: number) => x - b.a / 25)} tx={tx} />; })}
    {P.caps.some((c: X) => T >= c.a && T < c.b) && <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(14,6,34,.86) 0%, rgba(14,6,34,.5) 16%, rgba(14,6,34,0) 36%)'}} />}
    {!card && <Caps P={P} T={T} tx={tx} />}
  </AbsoluteFill>;
};
registerRoot(() => <>{(['ru', 'kk'] as const).map((l) => <Composition key={l} id={l} component={Promo} defaultProps={{lang: l}} durationInFrames={(l === 'ru' ? RU : KK).frames} fps={25} width={1920} height={1080} />)}</>);
