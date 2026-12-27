import React from 'react';
import {AbsoluteFill, Composition, Easing, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import P from './plan.json';

loadFont({family: 'Onest', url: staticFile('fonts/Onest.ttf'), weight: '100 900'});
loadFont({family: 'Unbounded', url: staticFile('fonts/Unbounded.ttf'), weight: '200 900'});
loadFont({family: 'Marck', url: staticFile('fonts/MarckScript.ttf'), weight: '400'});

const FPS = P.fps, CREAM = '#FFF4E4', GOLD = '#F6B860', RED = '#E8383F', NIGHT = '#120B26', PLUM = '#2A1650', LILAC = '#A993F0';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), IO = Easing.bezier(0.65, 0, 0.35, 1);
const e = (t: number, a: number, d: number, f = OUT) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: f});
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const useT = () => { const f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(); return {T: f / FPS, D: n / FPS}; };
const inout = (T: number, D: number, i = 0.6, o = 0.45) => e(T, 0, i) * (1 - e(T, D - o - 0.04, o, IO));

// ---------- logo ----------
const Logo: React.FC<{s?: number; k?: number; sub?: number; of?: boolean}> = ({s = 1, k = 1, sub = 1, of = false}) => (
  <div style={{position: 'relative', width: 640 * s, height: 300 * s}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 640 * s, display: 'flex', justifyContent: 'center', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 158 * s, lineHeight: 1.15, letterSpacing: -5 * s, color: CREAM}}>
      {(of ? 'АЙШИ' : 'АЙША').split('').map((c, i) => { const q = e(k * 1.2, i * 0.09, 0.7); return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - q) * 70 * s}px)`, opacity: q}}>{c}</span>; })}
    </div>
    <div style={{position: 'absolute', left: 0, width: 640 * s, top: 118 * s, textAlign: 'center', fontFamily: 'Marck', fontSize: 124 * s, lineHeight: 1.2, color: RED, whiteSpace: 'nowrap', transform: 'rotate(-5deg)', clipPath: `inset(-30% ${(1 - e(k * 1.2, 0.35, 0.8, IO)) * 115 - 15}% -30% -10%)`}}>{of ? 'Аятхановны' : 'Аятхановна'}</div>
    <div style={{position: 'absolute', left: 0, width: 640 * s, top: 262 * s, textAlign: 'center', fontFamily: 'Onest', fontWeight: 600, fontSize: 27 * s, letterSpacing: 9 * s, color: CREAM, opacity: 0.92 * sub}}>УМ · ДУША · ТЕЛО</div>
  </div>
);
const LogoBug = () => <AbsoluteFill><div style={{position: 'absolute', right: 40, bottom: 34, opacity: 0.94, filter: 'drop-shadow(0 2px 10px rgba(10,4,30,.55))'}}><Logo s={0.36} sub={0} /></div></AbsoluteFill>;

// ---------- teaser captions ----------
const Teaser: React.FC = () => {
  const {T} = useT();
  const l = P.lines.find((x) => T >= x.a - 0.04 && T < x.b - 0.04);
  const clip = P.lines.filter((x) => T >= x.clip - 1e-4).slice(-1)[0]?.clip ?? 0, since = T - clip;
  return <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(14,6,34,.82) 0%, rgba(14,6,34,.42) 24%, rgba(14,6,34,0) 46%)'}} />
    <AbsoluteFill style={{background: CREAM, opacity: clip > 0 ? 0.5 * (1 - e(since, 0, 0.28)) : 0}} />
    {l && <div style={{position: 'absolute', left: 0, right: 0, bottom: 92, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: 26, padding: '0 150px'}}>
      {l.t.split(' ').map((w, i) => { const q = e(T, l.a - 0.04 + i * 0.05, 0.42); return <span key={i} style={{display: 'inline-block', fontFamily: 'Unbounded', fontWeight: l.acc ? 800 : 500, fontSize: l.acc ? 92 : 62, lineHeight: 1.18, letterSpacing: -1.5, color: l.acc ? GOLD : CREAM, opacity: q, transform: `translateY(${(1 - q) * 34}px)`, textShadow: '0 4px 26px rgba(10,4,30,.75)'}}>{w}</span>; })}
    </div>}
  </AbsoluteFill>;
};

// ---------- living background for full screens ----------
const Night: React.FC<{T: number}> = ({T}) => <AbsoluteFill style={{background: NIGHT}}>
  {[[22, 26, PLUM, 900, 0.9, 0.21], [80, 74, '#5A1838', 820, 0.7, 0.17], [58, 12, '#1B2C5E', 760, 0.7, 0.26]].map(([x, y, c, r, o, v], i) =>
    <div key={i} style={{position: 'absolute', width: +r * 2, height: +r * 2, left: `calc(${+x + Math.sin(T * +v + i) * 4}% - ${r}px)`, top: `calc(${+y + Math.cos(T * +v + i * 2) * 5}% - ${r}px)`, background: `radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 66%)`, opacity: +o}} />)}
</AbsoluteFill>;
// three threads (mind, soul, body) that wander and settle into one calm line
const Threads: React.FC<{T: number; calm: number; y: number; draw: number; amp?: number}> = ({T, calm, y, draw, amp = 150}) => <svg width={1920} height={1080} style={{position: 'absolute'}}>
  {[LILAC, GOLD, RED].map((c, j) => { let d = ''; for (let i = 0; i <= 160 * draw; i++) { const u = i / 160, A = amp * (1 - calm * 0.86) * Math.sin(Math.PI * u) ** 0.8;
    const v = Math.sin(u * (7 + j * 2.1) + T * (0.9 + j * 0.23) + j * 2) * 0.6 + Math.sin(u * (15 - j * 2) - T * (0.7 + j * 0.2) + j) * 0.4 * (1 - calm); d += `${i ? 'L' : 'M'}${(-20 + u * 1960).toFixed(1)} ${(y + v * A + (j - 1) * 10 * (1 - calm)).toFixed(1)}`; }
    return <path key={j} d={d} fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />; })}
</svg>;

// ---------- banner ----------
const ROLES = ['доктор', 'онкогинеколог', 'маммолог', 'anti-age эксперт', 'психолог', 'эксперт в сфере души'];
const Banner: React.FC = () => {
  const {T, D} = useT(), out = e(T, D - 0.5, 0.46, IO);
  return <AbsoluteFill><Night T={T} />
    <Threads T={T} calm={e(T, 0.6, 2.6, IO)} y={742} draw={e(T, 0, 1.4, IO)} amp={210} />
    <AbsoluteFill style={{alignItems: 'center', transform: `scale(${1 + T * 0.006})`}}>
      <div style={{position: 'absolute', top: 84, fontFamily: 'Unbounded', fontWeight: 500, fontSize: 46, letterSpacing: 0, color: CREAM, opacity: e(T, 0.35, 0.7)}}>Подкаст</div>
      <div style={{position: 'absolute', top: 196}}><Logo of s={1.5} k={e(T, 0.35, 1.9, Easing.linear)} sub={e(T, 1.7, 0.7)} /></div>
      {[0, 1].map((row) => <div key={row} style={{position: 'absolute', top: 812 + row * 74, display: 'flex', justifyContent: 'center'}}>
        {ROLES.slice(row * 3, row * 3 + 3).map((r, i) => { const q = e(T, 2.0 + (row * 3 + i) * 0.17, 0.6); return <span key={r} style={{fontFamily: 'Onest', fontWeight: 600, fontSize: 42, color: CREAM, opacity: q, transform: `translateY(${(1 - q) * 22}px)`, padding: '0 32px', borderLeft: i ? `2px solid ${GOLD}` : 'none', lineHeight: 1.15}}>{r}</span>; })}
      </div>)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: NIGHT, opacity: Math.max(1 - e(T, 0, 0.35), out)}} />
  </AbsoluteFill>;
};

// ---------- question ----------
const Question: React.FC<{text: string}> = ({text}) => {
  const {T, D} = useT(), out = e(T, D - 0.5, 0.42, IO), w = text.split(' ');
  return <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(14,6,34,.88) 0%, rgba(14,6,34,.6) 24%, rgba(14,6,34,0) 50%)', opacity: e(T, 0, 0.5) * (1 - out)}} />
    <div style={{position: 'absolute', left: 96, bottom: 84, width: 1240, opacity: 1 - out, transform: `translateY(${out * 24}px)`}}>
      <div style={{fontFamily: 'Marck', fontSize: 58, color: GOLD, marginBottom: 6, clipPath: `inset(-20% ${(1 - e(T, 0.1, 0.6, IO)) * 100}% -20% 0)`}}>Вопрос</div>
      <div style={{display: 'flex', flexWrap: 'wrap', columnGap: 17}}>
        {w.map((x, i) => { const q = e(T, 0.25 + i * 0.055, 0.5); return <span key={i} style={{display: 'inline-block', fontFamily: 'Unbounded', fontWeight: 600, fontSize: 52, lineHeight: 1.26, letterSpacing: -1, color: CREAM, opacity: q, transform: `translateY(${(1 - q) * 26}px)`}}>{x}</span>; })}
      </div>
    </div>
  </AbsoluteFill>;
};

// ---------- name plate ----------
const Insta: React.FC<{s: number; c: string}> = ({s, c}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2}><rect x={3} y={3} width={18} height={18} rx={5.4} /><circle cx={12} cy={12} r={4.2} /><circle cx={17.2} cy={6.8} r={0.7} fill={c} /></svg>;
const Name: React.FC = () => {
  const {T, D} = useT(), out = e(T, D - 0.6, 0.5, IO), a = e(T, 0, 0.7, IO), b = e(T, 0.3, 0.7);
  return <AbsoluteFill><AbsoluteFill style={{background: 'linear-gradient(20deg, rgba(14,6,34,.75) 0%, rgba(14,6,34,0) 38%)', opacity: a * (1 - out)}} />
    <div style={{position: 'absolute', left: 96, bottom: 88, clipPath: `inset(-10% ${out * 100}% -10% 0)`}}>
    <div style={{fontFamily: 'Unbounded', fontWeight: 700, fontSize: 58, letterSpacing: -1, color: CREAM, clipPath: `inset(-10% ${(1 - a) * 100}% -10% 0)`}}>Айша Аятхановна</div>
    <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 31, color: CREAM, opacity: 0.9 * b, marginTop: 8}}>доктор, онкогинеколог, маммолог, психолог</div>
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 13, marginTop: 20, background: RED, padding: '10px 22px 12px 18px', borderRadius: 10, opacity: e(T, 0.55, 0.4), transform: `translateX(${(1 - e(T, 0.55, 0.7)) * -40}px)`}}><Insta s={36} c={CREAM} /><span style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 34, color: CREAM}}>@dr.aisha_ayatkhakyzy</span></div>
  </div></AbsoluteFill>;
};

// ---------- like, subscribe, bell ----------
const Subs: React.FC = () => {
  const {T, D} = useT(), out = e(T, D - 0.6, 0.5, IO), press = (t: number) => 1 - 0.12 * e(T, t, 0.1) * (1 - e(T, t + 0.1, 0.25)), like = e(T, 1.5, 0.25), sub = e(T, 3.0, 0.25), bell = e(T, 4.5, 0.25);
  const cx = [66, 316, 642, 760], pts = [[0, 200, 0], [0.9, 80, 1], [1.5, 66, 1], [2.4, 0, 1]]; void cx; void pts;
  const X = interpolate(T, [0.7, 1.4, 1.9, 2.9, 3.4, 4.4, 5.2, 6], [420, 78, 78, 370, 370, 662, 662, 900], {...cl, easing: IO}), Y = interpolate(T, [0.7, 1.4, 5.2, 6], [260, 84, 84, 260], {...cl, easing: IO});
  const box = (on: number, w: number, k: number, d: number): React.CSSProperties => ({height: 108, width: w, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: on > 0.5 ? RED : 'rgba(255,244,228,.96)', color: on > 0.5 ? CREAM : NIGHT, transform: `translateY(${(1 - e(T, d, 0.6)) * 90}px) scale(${press(k)})`, opacity: e(T, d, 0.3), boxShadow: '0 10px 34px rgba(10,4,30,.45)', fontFamily: 'Onest', fontWeight: 700, fontSize: 38});
  const ring = Math.sin((T - 4.5) * 26) * 16 * e(T, 4.5, 0.05) * (1 - e(T, 4.6, 1.1));
  return <AbsoluteFill><div style={{position: 'absolute', left: 96, bottom: 84, display: 'flex', gap: 18, transform: `translateY(${out * 220}px)`}}>
    <div style={box(like, 130, 1.5, 0)}><svg width={58} height={58} viewBox="0 0 24 24" fill="currentColor"><path d="M2 10h4v11H2zM8 21V10.2L12.6 2c1.5 0 2.6 1.2 2.4 2.7L14.4 9H20c1.3 0 2.3 1.2 2 2.5l-1.7 7.6A2.4 2.4 0 0 1 18 21z" /></svg></div>
    <div style={box(sub, 400, 3.0, 0.1)}>{sub > 0.5 ? 'Вы подписаны' : 'Подписаться'}</div>
    <div style={box(bell, 130, 4.5, 0.2)}><svg width={58} height={58} viewBox="0 0 24 24" fill="currentColor" style={{transform: `rotate(${ring}deg)`, transformOrigin: '50% 10%'}}><path d="M12 2a1.6 1.6 0 0 0-1.6 1.6v.6A6.5 6.5 0 0 0 5.5 10.500v4.700L3.500 18v1h17v-1l-2-2.800v-4.700a6.500 6.500 0 0 0-4.900-6.300v-.6A1.600 1.600 0 0 0 12 2zM9.500 20.300a2.500 2.500 0 0 0 5 0z" /></svg></div>
    <svg width={56} height={56} viewBox="0 0 24 24" style={{position: 'absolute', left: X, top: Y - 22, opacity: e(T, 0.7, 0.2) * (1 - e(T, 5.7, 0.3))}}><path d="M4 2l15 11.500-6.700.8 3.900 7-2.800 1.500-3.800-7.100L4 20z" fill={CREAM} stroke={NIGHT} strokeWidth={1.400} strokeLinejoin="round" /></svg>
  </div></AbsoluteFill>;
};

// ---------- WhatsApp strip ----------
const Wa: React.FC<{s: number}> = ({s}) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2a9.900 9.900 0 0 0-8.500 15L2 22l5.200-1.400A9.900 9.900 0 1 0 12 2z" fill="#25C45F" /><path d="M8.700 7c-.3-.6-.5-.6-.8-.6-.7 0-1.700.8-1.700 2.300 0 1.600 1.100 3.100 1.300 3.300.2.3 2.300 3.600 5.600 4.900 2.700 1.100 3.300.7 3.900.7.6-.1 1.900-.8 2.100-1.500.3-.8.3-1.400.2-1.500-.1-.2-.3-.2-.6-.4l-2-1c-.3-.1-.5-.1-.7.2l-.9 1.100c-.2.2-.4.2-.6.1a8 8 0 0 1-4-3.500c-.2-.3 0-.5.1-.6l.6-.7c.2-.3.2-.5.1-.7z" fill="#fff" transform="translate(-.4 .2) scale(.97)" /></svg>;
const TEL = '+7 700 355 70 41';
const Whats: React.FC = () => {
  const {T, D} = useT(), out = e(T, D - 0.6, 0.5, IO), a = e(T, 0, 0.8);
  return <AbsoluteFill><AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(14,6,34,.85) 0%, rgba(14,6,34,0) 42%)', opacity: a * (1 - out)}} />
    <div style={{position: 'absolute', left: 96, bottom: 84, opacity: 1 - out, transform: `translateY(${(1 - a) * 40 + out * 24}px)`}}>
      <div style={{fontFamily: 'Marck', fontSize: 56, color: GOLD, opacity: a}}>Интенсив</div>
      <div style={{fontFamily: 'Unbounded', fontWeight: 700, fontSize: 50, letterSpacing: -1, color: CREAM, opacity: a, marginTop: 2}}>«Душа, ум, тело»</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22, opacity: e(T, 0.5, 0.5)}}><Wa s={62} /><span style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 48, color: CREAM}}>{TEL}</span></div>
    </div></AbsoluteFill>;
};

// ---------- invitation ----------
const GIVES = ['Понять, где вы застряли в уме', 'Убрать решётки страха и вины', 'Услышать свою душу и начать жить от неё'];
const Outro: React.FC = () => {
  const {T, D} = useT(), q = (a: number) => ({opacity: e(T, a, 0.6), transform: `translateY(${(1 - e(T, a, 0.8)) * 34}px)`}), pulse = 1 + 0.018 * Math.sin(Math.max(T - 6, 0) * 3.4) * e(T, 6, 1);
  return <AbsoluteFill><Night T={T + 20} /><Threads T={T} calm={e(T, 0.5, 5, IO)} y={960} draw={e(T, 0, 2, IO)} amp={120} />
    <div style={{position: 'absolute', left: 120, top: 116, width: 1040}}>
      <div style={{fontFamily: 'Marck', fontSize: 84, color: GOLD, lineHeight: 1.1, ...q(0.3)}}>Приходите на интенсив</div>
      <div style={{fontFamily: 'Unbounded', fontWeight: 800, fontSize: 108, lineHeight: 1.1, letterSpacing: -4, whiteSpace: 'nowrap', color: CREAM, marginTop: 18}}><div style={q(0.7)}>Душа, ум, тело</div></div>
      <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 46, lineHeight: 1.25, color: CREAM, marginTop: 20, ...q(1.1)}}>для тех, кто хочет жить от души</div>
      <div style={{marginTop: 48}}>{GIVES.map((g, i) => <div key={g} style={{display: 'flex', gap: 24, alignItems: 'center', fontFamily: 'Onest', fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: CREAM, marginBottom: 18, ...q(2 + i * 0.7)}}><svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth={3.200} strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.500l5.500 5.500L20 6.500" strokeDasharray={26} strokeDashoffset={26 * (1 - e(T, 2.2 + i * 0.7, 0.5))} /></svg>{g}</div>)}</div>
    </div>
    <div style={{position: 'absolute', right: 120, top: 150, ...q(1.2)}}><Logo s={0.82} /></div>
    <div style={{position: 'absolute', right: 120, top: 500, width: 600, boxSizing: 'border-box', background: CREAM, borderRadius: 26, padding: '34px 38px 36px', transform: `scale(${(0.94 + 0.06 * e(T, 4.4, 0.7)) * pulse})`, opacity: e(T, 4.4, 0.5)}}>
      <div style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 38, color: NIGHT, lineHeight: 1.2}}>Хотите участвовать?<br />Напишите в WhatsApp</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 20}}><Wa s={66} /><span style={{fontFamily: 'Onest', fontWeight: 800, fontSize: 53, letterSpacing: -1, color: NIGHT, whiteSpace: 'nowrap'}}>{TEL}</span></div>
      <div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 31, color: '#5A4C6E', marginTop: 16}}>и получите от меня полную информацию</div>
    </div>
    <div style={{position: 'absolute', right: 120, top: 884, width: 600, display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center', color: CREAM, fontFamily: 'Onest', fontWeight: 600, fontSize: 33, ...q(5.4)}}><Insta s={34} c={CREAM} />@dr.aisha_ayatkhakyzy</div>
    <AbsoluteFill style={{background: NIGHT, opacity: Math.max(1 - e(T, 0, 0.5), e(T, D - 1.1, 1.0, IO))}} />
  </AbsoluteFill>;
};

// ---------- explaining pictures: right half of the frame ----------
const CX = 1420;
const Txt: React.FC<{x: number; y: number; s?: number; c?: string; o?: number; f?: string; w?: number; children: React.ReactNode}> = ({x, y, s = 38, c = CREAM, o = 1, f = 'Onest', w = 600, children}) =>
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', fontFamily: f, fontWeight: w, fontSize: s, lineHeight: 1.18, color: c, opacity: o}}>{children}</div>;
const Core: React.FC<{x: number; y: number; r: number; T: number; o?: number}> = ({x, y, r, T, o = 1}) => { const b = 1 + 0.05 * Math.sin(T * 2.2); return <>
  <div style={{position: 'absolute', left: x - r * 3.2, top: y - r * 3.2, width: r * 6.4, height: r * 6.4, background: 'radial-gradient(circle, rgba(246,184,96,.42) 0%, rgba(232,56,63,.16) 38%, rgba(0,0,0,0) 68%)', opacity: o, transform: `scale(${b})`}} />
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle at 42% 38%, #FFF8EA 0%, #FFDFA2 40%, #F6B860 76%, #EE8F4E 100%)', opacity: o, transform: `scale(${b})`}} /></>; };
const Panel: React.FC<{T: number; D: number; children: React.ReactNode; title: string}> = ({T, D, children, title}) => { const k = inout(T, D, 0.45, 0.3); void k;
  return <AbsoluteFill><div style={{position: 'absolute', left: 760, top: 0, width: 1160, height: 1080, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 24%)'}}><div style={{position: 'absolute', left: -760, width: 1920, height: 1080}}><Night T={T + 9} /></div></div>
    <Txt x={CX} y={64} f="Unbounded" w={700} s={46} o={e(T, 0.15, 0.6)}>{title}</Txt>{children}</AbsoluteFill>; };
type PP = {T: number; D: number; m: (x: number) => number};
const st = {fill: 'none', stroke: CREAM, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
const SENSE: [string, number, React.ReactNode][] = [
  ['видим', 186.0, <><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z" /><circle cx={12} cy={12} r={3} /></>],
  ['слышим', 187.6, <><path d="M6.500 9.500a5.500 5.500 0 0 1 11 0c0 4-3.500 4.700-3.500 8a3 3 0 0 1-5.600 1.500" /><path d="M9.500 10a2.500 2.500 0 0 1 5 0c0 1.700-1.700 2-1.700 3.500" /></>],
  ['чувствуем запах', 188.8, <><path d="M13 3c0 5-5.500 9.500-5.500 13 0 2 1.600 3 3.200 2.500.6 1.500 3 1.500 3.800 0 1.500.4 2.500-.8 2-2.300" /><path d="M3 8c1 1 1 2 0 3M20 6c1 1 1 2 0 3" /></>],
  ['обнимаем', 193.1, <><path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500a1.500 1.500 0 0 1 3 0V11m0-5a1.500 1.500 0 0 1 3 0v8c0 4-2.300 7-6 7-3 0-4.500-1.500-6-4l-2-3.500c-.7-1.300 1-2.500 2-1.300L8 14" /></>],
  ['пробуем вкус', 195.2, <><path d="M3 8h18a9 9 0 0 1-18 0z" /><path d="M8.500 15.800V18a3.500 3.500 0 0 0 7 0v-2.200c-1.800-1.500-5.200-1.500-7 0zM12 16v2.500" /></>],
];
const Senses: React.FC<PP> = ({T, D, m}) => <Panel T={T} D={D} title="Душа чувствует мир через тело">
  <Core x={CX} y={590} r={74} T={T} o={e(T, 0.3, 0.8)} /><Txt x={CX} y={690} s={34} o={e(T, 0.6, 0.6)}>душа</Txt>
  {SENSE.map(([n, t, ic], i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, x = CX + Math.cos(a) * 318, y = 590 + Math.sin(a) * 292, q = e(T, m(t) - 0.1, 0.6), p = e(T, 0.5 + i * 0.1, 0.6); return <React.Fragment key={n}>
    <svg width={1920} height={1080} style={{position: 'absolute'}}><line x1={mix(x, CX, i ? 0.3 : 0.44)} y1={mix(y, 590, i ? 0.3 : 0.44)} x2={mix(x, CX, mix(i ? 0.3 : 0.44, 0.7, q))} y2={mix(y, 590, mix(i ? 0.3 : 0.44, 0.7, q))} stroke={GOLD} strokeWidth={4} strokeLinecap="round" opacity={q} /></svg>
    <svg width={118} height={118} viewBox="0 0 24 24" {...st} stroke={q > 0.3 ? GOLD : CREAM} style={{position: 'absolute', left: x - 59, top: y - 76, opacity: p * mix(0.32, 1, q), transform: `scale(${mix(0.86, 1.06, q)})`}}>{ic}</svg><Txt x={x} y={y + 50} s={33} o={q}>{n}</Txt></React.Fragment>; })}
</Panel>;
const BARS: [string, number][] = [['не надо', 288.4], ['обманет', 289.9], ['не буду', 290.7], ['решётка', 292.6], ['ограничение', 294.1]];
const Cage: React.FC<PP> = ({T, D, m}) => { const c = e(T, m(295), 2.5, IO); return <Panel T={T} D={D} title="Как ум ставит решётку">
  <Core x={CX} y={486} r={mix(104, 74, c)} T={T} o={e(T, 0.2, 0.7) * mix(1, 0.62, c)} />
  {BARS.map(([n, t], i) => { const q = e(T, m(t) - 0.1, 0.45, Easing.bezier(0.5, 0, 0.2, 1)), x = CX + (i - 2) * 142; return <React.Fragment key={n}><div style={{position: 'absolute', left: x - 9, top: 216, width: 18, height: 540 * q, borderRadius: 9, background: 'linear-gradient(90deg,#6E5CB4,#C8B9F7 45%,#5B4A9C)'}} />
    <div style={{position: 'absolute', left: x - 200, width: 400, top: i % 2 ? 160 : 772, textAlign: 'center', fontFamily: 'Onest', fontWeight: 600, fontSize: 32, color: CREAM, opacity: q}}>{n}</div></React.Fragment>; })}
  <Txt x={CX} y={852} s={42} c={GOLD} f="Unbounded" o={e(T, m(298.4), 0.6)}>Он хочет защитить</Txt></Panel>; };
const Voices: React.FC<PP> = ({T, D, m}) => { const a = e(T, 0.1, 1.2, IO), b = e(T, m(485.6), 1.4, IO);
  let d1 = '', d2 = ''; for (let i = 0; i <= 220; i++) { const u = i / 220, x = 1070 + u * 700, env = Math.sin(Math.PI * u) ** 0.5;
    if (u <= a) d1 += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(345 + env * 86 * (Math.sin(i * 1.900 + T * 15) * 0.6 + Math.sin(i * 0.77 - T * 9) * 0.4)).toFixed(1)}`; if (u <= b) d2 += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(760 + env * 62 * Math.sin(u * 9 - T * 1.800)).toFixed(1)}`; }
  return <Panel T={T} D={D} title="Чей это голос?"><svg width={1920} height={1080} style={{position: 'absolute'}}><path d={d1} fill="none" stroke={LILAC} strokeWidth={5} strokeLinejoin="round" opacity={mix(1, 0.45, b)} /><path d={d2} fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" /></svg>
    <Txt x={CX} y={466} s={46} f="Unbounded" w={700} o={e(T, 0.3, 0.6) * mix(1, 0.6, b)}>Страх идёт от ума</Txt><Txt x={CX} y={532} s={34} o={e(T, m(481.0), 0.6) * mix(1, 0.6, b)}>он ограничен и защищает</Txt>
    <Txt x={CX} y={868} s={46} f="Unbounded" w={700} c={GOLD} o={e(T, m(485.6), 0.6)}>Интуиция идёт от души</Txt><Txt x={CX} y={934} s={34} o={e(T, m(491.9), 0.6)}>она тихо подсказывает</Txt></Panel>; };
const Road: React.FC<PP> = ({T, D, m}) => { const R = 176, cx = 1240, cy = 540, dr = e(T, m(1283.9), 1.8, IO), br = e(T, m(1290.0), 1.2, IO), fog = e(T, m(1297.0), 1), back = e(T, m(1301.8), 0.8);
  const ang = T < m(1289.9) ? T * 1.100 : m(1289.9) * 1.100 + (T - m(1289.9)) * mix(0.15, 1.500, back), C = 2 * Math.PI * R;
  return <Panel T={T} D={D} title="Почему мы ходим по кругу"><svg width={1920} height={1080} style={{position: 'absolute'}}>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={LILAC} strokeWidth={26} opacity={0.35} strokeDasharray={C} strokeDashoffset={C * (1 - dr)} transform={`rotate(-90 ${cx} ${cy})`} /><circle cx={cx} cy={cy} r={R} fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="16 18" opacity={0.8 * dr} />
    <path d={`M${cx + R + 20} ${cy - 30} Q ${cx + R + 145} ${cy - 150} ${cx + R + 275} ${cy - 40}`} fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="4 20" strokeLinecap="round" opacity={br} />
    <circle cx={cx + Math.cos(ang) * R} cy={cy + Math.sin(ang) * R} r={19} fill={RED} stroke={CREAM} strokeWidth={5} opacity={e(T, m(1284.4), 0.5)} /></svg>
    <div style={{position: 'absolute', left: 1520, top: 320, width: 460, height: 460, background: `radial-gradient(circle, rgba(200,188,240,${0.75 * fog}) 0%, rgba(150,132,214,${0.35 * fog}) 38%, rgba(0,0,0,0) 68%)`}} />
    <Txt x={cx} y={cy - 24} s={36} w={700} o={dr}>привычная<br />боль</Txt><Txt x={1510} y={298} s={34} c={GOLD} o={br}>мост</Txt><Txt x={1748} y={526} s={33} w={700} c={NIGHT} o={fog}>неизвестность</Txt>
    <Txt x={CX} y={806} s={38} f="Unbounded" o={e(T, m(1303.0), 0.6)}>Уму легче повторить,<br />чем рискнуть</Txt></Panel>; };
const Flow: React.FC<PP> = ({T, D, m}) => { const k = e(T, m(3551.5), 3.2, IO), cy = 480, R = 168, dist = mix(250, 104, k);
  return <Panel T={T} D={D} title="Когда живёшь от души"><svg width={1920} height={1080} style={{position: 'absolute'}}>{[[LILAC, 'ум', 210], [GOLD, 'душа', -90], [RED, 'тело', -30 + 0]].map(([c, n, g], i) => { const a = ((-90 + i * 120) * Math.PI) / 180 + Math.sin(T * 0.5 + i) * 0.05 * (1 - k) + 0 * +g; return <g key={String(n)} style={{mixBlendMode: 'screen'}}><circle cx={CX + Math.cos(a) * dist} cy={cy + Math.sin(a) * dist * 0.92} r={R * e(T, 0.1 + i * 0.15, 0.7)} fill={String(c)} fillOpacity={0.3 + 0.12 * k} stroke={String(c)} strokeWidth={4} /></g>; })}</svg>
    {['ум', 'душа', 'тело'].map((n, i) => { const a = ((-90 + i * 120) * Math.PI) / 180, r = dist * 1.72; return <Txt key={n} x={CX + Math.cos(a) * r} y={cy + Math.sin(a) * r * 0.92 - 24} s={40} w={700} o={e(T, 0.3 + i * 0.15, 0.6)}>{n}</Txt>; })}
    <Core x={CX} y={cy} r={34} T={T} o={e(T, m(3553.5), 1.2)} />
    <div style={{position: 'absolute', left: CX - 460, width: 920, top: 796, display: 'flex', justifyContent: 'center', gap: 44}}>{([['дофамин', 3565.5], ['серотонин', 3566.2], ['окситоцин', 3567.1]] as [string, number][]).map(([n, t]) => { const q = e(T, m(t) - 0.1, 0.5); return <span key={n} style={{fontFamily: 'Onest', fontWeight: 700, fontSize: 42, color: GOLD, opacity: q, transform: `translateY(${(1 - q) * 30}px)`}}>{n}</span>; })}</div>
    <Txt x={CX} y={868} s={36} o={e(T, m(3570.3), 0.6)}>тело само себя восстанавливает</Txt></Panel>; };
const ROW: [string, string, number, string, number, string][] = [['Душа', 'управляет', 3587.2, 'импульс: снять подкаст', 3594.3, GOLD], ['Ум', 'исполняет', 3589.5, 'задача: найти студию', 3597.9, LILAC], ['Тело', 'делает', 3591.5, 'пришла и села в кадр', 3605.5, RED]];
const Triad: React.FC<PP> = ({T, D, m}) => <Panel T={T} D={D} title="Триединство">{ROW.map(([n, v, t, ex, t2, c], i) => { const y = 216 + i * 240, q = e(T, m(t) - 0.15, 0.6), z = e(T, m(t2) - 0.1, 0.6); return <React.Fragment key={n}>
  {i > 0 && <div style={{position: 'absolute', left: 1183, top: y - 104, width: 6, height: 94 * q, background: `linear-gradient(${ROW[i - 1][5]}, ${c})`, borderRadius: 3}} />}
  <div style={{position: 'absolute', left: 1186 - 62, top: y + 2, width: 124, height: 124, borderRadius: '50%', background: c, opacity: q, transform: `scale(${0.5 + 0.5 * q})`, boxShadow: `0 0 ${50 + 40 * z}px ${c}88`}} />
  <div style={{position: 'absolute', left: 1290, top: y, opacity: q}}><div style={{fontFamily: 'Unbounded', fontWeight: 700, fontSize: 50, letterSpacing: -1, color: CREAM}}>{n} {v}</div><div style={{fontFamily: 'Onest', fontWeight: 500, fontSize: 36, color: CREAM, opacity: 0.92 * z, marginTop: 6}}>{ex}</div></div></React.Fragment>; })}</Panel>;
const INS: Record<string, React.FC<PP>> = {senses: Senses, cage: Cage, voices: Voices, road: Road, flow: Flow, triad: Triad};
const Insert: React.FC<{name: string; m0: number}> = ({name, m0}) => { const {T, D} = useT(), C = INS[name]; return <C T={T} D={D} m={(x) => x - m0} />; };

const MAP: Record<string, React.FC<any>> = {Teaser, Banner, Question, Name, Subs, Whats, Outro, Insert};
registerRoot(() => <>
  {P.ov.map((v: any) => <Composition key={v.id} id={v.id.replace('_', '-')} component={MAP[v.comp]} durationInFrames={v.n} fps={FPS} width={1920} height={1080} defaultProps={{text: v.text, name: v.name, m0: v.m0}} />)}
  <Composition id="logo" component={LogoBug} durationInFrames={1} fps={FPS} width={1920} height={1080} />
</>);
