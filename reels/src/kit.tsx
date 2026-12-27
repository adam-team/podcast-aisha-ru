import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.35, 1), BACK = Easing.bezier(0.34, 1.5, 0.64, 1);
export const e = (t: number, a: number, d: number, f: (x: number) => number = OUT) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: f});
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export type Word = {x: string; t: number; k: number};
export type Cap = {t: number; end: number; p: Word[]; cta: boolean};
export type Ev = {t: number; k: string; v: any};
export type Shot = {o: number; n: number; cam: number; z: number};
export type Face = {cx: number; cy: number; w: number; h: number; x0: number; y0: number; x1: number; y1: number};
export type Ctx = {T: number; P: any; F: Face[]; cap?: Cap; ban: number; talk: number; si: number; shot: Shot; ss: number; sk: number};
export const NAME = 'Айша Аятхановна', PHONE = '+7 700 355 70 41';

export const useCtx = (P: any, F: Face[]): Ctx => {
  const f = useCurrentFrame(), T = f / 25, talk = P.talk / 25;
  let si = P.shots.findIndex((s: Shot) => f < s.o + s.n); if (si < 0) si = P.shots.length - 1;
  const shot = P.shots[si], cap = P.caps.find((c: Cap) => T >= c.t - 0.04 && T < c.end);
  const [b, bd] = P.ban, ban = Math.min(e(T, b, 0.5), 1 - e(T, b + bd - 0.4, 0.4, INOUT));
  return {T, P, F, cap, ban, talk, si, shot, ss: T - shot.o / 25, sk: Math.min(1, (f - shot.o) / shot.n)};
};
// The speaker inside a window: her face centre lands on (fx, fy); the picture always covers the window.
export const Foot: React.FC<{c: Ctx; w: number; h: number; fx: number; fy: number; s: number; push?: number; style?: React.CSSProperties; filter?: string; ph?: number; mov?: boolean; free?: boolean}> =
  ({c, w, h, fx, fy, s, push = 0.03, style, filter, ph = 1620, mov, free}) => {
  if (c.T >= c.talk) return null;
  const a = c.F[c.si]; let k = s * mix(c.shot.z, 1, c.ban) * (1 + push * c.sk);
  if (!free) k = Math.max(k, w / 1620, h / ph);
  let x = fx - a.cx * k, y = fy - a.cy * k;
  if (!free) { x = Math.min(0, Math.max(w - 1620 * k, x)); y = Math.min(0, Math.max(h - ph * k, y)); }
  return <div style={{position: 'absolute', width: w, height: h, overflow: free ? 'visible' : 'hidden', ...style}}>
    <OffthreadVideo muted transparent={mov} src={staticFile(mov ? 'plate.mov' : 'plate.mp4')} style={{position: 'absolute', left: 0, top: 0, width: 1620, height: ph, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${k})`, filter}} />
  </div>;
};
export const fit = (t: string, w: number, max: number, k: number) => Math.min(max, w / (Math.max(...t.split('\n').map((l) => l.length)) * k));
// font size for a wrapped block of a given width and height
export const fitBox = (t: string, w: number, h: number, max: number, k: number, lh = 1.05) => {
  for (let s = max; s > 20; s -= 2) { let lines = 0; for (const para of t.split('\n')) { let L = 0; lines++; for (const q of para.split(' ')) { const n = (q.length + 1) * k * s; if (L + n > w + k * s && L) { lines++; L = n; } else L += n; } } const long = Math.max(...t.split(/\s/).map((q) => q.length)) * k * s; if (lines * s * lh <= h && long <= w) return s; }
  return 20;
};
export const Cover: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => <Img src={staticFile('cover.jpg')} style={{width: w, height: w * 9 / 16, display: 'block', ...style}} />;
export const Yt: React.FC<{s?: number; c?: string; p?: string}> = ({s = 60, c = '#FF0033', p = '#fff'}) => <svg width={s} height={s * 0.7} viewBox="0 0 100 70" style={{display: 'inline-block', verticalAlign: 'middle', flex: 'none'}}><rect width="100" height="70" rx="18" fill={c} /><path d="M40 19 L68 35 L40 51 Z" fill={p} /></svg>;
export const Wa: React.FC<{s?: number; c?: string; p?: string}> = ({s = 60, c = '#25D366', p = '#fff'}) => <svg width={s} height={s} viewBox="0 0 64 64" style={{display: 'inline-block', verticalAlign: 'middle', flex: 'none'}}><path d="M32 3a29 29 0 0 0-25 43.6L3 61l14.8-3.9A29 29 0 1 0 32 3Z" fill={c} /><path d="M23 17c-2-1-6 2-6 7 0 9 13 22 23 23 5 0 8-3 8-6 0-2-7-6-9-5l-3 4c-6-2-11-7-13-12l4-3c1-2-2-7-4-8Z" fill={p} /></svg>;
export const Words: React.FC<{c: Cap; T: number; base: React.CSSProperties; acc: React.CSSProperties; anim?: (k: number) => React.CSSProperties; d?: number; gap?: number}> = ({c, T, base, acc, anim, d = 0.25, gap = 16}) =>
  <>{c.p.map((w, i) => { const a = anim ? e(T, w.t - 0.06, d) : 1; return <span key={i} style={{display: 'inline-block', whiteSpace: 'nowrap', marginRight: gap, ...base, ...(w.k ? acc : {}), ...(anim ? anim(a) : {})}}>{w.x}</span>; })}</>;
export const last = (P: any, T: number, ks: string[]): Ev | undefined => P.ev.filter((v: Ev) => ks.includes(v.k) && v.t <= T + 0.05).pop();

// ------------------------------------------------------------------ the shared ending, dressed by a theme
export type Theme = {bg: React.ReactNode; ink: string; ac: string; acInk: string; big: React.CSSProperties; txt: React.CSSProperties; radius: number; coverStyle?: React.CSSProperties; align?: 'left' | 'center'; rot?: number; from?: 'up' | 'left' | 'scale' | 'cut'; nameSize?: number; upper?: boolean; phoneFont?: React.CSSProperties};
export const End: React.FC<{c: Ctx; th: Theme}> = ({c, th}) => {
  const t = c.T - c.talk; if (t < 0) return null;
  const al = th.align || 'center', L = al === 'left', A2 = 5.3, out = e(t, A2 - 0.35, 0.35, INOUT), rot = th.rot || 0;
  const mv = (a: number): React.CSSProperties => { const k = e(t, a, 0.55, th.from === 'scale' ? BACK : OUT); return {opacity: Math.min(1, k * 1.8), transform: th.from === 'left' ? `translateX(${(1 - k) * -120}px)` : th.from === 'scale' ? `scale(${0.6 + 0.4 * k}) rotate(${rot * (2 - k)}deg)` : th.from === 'cut' ? undefined : `translateY(${(1 - k) * 60}px)`}; };
  const U = (s: string) => th.upper ? s.toUpperCase() : s, box: React.CSSProperties = {position: 'absolute', left: 80, width: 880, textAlign: al, color: th.ink}, ns = th.nameSize || 124;
  const pulse = 1 + 0.012 * Math.sin(t * 5);
  return <AbsoluteFill style={{overflow: 'hidden'}}>{th.bg}
    {t < A2 && <div style={{opacity: 1 - out, transform: `translateY(${-out * 50}px)`, position: 'absolute', inset: 0}}>
      <div style={{...box, top: 400, ...th.txt, fontSize: 48, ...mv(0.05)}}>{U('Интенсив')}</div>
      <div style={{...box, top: 470, ...th.big, fontSize: ns, lineHeight: 1.04, ...mv(0.15)}}>{U('Душа,')} {U('ум,')}<br />{U('тело')}</div>
      <div style={{...box, top: 470 + ns * 2.08 + 70, ...th.txt, fontSize: 54, ...mv(0.7)}}>{'Напишите в WhatsApp'}</div>
      <div style={{...box, top: 470 + ns * 2.08 + 160, ...mv(1.0)}}><div style={{display: 'inline-flex', alignItems: 'center', gap: 22, background: th.ac, color: th.acInk, borderRadius: th.radius, padding: '26px 40px', transform: `scale(${pulse})`, transformOrigin: L ? 'left center' : 'center'}}><Wa s={72} /><span style={{...th.txt, ...th.phoneFont, fontSize: 78, fontWeight: 800, whiteSpace: 'nowrap', letterSpacing: -1}}>{PHONE}</span></div></div>
      <div style={{...box, top: 470 + ns * 2.08 + 340, ...th.txt, fontSize: 50, lineHeight: 1.25, ...mv(1.4)}}>и получите от меня<br />полную информацию</div>
    </div>}
    {t >= A2 - 0.1 && (() => { const q = (a: number) => mv(A2 + a); return <>
      <div style={{...box, top: 330, ...th.big, fontSize: ns * 0.72, lineHeight: 1.08, ...q(0)}}>{U('Полная версия')}<br />{U('подкаста')}</div>
      <div style={{position: 'absolute', left: 80, top: 330 + ns * 1.56 + 40, width: 880, ...q(0.15)}}><div style={{transform: `rotate(${rot}deg)`}}><Cover w={880} style={{borderRadius: Math.min(th.radius, 28), boxShadow: '0 24px 60px rgba(0,0,0,.28)', ...th.coverStyle}} /></div></div>
      <div style={{...box, top: 330 + ns * 1.56 + 590, display: 'flex', alignItems: 'center', justifyContent: L ? 'flex-start' : 'center', gap: 22, ...q(0.35)}}><Yt s={92} /><span style={{...th.txt, fontSize: 60, fontWeight: 800}}>на YouTube</span></div>
      <div style={{...box, top: 330 + ns * 1.56 + 685, ...th.txt, fontSize: 54, ...q(0.55)}}>Ссылка в шапке профиля</div>
      <div style={{...box, top: 330 + ns * 1.56 + 790, ...q(0.9)}}><span style={{...th.txt, display: 'inline-block', fontSize: 40, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: 0.9}}>Интенсив «Душа, ум, тело»<br />WhatsApp {PHONE}</span></div>
    </>; })()}
  </AbsoluteFill>;
};
