// Рисунок: her face full screen, short captions with one italic word, flat drawn scenes on the key phrases
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BACK, Cap, Cover, Ctx, e, End, Ev, Foot, INOUT, mix, Yt} from './kit';
const C = {cream: '#FCF7E1', coral: '#EA6850', green: '#22AE7E', ink: '#0A3B2E', deep: '#077255', yel: '#F4CA25', lemon: '#FFE62E', blue: '#769FD6', pink: '#F9BDAA', sky: '#C0F0EA', mint: '#7ADFC5', brown: '#8A4A25', grey: '#5E6F78'};
const SER: React.CSSProperties = {fontFamily: 'PlayI', fontStyle: 'italic', fontWeight: 700}, SAN: React.CSSProperties = {fontFamily: 'Mont', fontWeight: 700};
type S = {t: number; p: number[]; T: number};                       // t: seconds inside the scene, p: seconds since each phase (negative = not yet)
const up = (t: number, a: number, d = 0.5) => e(t, a, d, BACK);
const at = (x: number, y: number, s = 1, r = 0) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;

const Man: React.FC<{c?: string; mood?: number; heart?: boolean; step?: number}> = ({c = C.coral, mood = 1, heart = true, step}) => <g>
  {step !== undefined && <g stroke={c} strokeWidth={24} strokeLinecap="round"><path d={`M-24 -10 L${-24 + 26 * Math.sin(step)} 42`} /><path d={`M24 -10 L${24 - 26 * Math.sin(step)} 42`} /></g>}
  <path d="M-75 0 V-85 C-75 -140 -45 -165 0 -165 C45 -165 75 -140 75 -85 V0 Z" fill={c} /><circle cy={-222} r={52} fill={c} />
  <circle cx={-17} cy={-230} r={6} fill="#fff" /><circle cx={17} cy={-230} r={6} fill="#fff" />
  <path d={`M-19 ${-205 - mood * 3} Q0 ${-205 + mood * 15} 19 ${-205 - mood * 3}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  {heart && <path d="M0 -62 C-34 -84 -26 -108 -11 -106 C-4 -105 0 -98 0 -94 C0 -98 4 -105 11 -106 C26 -108 34 -84 0 -62Z" fill="#fff" />}
</g>;
const HEAD = 'M120 470 L120 385 C40 335 10 255 20 170 C35 60 120 5 210 5 C320 5 385 85 385 175 C385 200 380 215 387 232 L420 290 C426 302 420 310 405 312 L385 316 L388 342 C390 353 382 358 378 361 C385 369 382 378 374 382 C378 412 365 426 335 426 L290 426 L290 470 Z';
const BOLT = 'M8 -40 L-24 8 H-2 L-8 40 L24 -10 H2 Z';

// the mind saves energy: bolts leak out, then a lock closes the battery
const Energy: React.FC<S> = ({t, p}) => {
  const lock = p[0] ?? -1, L = up(lock, 0, 0.45), k = up(t, 0, 0.55), lev = mix(1, 0.42, e(t, 0.4, Math.max(0.6, t - lock - 0.4), (x) => x));
  return <g transform={at(540, 730, 1.75 * (0.8 + 0.2 * k))} opacity={Math.min(1, k * 2)}><g transform="translate(-215 -240)">
    <path d={HEAD} fill={C.coral} />
    <g transform="translate(200 185)"><rect x={-112} y={-62} width={210} height={124} rx={26} fill="none" stroke={C.cream} strokeWidth={13} /><rect x={104} y={-24} width={18} height={48} rx={8} fill={C.cream} />
      <rect x={-94} y={-44} width={174 * lev} height={88} rx={13} fill={lev < 0.55 ? C.yel : C.mint} />
      {lock > 0 && <g transform={at(-8, 14, 1.05 * L)}><path d="M-30 -22 V-48 A30 30 0 0 1 30 -48 V-22" fill="none" stroke={C.ink} strokeWidth={15} /><rect x={-47} y={-28} width={94} height={74} rx={15} fill={C.ink} /><circle cy={4} r={10} fill={C.yel} /><rect x={-4.5} y={4} width={9} height={22} rx={4} fill={C.yel} /></g>}
    </g>
    {lock < 0.1 && [0, 1, 2, 3, 4].map((i) => { const q = (t * 0.9 + i / 5) % 1, a = -2.75 + i * 0.6; return <path key={i} d={BOLT} fill={C.yel} transform={at(200 + Math.cos(a) * (215 + 95 * q), 190 + Math.sin(a) * (215 + 95 * q), 0.85, 12)} opacity={Math.sin(Math.PI * q) * Math.min(1, t * 2)} />; })}
  </g></g>;
};
// the road map it has drawn once and for all
const Road: React.FC<S> = ({t}) => {
  const d = 'M-300 190 C-190 60 -120 250 -30 110 C40 0 90 90 150 -10 C190 -80 250 -60 285 -150', dr = e(t, 0.3, 1.4, INOUT), pin = up(t, 1.5, 0.45);
  return <g transform={`translate(540 ${760 + (1 - e(t, 0, 0.5)) * 160})`} opacity={Math.min(1, t * 5)}>
    {[-1, 0, 1].map((i) => <path key={i} d={`M${i * 260 - 130} ${i % 2 ? -290 : -250} l260 ${i === 0 ? -40 : i < 0 ? 40 : 40} v560 l-260 ${i === 0 ? 40 : -40} Z`.replace('l260 -40', 'l260 -40')} fill={['#9BE58A', '#7FD98B', '#9BE58A'][i + 1]} />)}
    <path d="M-390 60 C-250 20 -190 -110 -40 -120 C90 -130 160 -210 390 -170 V-110 C190 -150 120 -70 -20 -60 C-160 -50 -220 80 -390 120 Z" fill={C.blue} opacity={0.75} />
    {[[-290, -140], [-215, -175], [40, 215], [110, 190], [290, 90], [-60, -205]].map(([x, y], i) => <g key={i} transform={at(x, y, up(t, 0.25 + i * 0.07, 0.4))}><rect x={-6} y={0} width={12} height={34} fill={C.brown} /><path d="M0 -56 L38 12 H-38 Z" fill={C.deep} /></g>)}
    <mask id="rd"><path d={d} fill="none" stroke="#fff" strokeWidth={40} pathLength={1} strokeDasharray={`${dr} 1`} /></mask>
    <path d={d} fill="none" stroke="#fff" strokeWidth={40} strokeLinecap="round" mask="url(#rd)" /><path d={d} fill="none" stroke={C.coral} strokeWidth={13} strokeDasharray="34 24" mask="url(#rd)" />
    <circle cx={-300} cy={190} r={26 * up(t, 0.3)} fill={C.ink} /><circle cx={-300} cy={190} r={10 * up(t, 0.3)} fill={C.cream} />
    <g transform={at(285, -150 - (1 - pin) * 90, pin)}><path d="M0 0 C-60 -80 -66 -108 -66 -132 A66 66 0 0 1 66 -132 C66 -108 60 -80 0 0Z" fill={C.coral} /><circle cy={-130} r={25} fill={C.cream} /></g>
  </g>;
};
// a broken bridge, and beyond it the unknown
const Bridge: React.FC<S> = ({t, p, T}) => {
  const fog = e(p[0] ?? -1, 0, 0.7), fear = e(p[1] ?? -1, 0, 0.4), walk = e(t, 0.1, 1.5, INOUT), x = mix(mix(60, 255, walk), 165, fear), sh = fear * 5 * Math.sin(T * 42), mv = (walk > 0.02 && walk < 0.98) || (fear > 0.02 && fear < 0.98);
  return <g opacity={Math.min(1, t * 5)}>
    <rect width={1080} height={1920} fill={C.sky} /><circle cx={215} cy={430} r={120} fill={C.yel} opacity={0.35} /><circle cx={215} cy={430} r={78} fill={C.yel} />
    <path d="M1080 700 C960 650 900 720 780 690 C640 660 560 760 420 720 C270 680 130 760 0 720 V1920 H1080 Z" fill="#9BE58A" opacity={0.6} />
    <path d="M352 905 Q430 960 478 1075" stroke={C.brown} strokeWidth={9} fill="none" /><path d="M728 905 Q650 960 602 1075" stroke={C.brown} strokeWidth={9} fill="none" />
    {[[405, 1012, 16], [448, 1040, 40], [632, 1040, -40], [675, 1012, -16]].map(([a, b, q], i) => <rect key={i} x={-24} y={-13} width={48} height={26} rx={6} fill={C.brown} transform={at(a, b, 1, q + (i === 1 || i === 2 ? 4 * Math.sin(T * 3 + i) : 0))} />)}
    {[352, 728].map((a) => <rect key={a} x={a - 13} y={880} width={26} height={135} rx={8} fill={C.brown} />)}
    {t > 0.7 && [0, 1].map((i) => { const q = Math.max(0, t - 0.8 - i * 0.35); return q > 0 && q < 1.6 && <rect key={i} x={525 + i * 45} y={1070 + 480 * q * q} width={48} height={26} rx={6} fill={C.brown} transform={`rotate(${q * 200} ${541 + i * 45} ${1080 + 480 * q * q})`} />; })}
    <path d="M0 1000 H395 C420 1000 415 1040 400 1070 C380 1120 410 1170 385 1300 H0 Z" fill={C.green} /><path d="M1080 1000 H705 C680 1000 685 1040 700 1070 C720 1120 690 1170 715 1300 H1080 Z" fill={C.green} />
    <path d={`M0 1250 ${Array.from({length: 13}, (_, i) => `Q${i * 90 + 22} ${1250 + 22 * Math.sin(T * 2 + i)} ${i * 90 + 45} 1250 T${i * 90 + 90} 1250`).join(' ')} V1920 H0 Z`} fill={C.deep} />
    <g transform={at(x + sh, 962 - (mv ? Math.abs(Math.sin(T * 11)) * 8 : 0), 0.95)}><Man mood={mix(1, -1, Math.max(fog * 0.5, fear))} step={mv ? T * 11 : 0} /></g>
    <g opacity={fog}>{[[720, 860, 150], [860, 760, 190], [1010, 850, 190], [820, 950, 170], [980, 980, 180], [940, 640, 150]].map(([a, b, r], i) => <circle key={i} cx={a + (1 - fog) * 260 + 10 * Math.sin(T * 1.2 + i)} cy={b} r={r} fill={i % 2 ? '#4C5D66' : C.grey} />)}
      <text x={885} y={905} textAnchor="middle" fontSize={300} fill={C.cream} style={SER} transform={`rotate(${4 * Math.sin(T * 2.2)} 885 800)`}>?</text></g>
  </g>;
};
// round and round the same pain; the door stays shut
const Loop: React.FC<S> = ({t, p, T}) => {
  const door = up(p[0] ?? -1, 0, 0.5), cx = mix(540, 400, e(p[0] ?? -1, 0, 0.5, INOUT)), cy = 780, r = mix(285, 235, door), a = -2.3 + t * 2.1, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
  return <g opacity={Math.min(1, t * 5)}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.yel} strokeWidth={76} opacity={0.45} /><circle cx={cx} cy={cy} r={r} fill="none" stroke={C.yel} strokeWidth={8} strokeDasharray="30 26" strokeDashoffset={-t * 60} />
    <g transform={at(cx, cy + 6, (1 + 0.05 * Math.sin(T * 6)) * mix(1.3, 1.08, door))}><path d="M0 100 C-150 0 -120 -100 -52 -96 C-20 -94 0 -66 0 -50 C0 -66 20 -94 52 -96 C120 -100 150 0 0 100Z" fill={C.coral} /><path d="M4 -52 L-20 -14 L16 12 L-10 48 L0 98" fill="none" stroke={C.cream} strokeWidth={11} strokeLinejoin="round" /></g>
    <g transform={at(x, y + 76, 0.62)}><Man c={C.ink} mood={-1} heart={false} step={T * 11} /></g>
    {door > 0 && <g transform={at(850, 1010, door)}><path d="M-120 0 V-340 A120 120 0 0 1 120 -340 V0 Z" fill={C.ink} /><path d="M-96 0 V-338 A96 96 0 0 1 96 -338 V0 Z" fill={C.green} /><circle cx={62} cy={-180} r={14} fill={C.yel} /><text y={-215} textAnchor="middle" fontSize={190} fill={C.cream} style={SER}>?</text></g>}
  </g>;
};
const SC: Record<string, {f: React.FC<S>; dark?: boolean}> = {energy: {f: Energy}, road: {f: Road}, bridge: {f: Bridge, dark: true}, loop: {f: Loop}};

const Sub: React.FC<{cap: Cap; T: number; y: number; light: boolean}> = ({cap, T, y, light}) => {
  const n = cap.p.reduce((s, w) => s + w.x.length * (w.k ? 0.56 : 0.63) + 0.3, 0), fs = Math.min(74, 900 / n), a = e(T, cap.t - 0.05, 0.16);
  return <div style={{position: 'absolute', left: 60, width: 960, top: y, height: 110, display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap', gap: fs * 0.27, opacity: a, transform: `translateY(${(1 - a) * 14}px)`, color: light ? '#fff' : C.ink, textShadow: light ? '0 3px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)' : 'none'}}>
    <span style={{...SER, fontSize: 86, width: 0, marginRight: -fs * 0.27}}>{'\u200b'}</span>
    {cap.p.map((w, i) => <span key={i} style={w.k ? {...SER, fontSize: fs * 1.16, color: light ? C.lemon : '#0C8F63'} : {...SAN, fontSize: fs * 0.94}}>{w.x}</span>)}</div>;
};
export const Risunok: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, evs: Ev[] = P.ev.filter((v: Ev) => v.k === 'sc' || v.k === 'off'), i = evs.map((v) => v.t <= T).lastIndexOf(true), cur = evs[i];
  const open = cur?.k === 'sc' ? cur : cur && T < cur.t + 0.22 && evs[i - 1]?.k === 'sc' ? evs[i - 1] : undefined, o = !open ? 0 : cur!.k === 'off' ? 1 - e(T, cur!.t, 0.22) : e(T, open.t, 0.2);
  const next = open && evs.find((v) => v.t > open.t), ph = open ? P.ev.filter((v: Ev) => v.k === 'ph' && v.t >= open.t && (!next || v.t <= next.t)).map((v: Ev) => T - v.t) : [], sc = open && SC[open.v];
  const tt = 1 - e(T, 3.0, 0.45, INOUT), [l1, ...rest] = P.title.split('\n'), ty = Math.max(tt * 330, ban * 610), light = !(o > 0.5 && sc && !sc.dark);
  return <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${ty}px)`}}><Foot c={c} w={1080} h={1920} fx={540} fy={mix(650, 470, ban)} s={mix(1.42, 0.94, Math.max(ban, tt * 0.45))} push={0.03} filter="contrast(1.03) saturate(1.04) brightness(1.03)" /></div>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 58%, rgba(0,0,0,.42) 72%, rgba(0,0,0,.5))'}} />
    {tt > 0 && <div style={{position: 'absolute', inset: 0, opacity: tt}}><div style={{position: 'absolute', width: 1080, height: 680, background: `linear-gradient(${C.cream} 72%, rgba(252,247,225,0))`}} />
      <div style={{position: 'absolute', top: 205, left: 60, width: 960, textAlign: 'center'}}><div style={{...SAN, fontSize: 60, color: '#2E211A'}}>{l1}</div>
        {rest.map((l: string, k: number) => <div key={k} style={{...SER, fontSize: Math.min(122, 900 / (Math.max(...rest.map((q: string) => q.length)) * 0.56)), lineHeight: 1.08, color: C.brown, opacity: 0.4 + 0.6 * e(T, 0.05 + k * 0.15, 0.4)}}>{l}</div>)}</div></div>}
    {ban > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - ban) * -940}px)`}}><div style={{position: 'absolute', width: 1080, height: 940, background: `linear-gradient(${C.cream} 86%, rgba(252,247,225,0))`}} />
      <Cover w={860} style={{position: 'absolute', left: 110, top: 215, borderRadius: 30, boxShadow: '0 18px 44px rgba(60,40,10,.28)'}} />
      <div style={{position: 'absolute', top: 716, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}><Yt s={70} /><span style={{...SAN, fontSize: 42, color: C.ink}}>полная версия на <span style={{...SER, fontSize: 50, color: '#0C8F63'}}>YouTube</span></span></div></div>}
    {open && sc && o > 0 && <AbsoluteFill style={{background: C.cream, opacity: o}}><svg width={1080} height={1920} viewBox="0 0 1080 1920">{React.createElement(sc.f, {t: T - open.t, p: ph, T})}</svg></AbsoluteFill>}
    {cap && T < c.talk && <Sub cap={cap} T={T} y={mix(1290, 1500, ban * (1 - o))} light={light} />}
    <End c={c} th={{bg: <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, #17896A, ${C.deep} 70%)`}}><svg width={1080} height={1920} style={{position: 'absolute'}}>{[330, 520, 720, 940].map((r, k) => <circle key={r} cx={540} cy={820} r={r + 12 * Math.sin(T * 1.3 + k)} fill="none" stroke={C.yel} strokeWidth={3} opacity={0.2} />)}</svg></AbsoluteFill>, ink: '#fff', ac: C.cream, acInk: C.ink, big: {...SER, color: C.lemon}, txt: SAN, radius: 60, nameSize: 138}} />
  </AbsoluteFill>;
};
