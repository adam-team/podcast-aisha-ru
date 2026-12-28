// Кино, Журнал, Кинетика
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Cap, Cover, Ctx, e, End, Ev, fit, fitBox, Foot, INOUT, last, mix, NAME, OUT, Words, Yt} from './kit';

const Grain: React.FC<{T: number; o?: number}> = ({T, o = 0.1}) => { const f = Math.floor(T * 12); return <div style={{position: 'absolute', inset: -200, backgroundImage: `url(${staticFile('noise.png')})`, backgroundPosition: `${(f * 173) % 540}px ${(f * 311) % 540}px`, mixBlendMode: 'overlay', opacity: o}} />; };

// ---------------------------------------------------------------- КИНО: full frame, film light, quiet serif, black title cards
export const Kino: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, GOLD = '#F2C879', CR = '#FBF3E4';
  const cd = last(P, T, ['card']), CD = 1.9, on = cd && T < cd.t + CD ? Math.min(e(T, cd.t - 0.05, 0.25), 1 - e(T, cd.t + CD - 0.3, 0.3)) : 0;
  const tt = 1 - e(T, 3.0, 0.5, INOUT), cut = c.si ? 1 - e(c.ss, 0, 0.45) : 0, ty = mix(0, 560, ban);
  const cy = T < 3.3 ? 1390 : mix(1230, 1370, ban);
  return <AbsoluteFill style={{background: '#070605'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${ty}px)`}}>
      <Foot c={c} w={1080} h={mix(1920, 1400, ban)} fx={540} fy={mix(575, 420, ban)} s={mix(1.2, 0.87, ban)} push={mix(0.07, 0.02, ban)} filter="contrast(1.06) saturate(.96) sepia(.05) brightness(1.05)" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 32%, rgba(0,0,0,0) 45%, rgba(8,5,2,.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(rgba(10,6,3,0) 48%, rgba(10,6,3,.72) 74%, rgba(10,6,3,.9))'}} />
    </div>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${c.si % 2 ? 90 : 5}% 30%, rgba(255,170,80,.75), rgba(255,110,40,.18) 40%, transparent 70%)`, mixBlendMode: 'screen', opacity: cut * 0.75}} />
    {ban > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 800, transform: `translateY(${(1 - ban) * -820}px)`, background: 'linear-gradient(#070605 86%, transparent)'}}>
      <Cover w={860} style={{position: 'absolute', left: 110, top: 215, boxShadow: '0 0 0 2px rgba(242,200,121,.7), 0 30px 60px #000'}} />
      <div style={{position: 'absolute', top: 716, width: 1080, textAlign: 'center', fontFamily: 'LoraI', fontStyle: 'italic', fontSize: 40, color: GOLD}}>полная версия подкаста на YouTube</div></div>}
    {tt > 0 && <div style={{position: 'absolute', left: 80, width: 920, top: 1010, opacity: tt, textAlign: 'center', fontFamily: 'Prata', color: CR, fontSize: fit(P.title, 900, 92, 0.6), lineHeight: 1.2, textShadow: '0 4px 40px #000'}}>
      {P.title.split('\n').map((l: string, i: number) => <div key={i} style={{opacity: e(T, 0 + i * 0.25, 0.5) + (i ? 0 : 0.5), letterSpacing: mix(6, 0, e(T, i * 0.25, 1.6))}}>{l}</div>)}
      <div style={{height: 2, background: GOLD, width: 300 * e(T, 0.3, 1.2), margin: '26px auto 0'}} /></div>}
    {cap && <div style={{position: 'absolute', left: 110, width: 860, top: cy, textAlign: 'center', fontFamily: 'LoraI', fontStyle: 'italic', fontWeight: 600, fontSize: 60, lineHeight: 1.26, color: CR, textShadow: '0 2px 6px rgba(0,0,0,.9), 0 0 40px rgba(0,0,0,.7)', opacity: e(T, cap.t - 0.05, 0.3)}}>
      <Words c={cap} T={T} base={{}} acc={{color: GOLD}} gap={14} /></div>}
    {on > 0 && cd && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3A2614, #1A1009 70%)', opacity: on, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: 'Prata', whiteSpace: 'pre', textAlign: 'center', color: CR, fontSize: fit(cd.v, 880, 132, 0.6), lineHeight: 1.22, letterSpacing: mix(10, 0, e(T, cd.t, 2)), transform: `scale(${1 + 0.03 * (T - cd.t)})`}}>{cd.v}</div>
      <div style={{width: 220 * e(T, cd.t + 0.1, 0.9), height: 2, background: GOLD, marginTop: 44}} /></AbsoluteFill>}
    <Bars /><Grain T={T} o={0.16} />
    <End c={c} th={{bg: <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #3A2614, #120B06 62%, #070605)'}}><Bars /><Grain T={T} o={0.16} /></AbsoluteFill>, ink: CR, ac: GOLD, acInk: '#1C1208', big: {fontFamily: 'Prata'}, txt: {fontFamily: 'Lora', fontWeight: 600}, radius: 6, nameSize: 122}} />
  </AbsoluteFill>;
};
const Bars = () => <><div style={{position: 'absolute', top: 0, width: 1080, height: 120, background: '#000'}} /><div style={{position: 'absolute', bottom: 0, width: 1080, height: 120, background: '#000'}} /></>;

// ---------------------------------------------------------------- ЖУРНАЛ: cream page, headline, framed photo, marker
export const Zhurnal: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, INK = '#1B1916', RED = '#D23B22', PAPER = '#F2ECE0';
  const hd = last(P, T, ['head', 'list']), text = hd?.k === 'head' ? hd.v : P.title, t0 = hd ? hd.t : 0, art = last(P, T, ['art']);
  const fs = fitBox(text, 930, 300, 104, 0.5, 1.02), swap = e(c.ss, 0, 0.5, INOUT), dir = c.si % 2 ? 1 : -1;
  const page = <AbsoluteFill style={{background: PAPER}}><div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('noise.png')})`, opacity: 0.05, mixBlendMode: 'multiply'}} /></AbsoluteFill>;
  return <AbsoluteFill style={{background: PAPER, color: INK}}>{page}
    <div style={{position: 'absolute', left: 70, right: 70, top: 196, display: 'flex', justifyContent: 'space-between', fontFamily: 'Golos', fontWeight: 600, fontSize: 30, borderBottom: `3px solid ${INK}`, paddingBottom: 12}}><span>{NAME}</span><span style={{color: RED}}>подкаст</span></div>
    <div style={{position: 'absolute', left: 70, top: 276, width: 940, height: 320, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-ban * 340}px)`, display: 'flex', alignItems: 'center'}}>
        {hd?.k === 'list' ? <div style={{fontFamily: 'OldB', fontSize: Math.min(84, 300 / hd.v.length / 1.16), lineHeight: 1.16}}>{hd.v.map((x: string, i: number) => <div key={x} style={{opacity: e(T, hd.t + i * 1.7, 0.4), display: 'flex', alignItems: 'center', gap: 26}}><span style={{width: 26, height: 26, borderRadius: 99, background: i ? 'transparent' : RED, border: `5px solid ${RED}`}} />{x}</div>)}</div>
          : <div style={{fontFamily: 'OldB', fontSize: fs, lineHeight: 1.02, letterSpacing: -1}}>{text.split(' ').map((w: string, i: number) => { const a = T < 0.8 && !hd ? 1 : e(T, t0 - 0.05 + i * 0.05, 0.5); return <span key={text + i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: fs * 0.12, marginBottom: -fs * 0.12, marginRight: fs * 0.25}}><span style={{display: 'inline-block', transform: `translateY(${(1 - a) * 110}%)`}}>{w}</span></span>; })}</div>}
      </div>
      {art && T < art.t + 3.2 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{position: 'absolute', left: 40 + i * 122, top: 0, width: 14, height: 320, background: RED, transform: `translateY(${(1 - e(T, art.t + i * 0.05, 0.4) + e(T, art.t + 2.8, 0.4, INOUT)) * -330}px)`}} />)}
      {ban > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - ban) * 340}px)`, display: 'flex', alignItems: 'center', gap: 34}}>
        <Cover w={540} style={{boxShadow: `0 0 0 3px ${INK}`, marginLeft: 3}} /><div style={{fontFamily: 'OldB', fontSize: 50, lineHeight: 1.08}}>Полная<br />версия подкаста <span style={{color: RED}}>на YouTube</span></div></div>}
    </div>
    <div style={{position: 'absolute', left: 70, top: 626, width: 940, height: 730, overflow: 'hidden', background: '#ddd'}}>
      <Foot c={c} w={940} h={730} fx={470 + dir * -40} fy={310} s={0.86} push={0.04} filter="contrast(1.04) saturate(.92) brightness(1.05)" />
      {c.si > 0 && swap < 1 && <div style={{position: 'absolute', inset: 0, background: PAPER, transform: `translateX(${dir * swap * 101}%)`}} />}
    </div>
    <div style={{position: 'absolute', left: 70, top: 1356, width: 940, height: 6, background: '#D9D0BF'}}><div style={{width: `${100 * T / c.talk}%`, height: 6, background: RED}} /></div>
    {cap && <div style={{position: 'absolute', left: 70, width: 890, top: 1388, fontFamily: 'Golos', fontWeight: 600, fontSize: 56, lineHeight: 1.24, letterSpacing: -1}}>
      {cap.p.map((w, i) => { const a = e(T, w.t - 0.05, 0.3); return <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: 14, opacity: 0.22 + 0.78 * a}}>{w.k ? <span style={{position: 'absolute', left: -6, right: -6, top: '16%', bottom: '8%', background: '#FFB9A6', transform: `scaleX(${a})`, transformOrigin: 'left'}} /> : null}<span style={{position: 'relative'}}>{w.x}</span></span>; })}</div>}
    <End c={c} th={{bg: page, ink: INK, ac: RED, acInk: '#fff', big: {fontFamily: 'OldB', letterSpacing: -2}, txt: {fontFamily: 'Golos', fontWeight: 600}, radius: 0, align: 'left', from: 'left', nameSize: 160, coverStyle: {boxShadow: `0 0 0 3px ${INK}`}}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- КИНЕТИКА: black and white, punch cuts, acid type
export const Kinetika: React.FC<{c: Ctx}> = ({c}) => {
  const {T, P, cap, ban} = c, AC = '#D8FF3E', K = '#0A0A0A';
  const sl = last(P, T, ['slab']), SD = 0.95, on = sl && T >= sl.t - 0.04 && T < sl.t + SD, inv = on && sl ? Math.floor((T - sl.t) * 12.5) % 6 === 1 : false;
  const tt = T < 2.6, hit = 1 - e(c.ss, 0, 0.22), ty = mix(0, 520, ban), sh = c.ss < 0.16 && c.si ? Math.sin(c.ss * 160) * 14 * hit : 0;
  const tf = fit(P.title, 900, 112, 0.53), tb = 1030 + P.title.split('\n').length * tf * 1.12;
  const cs = cap ? fitBox(cap.p.map((w) => w.x).join(' '), 880, 330, 142, 0.57, 1.16) : 100;
  return <AbsoluteFill style={{background: K, color: '#fff'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translate(${sh}px, ${ty}px) scale(${1 + hit * 0.05})`}}>
      <Foot c={c} w={1080} h={mix(1920, 1400, ban)} fx={540} fy={mix(tt ? 540 : 590, 430, ban)} s={mix(1.2, 0.87, ban)} push={mix(0.05, 0.02, ban)} filter="grayscale(1) contrast(1.22) brightness(1.04)" />
      <AbsoluteFill style={{background: 'linear-gradient(rgba(10,10,10,0) 46%, rgba(10,10,10,.82) 66%, #0A0A0A 88%)'}} /></div>
    <div style={{position: 'absolute', top: 0, left: 0, height: 14, width: `${100 * T / c.talk}%`, background: AC}} />
    {ban > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 760, background: AC, transform: `translateY(${(1 - ban) * -780}px)`}}><Cover w={860} style={{position: 'absolute', left: 110, top: 200, outline: `10px solid ${K}`}} /><div style={{position: 'absolute', top: 698, left: 0, width: 1080, textAlign: 'center', fontFamily: 'Oswald', fontWeight: 700, color: K, fontSize: 40, lineHeight: 1.2}}>ВЕСЬ ПОДКАСТ НА YOUTUBE</div></div>}
    {tt && <div style={{position: 'absolute', left: 80, top: 1000, width: 940, fontFamily: 'Oswald', fontWeight: 700, textTransform: 'uppercase', fontSize: tf, lineHeight: 1.12, color: AC}}>
      {P.title.split('\n').map((l: string, i: number) => <div key={i} style={{transform: `translateX(${(1 - (i ? e(T, i * 0.12, 0.35) : 1)) * -1100}px)`}}>{l}</div>)}</div>}
    {cap && !on && <div style={{position: 'absolute', left: 80, width: 920, top: tt ? tb : mix(1200, 1340, ban), fontFamily: 'Oswald', fontWeight: 700, textTransform: 'uppercase', fontSize: Math.min(cs, tt ? 76 : ban > 0.1 ? 104 : 142), lineHeight: 1.16, letterSpacing: -1}}>
      {cap.p.map((w, i) => { const a = e(T, w.t - 0.05, 0.14); return <span key={i} style={{display: 'inline-block', marginRight: '.24em', opacity: a > 0.05 ? 1 : 0, transform: `scale(${1.5 - 0.5 * a})`, transformOrigin: '20% 60%', ...(w.k ? {background: AC, color: K, padding: '0 .12em', marginLeft: '-.04em'} : {})}}>{w.x}</span>; })}</div>}
    {on && sl && <AbsoluteFill style={{background: inv ? K : AC, color: inv ? AC : K, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: 'Oswald', fontWeight: 700, whiteSpace: 'pre', textAlign: 'center', fontSize: fit(sl.v, 900, 900, 0.57), lineHeight: 1.08, transform: `scale(${1.25 - 0.25 * e(T, sl.t - 0.04, 0.25)}) rotate(${(1 - e(T, sl.t - 0.04, 0.3)) * -5}deg)`}}>{sl.v}</div></AbsoluteFill>}
    <End c={c} th={{bg: <AbsoluteFill style={{background: K}}><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 24, background: AC}} /><div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 180, background: AC}} /></AbsoluteFill>, ink: '#fff', ac: AC, acInk: K, big: {fontFamily: 'Oswald', fontWeight: 700, color: AC, letterSpacing: -3}, txt: {fontFamily: 'Golos', fontWeight: 700}, phoneFont: {fontFamily: 'Oswald'}, radius: 0, align: 'left', from: 'left', nameSize: 176, upper: true}} />
  </AbsoluteFill>;
};
