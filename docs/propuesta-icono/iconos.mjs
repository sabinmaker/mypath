// Propuestas de icono. No forma parte del juego: `node docs/propuesta-icono/iconos.mjs` rehace la imagen.
import { chromium } from '@playwright/test';
const g = (id, a, b, x = 0, y = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const CORAZON = 'M0 92C-28 66 -96 24 -96 -30C-96 -66 -70 -88 -42 -88C-22 -88 -8 -78 0 -62C8 -78 22 -88 42 -88C70 -88 96 -66 96 -30C96 24 28 66 0 92Z';
export const ICONOS = {
  'Árbol de la vida': `<defs>${g('a1', '#ffd77a', '#f4795b')}${g('a2', '#7fdc7c', '#23875a')}</defs><rect width="512" height="512" fill="url(#a1)"/>
    <circle cx="256" cy="212" r="168" fill="#fff" opacity=".22"/>
    <path d="M0 424Q256 352 512 424V512H0Z" fill="#17513f"/>
    <path d="M232 432C246 380 244 320 240 262H272C268 320 266 380 282 432Z" fill="#5b3426"/>
    <path d="M253 338L190 262M259 318L318 246" stroke="#5b3426" stroke-width="17" stroke-linecap="round"/>
    <g transform="translate(256 196) scale(1.62 1.5)"><path d="${CORAZON}" fill="url(#a2)"/><path d="M-72 -34C-70 -54 -58 -64 -42 -65" stroke="#d8ffd0" stroke-width="11" stroke-linecap="round" fill="none" opacity=".75"/></g>`,
  'Camino al sol': `<defs>${g('b1', '#3a2f8f', '#ff9d6c')}${g('b2', '#ffffff', '#ffd9a0')}</defs><rect width="512" height="512" fill="url(#b1)"/>
    <circle cx="256" cy="246" r="112" fill="#ffe08a"/>
    <path d="M0 268Q120 200 262 270T512 250V512H0Z" fill="#2f8f83"/><path d="M0 344Q150 268 300 330T512 316V512H0Z" fill="#1c5f69"/>
    <path d="M116 512C150 440 330 440 322 384C316 344 214 350 222 312C226 292 250 284 258 268C262 286 256 296 262 308C276 334 392 330 404 386C416 440 360 460 372 512Z" fill="url(#b2)"/>`,
  'Un año más': `<defs>${g('c1', '#2a8cf0', '#1a3fa8')}${g('c2', '#fff2c2', '#ff9b2f')}</defs><rect width="512" height="512" fill="url(#c1)"/>
    <circle cx="256" cy="150" r="128" fill="#ffe9a8" opacity=".2"/>
    <path d="M256 58C296 108 306 132 306 158A50 50 0 0 1 206 158C206 132 216 108 256 58Z" fill="url(#c2)"/>
    <rect x="230" y="206" width="52" height="118" rx="14" fill="#fff"/><path d="M230 252L282 226V258L230 284ZM230 312L282 286V318L276 324H230Z" fill="#ff6f8f"/>
    <path d="M92 356Q92 306 142 306H370Q420 306 420 356V512H92Z" fill="#ffe3c4"/>
    <path d="M92 356Q92 306 142 306H370Q420 306 420 356V388C420 424 366 424 366 388C366 430 311 430 311 392C311 440 256 440 256 396C256 430 201 430 201 392C201 424 146 424 146 388C146 420 92 420 92 388Z" fill="#ff6f8f"/>`,
  'Tu suerte': `<defs>${g('d1', '#20c7a4', '#0b6f86')}${g('d2', '#ffffff', '#dfeaf2')}</defs><rect width="512" height="512" fill="url(#d1)"/>
    <g transform="rotate(-11 256 256)"><rect x="106" y="122" width="300" height="300" rx="66" fill="#074b5c" opacity=".45"/><rect x="106" y="102" width="300" height="300" rx="66" fill="url(#d2)"/>
    <g fill="#12384a"><circle cx="176" cy="172" r="27"/><circle cx="336" cy="332" r="27"/><circle cx="336" cy="172" r="27"/><circle cx="176" cy="332" r="27"/></g>
    <g transform="translate(256 254) scale(.68)"><path d="${CORAZON}" fill="#ff4f6d"/></g></g>`,
};
const pinta = (s, px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${px}" height="${px}" style="border-radius:${px * 0.225}px;display:block">${s}</svg>`;
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1320, height: 480 } });
// Cada ficha en su propio marco de sombras para que los degradados no se pisen.
await p.setContent(`<style>body{margin:0;background:#eef2f6;font:600 22px system-ui;color:#16243f;display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding:34px;box-sizing:border-box}div{display:grid;gap:18px;justify-items:center}span{display:flex;gap:18px;align-items:center}</style>
${Object.entries(ICONOS).map(([n, s], i) => `<div>${pinta(s, 250)}<b>${i + 1}. ${n}</b><span>${pinta(s, 60)}${pinta(s, 32)}</span></div>`).join('')}`);
await p.screenshot({ path: new URL('./propuestas.png', import.meta.url).pathname.replace(/^\/(\w:)/, '$1').replaceAll('%20', ' ') });
await b.close();
