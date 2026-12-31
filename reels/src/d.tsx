// Чисто: the picture itself, two sizes, tiny captions, one calm card at the end
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cap, Cover, Ctx, e, Foot, INOUT, mix, PHONE, Wa, Yt} from './kit';
const F: React.CSSProperties = {fontFamily: 'Unb', fontWeight: 700}, LIME = '#D6FF3D', FL = 'contrast(1.07) saturate(1.03) brightness(1.02)';
const clean = (s: string) => s.replace(/[.,!?:;«»"“”…]/g, '').trim();
const Sub: React.FC<{cap: Cap; T: number}> = ({cap, T}) => {
  const ws = cap.p.map((w) => ({x: clean(w.x), k: w.k})).filter((w) => w.x), t = ws.map((w) => (w.k ? w.x.toUpperCase() : w.x.toLowerCase())).join(' '), k = ws.some((w) => w.k);
  const fs = Math.min(k ? 66 : 58, 880 / (t.length * (k ? 0.86 : 0.74))), a = e(T, cap.t - 0.04, 0.12);
  return <div style={{position: 'absolute', left: 60, width: 960, top: 1225, height: 90, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'pre', ...F, fontSize: fs, color: '#fff', opacity: a, transform: `scale(${0.94 + 0.06 * a})`, textShadow: '0 2px 10px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.4)'}}>
    {ws.map((w, i) => <span key={i} style={{color: w.k ? LIME : '#fff'}}>{(i ? ' ' : '') + (w.k ? w.x.toUpperCase() : w.x.toLowerCase())}</span>)}</div>;
};
// the thought in two lines while the first phrase sounds, under the captions, never on the face
const Hook: React.FC<{s: string; T: number}> = ({s, T}) => {
  const L = s.split('\n'), fs = Math.min(62, 800 / (Math.max(...L.map((l) => l.length)) * 0.72)), out = e(T, 3.3, 0.35, INOUT);
  return <div style={{position: 'absolute', left: 0, width: 1080, top: 1335, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: 1 - out}}>
    {L.map((l, i) => { const a = i ? e(T, 0.25, 0.35) : 1; return <div key={i} style={{...F, fontSize: fs, lineHeight: 1.15, padding: '12px 30px 16px', borderRadius: 18, background: i ? LIME : '#fff', color: '#0E0A1E', whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 18}px)`}}>{l}</div>; })}</div>;
};
export const Chisto: React.FC<{c: Ctx}> = ({c}) => {
  const {T, cap, talk} = c, t = T - talk, S = 1920 / 1620, q = (a: number): React.CSSProperties => { const k = e(t, a, 0.6); return {opacity: k, transform: `translateY(${(1 - k) * 26}px)`}; };
  // a slow move closer on the strongest phrases; it holds until the next cut
  const zm = c.P.ev.filter((v: any) => v.k === 'zm' && v.t >= c.shot.o / 25 - 0.3).reduce((m: number, v: any) => Math.max(m, e(T, v.t - 0.1, v.v, INOUT)), 0);
  const hook = c.P.id !== 'zhizn', z = Math.min(1.24, c.shot.z * (1 + 0.13 * zm)), shot = {...c.shot, z};
  return <AbsoluteFill style={{background: '#0E0A1E', overflow: 'hidden'}}>
    <Foot c={{...c, shot, ban: 0}} w={1080} h={1920} fx={540} fy={mix(535, 560, (z - 1) / 0.17)} s={S} push={0.025} filter={FL} />
    {t < 0 && <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 52%, rgba(0,0,0,.16) 64%, rgba(0,0,0,.2))'}} />}
    {cap && t < 0 && <Sub cap={cap} T={T} />}
    {hook && T < 3.7 && <Hook s={c.P.title} T={T} />}
    {t > -0.35 && <AbsoluteFill style={{background: '#0E0A1E', opacity: e(t, -0.35, 0.35, INOUT)}} />}
    {t >= 0 && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 34%, #2C1F66, #0E0A1E 72%)', opacity: e(t, 0, 0.4), color: '#fff', textAlign: 'center'}}>
      <div style={{position: 'absolute', left: 90, top: 330, ...q(0.1)}}><Cover w={900} style={{borderRadius: 28, boxShadow: '0 30px 80px rgba(0,0,0,.5)'}} /></div>
      <div style={{position: 'absolute', top: 890, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...F, fontSize: 40, ...q(0.35)}}><Yt s={78} />полная версия на YouTube</div>
      <div style={{position: 'absolute', top: 962, width: 1080, fontFamily: 'Mont', fontWeight: 600, fontSize: 42, opacity: 0.9}}><div style={q(0.5)}>ссылка в шапке профиля</div></div>
      <div style={{position: 'absolute', top: 1066, left: 440, width: 200, height: 2, background: 'rgba(255,255,255,.35)', ...q(0.9)}} />
      <div style={{position: 'absolute', top: 1108, width: 1080, ...F, fontSize: 44, lineHeight: 1.35, ...q(1.2)}}>интенсив<br /><span style={{color: LIME}}>«Душа, ум, тело»</span></div>
      <div style={{position: 'absolute', top: 1256, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontFamily: 'Mont', fontWeight: 800, fontSize: 64, whiteSpace: 'nowrap', ...q(1.6)}}><Wa s={70} />{PHONE}</div>
      <div style={{position: 'absolute', top: 1356, width: 1080, fontFamily: 'Mont', fontWeight: 600, fontSize: 38, lineHeight: 1.3, ...q(1.9)}}>напишите и получите от меня<br />полную информацию</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
