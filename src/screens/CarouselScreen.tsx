import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Download, Copy, Check, Loader2, Camera, Pencil, X, Grid2x2, Grid3x3, RefreshCw } from 'lucide-react';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import { CarouselContent } from '../types';

interface Props {
  key?: string;
  content: CarouselContent;
  onContentChange?: (c: CarouselContent) => void;
  onStartOver: () => void;
  onBackToScript: () => void;
  onRegenerate?: (slideCount: number) => void;
}

/* ═══════ THEMES ═══════ */
interface TwTheme {
  name: string; bg: string; bg2: string; border: string; accent: string;
  text1: string; text2: string; text3: string; swTop: string; swBot: string; swDot: string;
}
interface ThTheme {
  name: string; thBg: string; thCard: string; thBorder: string; acc: string;
  t1: string; t3: string; avBg: string; swTop: string; swBot: string; swDot: string;
}

const TW_THEMES: TwTheme[] = [
  { name:'Twitter',  bg:'#000000', bg2:'#16181c', border:'#2f3336', accent:'#1d9bf0', text1:'#e7e9ea', text2:'#71767b', text3:'#536471', swTop:'#000', swBot:'#16181c', swDot:'#1d9bf0' },
  { name:'Noite',    bg:'#0d1117', bg2:'#161b22', border:'#30363d', accent:'#58a6ff', text1:'#f0f6fc', text2:'#8b949e', text3:'#6e7681', swTop:'#0d1117', swBot:'#161b22', swDot:'#58a6ff' },
  { name:'Verde',    bg:'#0a0f0a', bg2:'#111a11', border:'#1e3a1e', accent:'#3fb950', text1:'#e6edf3', text2:'#7a8a7a', text3:'#556655', swTop:'#0a0f0a', swBot:'#111a11', swDot:'#3fb950' },
  { name:'Roxo',     bg:'#0d0d1a', bg2:'#14142b', border:'#2d2b55', accent:'#a78bfa', text1:'#f1f0ff', text2:'#7c7aaa', text3:'#5c5a8a', swTop:'#0d0d1a', swBot:'#14142b', swDot:'#a78bfa' },
  { name:'Rosa',     bg:'#0f0a0d', bg2:'#1a1015', border:'#3d1a2a', accent:'#f472b6', text1:'#fdf2f8', text2:'#9a6a80', text3:'#7a4a60', swTop:'#0f0a0d', swBot:'#1a1015', swDot:'#f472b6' },
  { name:'Laranja',  bg:'#0f0a00', bg2:'#1a1200', border:'#3d2a00', accent:'#fb923c', text1:'#fff8f0', text2:'#9a7a50', text3:'#7a5a30', swTop:'#0f0a00', swBot:'#1a1200', swDot:'#fb923c' },
  { name:'Claro',    bg:'#ffffff', bg2:'#f7f9f9', border:'#eff3f4', accent:'#1d9bf0', text1:'#0f1419', text2:'#536471', text3:'#8899a6', swTop:'#fff', swBot:'#f7f9f9', swDot:'#1d9bf0' },
  { name:'Creme',    bg:'#faf8f3', bg2:'#f0ece0', border:'#ddd8c8', accent:'#b5662a', text1:'#2c2416', text2:'#7a6a50', text3:'#9a8a70', swTop:'#faf8f3', swBot:'#f0ece0', swDot:'#b5662a' },
];

const TH_THEMES: ThTheme[] = [
  { name:'Branco',   thBg:'#ffffff', thCard:'#f7f9f9', thBorder:'#eff3f4', acc:'#000000', t1:'#0f1419', t3:'#536471', avBg:'#e1e8ed', swTop:'#fff', swBot:'#f7f9f9', swDot:'#000' },
  { name:'Cinza',    thBg:'#f5f5f5', thCard:'#ebebeb', thBorder:'#ddd',    acc:'#1d9bf0', t1:'#0f1419', t3:'#536471', avBg:'#dde',    swTop:'#f5f5f5', swBot:'#ebebeb', swDot:'#1d9bf0' },
  { name:'Creme',    thBg:'#faf8f3', thCard:'#f0ece0', thBorder:'#ddd8c8', acc:'#b5662a', t1:'#2c2416', t3:'#9a8070', avBg:'#e8e0d0', swTop:'#faf8f3', swBot:'#f0ece0', swDot:'#b5662a' },
  { name:'Menta',    thBg:'#f2faf5', thCard:'#e3f5ea', thBorder:'#c8e6d4', acc:'#16803a', t1:'#0a1f12', t3:'#4a7a5a', avBg:'#d0edda', swTop:'#f2faf5', swBot:'#e3f5ea', swDot:'#16803a' },
  { name:'Lavanda',  thBg:'#f7f5ff', thCard:'#ece8ff', thBorder:'#d8d0f8', acc:'#6d28d9', t1:'#1a0a3a', t3:'#6a5a90', avBg:'#ddd8f8', swTop:'#f7f5ff', swBot:'#ece8ff', swDot:'#6d28d9' },
  { name:'Pessego',  thBg:'#fff8f5', thCard:'#fdeee8', thBorder:'#f5d8c8', acc:'#c2410c', t1:'#2a1208', t3:'#9a6a50', avBg:'#f8ddd0', swTop:'#fff8f5', swBot:'#fdeee8', swDot:'#c2410c' },
  { name:'Ceu',      thBg:'#f0f9ff', thCard:'#e1f5fe', thBorder:'#b3e5fc', acc:'#0277bd', t1:'#012d50', t3:'#4a7a9a', avBg:'#c8e8f8', swTop:'#f0f9ff', swBot:'#e1f5fe', swDot:'#0277bd' },
  { name:'Escuro',   thBg:'#1a1a2e', thCard:'#16213e', thBorder:'#2a2a4e', acc:'#e94560', t1:'#eaeaea', t3:'#7a7a9a', avBg:'#2a2a4e', swTop:'#1a1a2e', swBot:'#16213e', swDot:'#e94560' },
];

const VP = 'M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91C2.88 9.33 2 10.57 2 12s.88 2.67 2.19 3.34c-.46 1.39-.2 2.9.81 3.91s2.52 1.26 3.91.81c.66 1.31 1.91 2.19 3.34 2.19s2.67-.88 3.33-2.19c1.4.46 2.91.2 3.92-.81s1.26-2.52.8-3.91C21.37 14.67 22.25 13.43 22.25 12zm-13.47 4.27L5 12.48l1.41-1.42 2.36 2.37 6.27-6.28 1.41 1.42-7.67 7.7z';

function esc(s: string) { return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function getInitials(name: string) { return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2); }

/* ═══════ ASPECT RATIOS ═══════ */
interface AspectRatio { id: string; label: string; desc: string; w: number; h: number; icon: string; }
const ASPECT_RATIOS: AspectRatio[] = [
  { id: '4:5',  label: '4:5',  desc: 'Instagram Carrossel', w: 1080, h: 1350, icon: '📱' },
  { id: '1:1',  label: '1:1',  desc: 'Feed / LinkedIn',     w: 1080, h: 1080, icon: '⬜' },
  { id: '9:16', label: '9:16', desc: 'Stories / Reels',      w: 1080, h: 1920, icon: '📲' },
];

/* ═══════ TWITTER RENDERERS ═══════ */
function twAvatarHtml(src: string | null, name: string) {
  return src
    ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
    : `<span style="font-size:38px;font-weight:900;color:#fff;">${getInitials(name)}</span>`;
}

// Pill card: html2canvas includes font ascender space above glyphs (~20% of font-size),
// making text appear lower within padded containers. Fix: asymmetric padding —
// less on top, more on bottom — to visually center the rendered glyphs.
function pillCard(text: string, dotColor: string, bgColor: string, borderColor: string, borderRadius: string, padding: string, fontSize: string, textColor: string, _dotSize: number, mb = '0px') {
  const [pv, ph] = padding.split(' ').length >= 2 ? padding.split(' ') : [padding, padding];
  const pvNum = parseInt(pv);
  const fsNum = parseInt(fontSize);
  // Ascender offset: html2canvas adds ~20% of font-size as invisible space above glyphs
  const ascenderOffset = Math.round(fsNum * 0.2);
  const padTop = Math.max(pvNum - ascenderOffset, 4);
  const padBot = pvNum + ascenderOffset;
  return `<div style="background:${bgColor};border:1.5px solid ${borderColor};border-radius:${borderRadius};margin-bottom:${mb};display:block;padding:${padTop}px ${ph} ${padBot}px ${ph};">
    <span style="display:block;font-size:${fontSize};font-weight:600;color:${textColor};line-height:1.1;"><font color="${dotColor}">● </font>${text}</span>
  </div>`;
}

function twHeader(name: string, handle: string, avatarSrc: string | null, t: TwTheme) {
  return `<div style="display:flex;align-items:center;gap:28px;padding:64px 80px 0;flex-shrink:0;">
    <div style="width:96px;height:96px;border-radius:50%;background:${t.accent};display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;">${twAvatarHtml(avatarSrc, name)}</div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="font-size:34px;font-weight:800;color:${t.text1};letter-spacing:-0.5px;">${esc(name)}</span>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="${t.accent}"><path d="${VP}"/></svg>
      </div>
      <span style="font-size:28px;color:${t.text3};">${esc(handle)}</span>
    </div>
  </div>
  <div style="height:1px;background:${t.border};margin:44px 80px 0;flex-shrink:0;"></div>`;
}

function twFooter(idx: number, total: number, t: TwTheme) {
  const dots = Array.from({ length: total }, (_, j) =>
    `<div style="width:${j === idx ? '28px' : '12px'};height:12px;border-radius:${j === idx ? '6px' : '50%'};background:${j === idx ? t.accent : t.border};"></div>`
  ).join('');
  return `<div style="display:flex;align-items:center;justify-content:space-between;padding:44px 80px 56px;flex-shrink:0;">
    <div style="display:flex;gap:56px;">
      <svg width="36" height="36" fill="none" stroke="${t.text3}" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <svg width="36" height="36" fill="none" stroke="${t.text3}" stroke-width="2" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
      <svg width="36" height="36" fill="none" stroke="${t.text3}" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
    </div>
    <div style="display:flex;gap:10px;align-items:center;">${dots}</div>
  </div>`;
}

function renderTwCover(c: CarouselContent, total: number, name: string, handle: string, avatar: string | null, t: TwTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const words = esc(c.cover.title).split(' ');
  const titleHtml = `<span style="color:${t.accent}">${words.slice(0, 2).join(' ')}</span> ${words.slice(2).join(' ')}`;
  const imgSection = coverImg ? `<div style="flex:1;min-height:440px;border-radius:24px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin:0 80px 24px;flex-shrink:0;"></div>` : '';
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;">
    ${twHeader(name, handle, avatar, t)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 80px;">
      <div style="font-size:30px;font-weight:700;color:${t.accent};text-transform:uppercase;letter-spacing:0.06em;margin-bottom:${coverImg ? '28px' : '40px'};">${esc(c.cover.eyebrow)}</div>
      <div style="font-size:${coverImg ? '96px' : '110px'};font-weight:900;color:${t.text1};line-height:1.1;letter-spacing:-3px;margin-bottom:${coverImg ? '24px' : '52px'};">${titleHtml}</div>
      <div style="font-size:${coverImg ? '36px' : '40px'};color:${t.text2};line-height:1.5;margin-bottom:${coverImg ? '28px' : '72px'};max-width:920px;">${esc(c.cover.sub)}</div>
      <div style="display:inline-flex;background:${t.accent};border-radius:60px;padding:21px 56px 35px;font-size:34px;font-weight:800;color:#fff;width:fit-content;line-height:1.1;">${esc(c.cover.cta)}</div>
    </div>
    ${imgSection}
    ${twFooter(0, total, t)}
  </div>`;
}

function renderTwSlide(s: CarouselContent['slides'][0], idx: number, slideTotal: number, totalSlides: number, name: string, handle: string, avatar: string | null, t: TwTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImage = !!imageSrc || gridImages.length > 0;

  if (hasImage) {
    const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
    return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;">
      ${twHeader(name, handle, avatar, t)}
      <div style="flex:1;padding:48px 80px;display:flex;flex-direction:column;">
        <div style="font-size:28px;font-weight:700;color:${t.accent};margin-bottom:20px;">${s.num} / ${String(slideTotal).padStart(2, '0')}</div>
        <div style="font-size:56px;font-weight:900;color:${t.text1};line-height:1.08;letter-spacing:-1.5px;margin-bottom:24px;">${esc(s.title)}</div>
        <div style="font-size:34px;color:${t.text2};line-height:1.55;margin-bottom:24px;">${esc(s.desc)}</div>
        ${pillCard(esc(s.pill), t.accent, t.bg2, t.border, '16px', '28px 36px', '28px', t.text1, 18, '32px')}
        ${imageHtml}
      </div>
      ${twFooter(idx, totalSlides, t)}
    </div>`;
  }

  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;">
    ${twHeader(name, handle, avatar, t)}
    <div style="flex:1;padding:60px 80px;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-size:30px;font-weight:700;color:${t.accent};margin-bottom:28px;">${s.num} / ${String(slideTotal).padStart(2, '0')}</div>
      <div style="font-size:80px;font-weight:900;color:${t.text1};line-height:1.05;letter-spacing:-2px;margin-bottom:32px;">${esc(s.title)}</div>
      <div style="font-size:40px;color:${t.text2};line-height:1.6;margin-bottom:32px;">${esc(s.desc)}</div>
      ${pillCard(esc(s.pill), t.accent, t.bg2, t.border, '20px', '32px 44px', '32px', t.text1, 20)}
    </div>
    ${twFooter(idx, totalSlides, t)}
  </div>`;
}

function renderTwClose(c: CarouselContent, idx: number, total: number, name: string, handle: string, avatar: string | null, t: TwTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;">
    ${twHeader(name, handle, avatar, t)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 80px;">
      <div style="font-size:88px;font-weight:900;color:${t.text1};line-height:1.05;letter-spacing:-2.5px;margin-bottom:48px;">${esc(c.close.q)} <span style="color:${t.accent}">${esc(c.close.qHighlight)}</span></div>
      <div style="font-size:40px;color:${t.text2};line-height:1.6;margin-bottom:72px;max-width:920px;">${esc(c.close.sub)}</div>
      <div style="display:inline-flex;border:2px solid ${t.border};border-radius:60px;padding:21px 56px 35px;font-size:34px;font-weight:700;color:${t.accent};width:fit-content;line-height:1.1;">${esc(c.close.cta)}</div>
    </div>
    ${twFooter(idx, total, t)}
  </div>`;
}

/* ═══════ THREADS RENDERERS ═══════ */
function thHeader(name: string, handle: string, avatarSrc: string | null, t: ThTheme, showArrow: boolean) {
  const avatarInner = avatarSrc
    ? `<img src="${avatarSrc}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
    : `<span style="font-size:44px;font-weight:700;">${getInitials(name)}</span>`;
  const arrow = showArrow
    ? `<div style="position:absolute;right:0;top:50%;transform:translateY(-50%);color:${t.t3};"><svg width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></div>`
    : '';
  return `<div style="display:flex;align-items:center;gap:24px;flex-shrink:0;margin-bottom:44px;position:relative;">
    <div style="width:96px;height:96px;border-radius:50%;background:${t.avBg};border:1px solid ${t.thBorder};display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;">${avatarInner}</div>
    <div style="display:flex;flex-direction:column;gap:4px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:36px;font-weight:700;color:${t.t1};letter-spacing:-0.5px;">${esc(name)}</span>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="${t.acc}"><path d="${VP}"/></svg>
      </div>
      <span style="font-size:28px;color:${t.t3};">${esc(handle)}</span>
    </div>
    ${arrow}
  </div>`;
}

function renderThCover(c: CarouselContent, name: string, handle: string, avatar: string | null, t: ThTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const words = esc(c.cover.title).split(' ');
  const titleHtml = `<span style="color:${t.acc}">${words.slice(0, 2).join(' ')}</span> ${words.slice(2).join(' ')}`;
  const imgSection = coverImg ? `<div style="flex:1;min-height:420px;border-radius:24px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;flex-shrink:0;margin-top:28px;"></div>` : '';
  return `<div style="width:${W}px;height:${H}px;background:${t.thBg};display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',sans-serif;overflow:hidden;padding:90px 90px 80px;">
    ${thHeader(name, handle, avatar, t, true)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:${coverImg ? 'flex-start' : 'center'};">
      <div style="display:inline-flex;background:${t.acc};color:#fff;font-size:24px;font-weight:700;padding:11px 36px 21px;border-radius:60px;margin-bottom:${coverImg ? '24px' : '52px'};width:fit-content;text-transform:uppercase;letter-spacing:0.04em;line-height:1.1;">${esc(c.cover.eyebrow)}</div>
      <div style="font-size:${coverImg ? '92px' : '100px'};font-weight:900;color:${t.t1};line-height:1.1;letter-spacing:-3px;margin-bottom:${coverImg ? '24px' : '48px'};">${titleHtml}</div>
      <div style="font-size:${coverImg ? '36px' : '40px'};color:${t.t3};line-height:1.55;margin-bottom:${coverImg ? '24px' : '64px'};max-width:900px;">${esc(c.cover.sub)}</div>
      <div style="display:inline-flex;border:2.5px solid ${t.t1};border-radius:60px;padding:18px 52px 30px;font-size:32px;font-weight:800;color:${t.t1};width:fit-content;line-height:1.1;">${esc(c.cover.cta)}</div>
      ${imgSection}
    </div>
    <div style="height:1.5px;background:${t.thBorder};margin-top:44px;"></div>
  </div>`;
}

function renderThSlide(s: CarouselContent['slides'][0], name: string, handle: string, avatar: string | null, t: ThTheme, showArrow: boolean, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImage = !!imageSrc || gridImages.length > 0;

  if (hasImage) {
    const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
    return `<div style="width:${W}px;height:${H}px;background:${t.thBg};display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',sans-serif;overflow:hidden;padding:90px 90px 80px;">
      ${thHeader(name, handle, avatar, t, showArrow)}
      <div style="display:inline-flex;align-items:center;justify-content:center;background:${t.acc};color:#fff;font-size:22px;font-weight:800;width:56px;height:56px;border-radius:50%;margin-bottom:28px;">${s.num}</div>
      <div style="flex:1;display:flex;flex-direction:column;">
        <div style="font-size:44px;color:${t.t1};line-height:1.3;letter-spacing:-0.5px;margin-bottom:24px;"><strong style="font-weight:800;">${esc(s.title)}</strong><br><br>${esc(s.desc)}</div>
        ${pillCard(esc(s.pill), t.acc, t.thCard, t.thBorder, '20px', '28px 40px', '28px', t.t1, 18, '28px')}
        ${imageHtml}
      </div>
      <div style="height:1.5px;background:${t.thBorder};margin-top:36px;"></div>
    </div>`;
  }

  return `<div style="width:${W}px;height:${H}px;background:${t.thBg};display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',sans-serif;overflow:hidden;padding:90px 90px 80px;">
    ${thHeader(name, handle, avatar, t, showArrow)}
    <div style="display:inline-flex;align-items:center;justify-content:center;background:${t.acc};color:#fff;font-size:22px;font-weight:800;width:64px;height:64px;border-radius:50%;margin-bottom:36px;">${s.num}</div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-size:54px;color:${t.t1};line-height:1.3;letter-spacing:-0.5px;margin-bottom:32px;"><strong style="font-weight:800;">${esc(s.title)}</strong><br><br>${esc(s.desc)}</div>
      ${pillCard(esc(s.pill), t.acc, t.thCard, t.thBorder, '24px', '36px 48px', '32px', t.t1, 20)}
    </div>
    <div style="height:1.5px;background:${t.thBorder};margin-top:44px;"></div>
  </div>`;
}

function renderThClose(c: CarouselContent, name: string, handle: string, avatar: string | null, t: ThTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.thBg};display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',sans-serif;overflow:hidden;padding:90px 90px 80px;">
    ${thHeader(name, handle, avatar, t, false)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-size:88px;font-weight:900;color:${t.t1};line-height:1.05;letter-spacing:-2.5px;margin-bottom:44px;">${esc(c.close.q)} <span style="color:${t.acc}">${esc(c.close.qHighlight)}</span></div>
      <div style="font-size:38px;color:${t.t3};line-height:1.65;margin-bottom:64px;max-width:900px;">${esc(c.close.sub)}</div>
      <div style="display:inline-flex;background:${t.acc};color:#fff;border-radius:60px;padding:22px 56px 34px;font-size:32px;font-weight:800;width:fit-content;line-height:1.1;">${esc(c.close.cta)}</div>
    </div>
    <div style="height:1.5px;background:${t.thBorder};margin-top:44px;"></div>
  </div>`;
}

/* ═══════ LINKEDIN RENDERERS ═══════ */
interface LiTheme {
  name: string; bg: string; card: string; border: string; accent: string; accentLight: string;
  text1: string; text2: string; text3: string; swTop: string; swBot: string; swDot: string;
}

const LI_THEMES: LiTheme[] = [
  { name:'Azul',     bg:'#ffffff', card:'#f3f6f8', border:'#e0e0e0', accent:'#0a66c2', accentLight:'#e8f0fe', text1:'#191919', text2:'#666666', text3:'#999999', swTop:'#fff', swBot:'#f3f6f8', swDot:'#0a66c2' },
  { name:'Escuro',   bg:'#1b1f23', card:'#22272e', border:'#373e47', accent:'#58a6ff', accentLight:'#1a2a3a', text1:'#f0f6fc', text2:'#8b949e', text3:'#6e7681', swTop:'#1b1f23', swBot:'#22272e', swDot:'#58a6ff' },
  { name:'Verde',    bg:'#ffffff', card:'#f0faf4', border:'#d1e7dd', accent:'#198754', accentLight:'#d1e7dd', text1:'#1a1a1a', text2:'#5a5a5a', text3:'#999999', swTop:'#fff', swBot:'#f0faf4', swDot:'#198754' },
  { name:'Roxo',     bg:'#faf8ff', card:'#f0ecff', border:'#d8d0f0', accent:'#7c3aed', accentLight:'#ede9fe', text1:'#1a1028', text2:'#6b5a8a', text3:'#9a8ab0', swTop:'#faf8ff', swBot:'#f0ecff', swDot:'#7c3aed' },
  { name:'Coral',    bg:'#ffffff', card:'#fff5f5', border:'#fed7d7', accent:'#e53e3e', accentLight:'#fed7d7', text1:'#1a1a1a', text2:'#666666', text3:'#999999', swTop:'#fff', swBot:'#fff5f5', swDot:'#e53e3e' },
  { name:'Preto',    bg:'#000000', card:'#111111', border:'#2a2a2a', accent:'#ffffff', accentLight:'#222222', text1:'#f5f5f5', text2:'#888888', text3:'#555555', swTop:'#000', swBot:'#111', swDot:'#fff' },
  { name:'Creme',    bg:'#fefcf6', card:'#f8f4ea', border:'#e8dfc8', accent:'#a0621a', accentLight:'#f0e6d0', text1:'#2c2010', text2:'#7a6a4a', text3:'#a09070', swTop:'#fefcf6', swBot:'#f8f4ea', swDot:'#a0621a' },
  { name:'Oceano',   bg:'#f0fdfa', card:'#e0f7f0', border:'#b2e0d4', accent:'#0d9488', accentLight:'#ccfbf1', text1:'#134e4a', text2:'#5a8a84', text3:'#8aafa8', swTop:'#f0fdfa', swBot:'#e0f7f0', swDot:'#0d9488' },
];

function liAccentBar(accent: string, height: string = '100%') {
  return `<div style="position:absolute;left:0;top:0;width:8px;height:${height};background:${accent};border-radius:0 4px 4px 0;"></div>`;
}

function renderLiCover(c: CarouselContent, total: number, t: LiTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const titleParts = c.cover.title.split(/\s+/);
  const lastWord = titleParts.pop() || '';
  const restTitle = titleParts.join(' ');
  const titleHtml = restTitle ? `${esc(restTitle)} <span style="color:${t.accent}">${esc(lastWord)}</span>` : `<span style="color:${t.accent}">${esc(lastWord)}</span>`;
  const imgSection = coverImg ? `<div style="flex:1;min-height:440px;border-radius:20px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;flex-shrink:0;margin-top:28px;"></div>` : '';
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;position:relative;">
    ${liAccentBar(t.accent)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:${coverImg ? 'flex-start' : 'center'};padding:${coverImg ? '80px 100px 48px' : '100px 100px 80px'};">
      <div style="display:inline-flex;background:${t.accentLight};border:1.5px solid ${t.border};border-radius:12px;padding:10px 24px 16px;font-size:22px;font-weight:700;color:${t.accent};width:fit-content;margin-bottom:${coverImg ? '32px' : '52px'};line-height:1.1;text-transform:uppercase;letter-spacing:0.06em;">${esc(c.cover.eyebrow)}</div>
      <div style="font-size:${coverImg ? '92px' : '100px'};font-weight:900;color:${t.text1};line-height:1.05;letter-spacing:-3px;margin-bottom:${coverImg ? '20px' : '48px'};">${titleHtml}</div>
      <div style="font-size:${coverImg ? '34px' : '38px'};color:${t.text2};line-height:1.55;margin-bottom:${coverImg ? '24px' : '64px'};max-width:900px;">${esc(c.cover.sub)}</div>
      <div style="display:inline-flex;background:${t.accent};border-radius:16px;padding:24px 56px 32px;font-size:32px;font-weight:800;color:#fff;width:fit-content;line-height:1.1;">${esc(c.cover.cta)}</div>
      ${imgSection}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 100px 60px;">
      <div style="display:flex;align-items:center;gap:8px;">
        ${Array.from({length: total}, (_, i) => `<div style="width:${i === 0 ? '32px' : '10px'};height:6px;border-radius:3px;background:${i === 0 ? t.accent : t.border};"></div>`).join('')}
      </div>
      <div style="font-size:24px;color:${t.text3};font-weight:600;">1 / ${total}</div>
    </div>
  </div>`;
}

function renderLiSlide(s: CarouselContent['slides'][0], idx: number, slideTotal: number, total: number, t: LiTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImage = !!imageSrc || gridImages.length > 0;
  const numLabel = `${s.num} / ${String(slideTotal).padStart(2, '0')}`;

  const imageHtml = hasImage ? renderImageGrid(gridLayout, imageSrc, gridImages, imagePos) : '';

  if (hasImage) {
    return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;position:relative;">
      ${liAccentBar(t.accent)}
      <div style="flex:1;padding:80px 100px;display:flex;flex-direction:column;">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:32px;">
          <div style="display:inline-flex;align-items:center;justify-content:center;background:${t.accent};color:#fff;font-size:24px;font-weight:800;width:56px;height:56px;border-radius:14px;">${s.num}</div>
          <span style="font-size:24px;color:${t.text3};font-weight:600;">${numLabel}</span>
        </div>
        <div style="font-size:52px;font-weight:900;color:${t.text1};line-height:1.1;letter-spacing:-1.5px;margin-bottom:24px;">${esc(s.title)}</div>
        <div style="font-size:32px;color:${t.text2};line-height:1.55;margin-bottom:24px;">${esc(s.desc)}</div>
        ${pillCard(esc(s.pill), t.accent, t.card, t.border, '14px', '24px 36px', '26px', t.text1, 16, '24px')}
        ${imageHtml}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0 100px 50px;">
        <div style="display:flex;align-items:center;gap:8px;">
          ${Array.from({length: total}, (_, i) => `<div style="width:${i === idx ? '32px' : '10px'};height:6px;border-radius:3px;background:${i === idx ? t.accent : t.border};"></div>`).join('')}
        </div>
        <div style="font-size:24px;color:${t.text3};font-weight:600;">${idx + 1} / ${total}</div>
      </div>
    </div>`;
  }

  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;position:relative;">
    ${liAccentBar(t.accent)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:80px 100px;">
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:40px;">
        <div style="display:inline-flex;align-items:center;justify-content:center;background:${t.accent};color:#fff;font-size:28px;font-weight:800;width:64px;height:64px;border-radius:16px;">${s.num}</div>
        <span style="font-size:26px;color:${t.text3};font-weight:600;">${numLabel}</span>
      </div>
      <div style="font-size:64px;font-weight:900;color:${t.text1};line-height:1.1;letter-spacing:-2px;margin-bottom:36px;">${esc(s.title)}</div>
      <div style="font-size:38px;color:${t.text2};line-height:1.6;margin-bottom:40px;">${esc(s.desc)}</div>
      ${pillCard(esc(s.pill), t.accent, t.card, t.border, '16px', '28px 40px', '30px', t.text1, 18)}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 100px 50px;">
      <div style="display:flex;align-items:center;gap:8px;">
        ${Array.from({length: total}, (_, i) => `<div style="width:${i === idx ? '32px' : '10px'};height:6px;border-radius:3px;background:${i === idx ? t.accent : t.border};"></div>`).join('')}
      </div>
      <div style="font-size:24px;color:${t.text3};font-weight:600;">${idx + 1} / ${total}</div>
    </div>
  </div>`;
}

function renderLiClose(c: CarouselContent, idx: number, total: number, t: LiTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};display:flex;flex-direction:column;font-family:'Inter',-apple-system,sans-serif;overflow:hidden;position:relative;">
    ${liAccentBar(t.accent)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:100px;">
      <div style="font-size:88px;font-weight:900;color:${t.text1};line-height:1.05;letter-spacing:-2.5px;margin-bottom:44px;">${esc(c.close.q)} <span style="color:${t.accent}">${esc(c.close.qHighlight)}</span></div>
      <div style="font-size:38px;color:${t.text2};line-height:1.6;margin-bottom:72px;max-width:900px;">${esc(c.close.sub)}</div>
      <div style="display:inline-flex;background:${t.accent};color:#fff;border-radius:16px;padding:24px 56px 32px;font-size:32px;font-weight:800;width:fit-content;line-height:1.1;">${esc(c.close.cta)}</div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 100px 60px;">
      <div style="display:flex;align-items:center;gap:8px;">
        ${Array.from({length: total}, (_, i) => `<div style="width:${i === idx ? '32px' : '10px'};height:6px;border-radius:3px;background:${i === idx ? t.accent : t.border};"></div>`).join('')}
      </div>
      <div style="font-size:24px;color:${t.text3};font-weight:600;">${idx + 1} / ${total}</div>
    </div>
  </div>`;
}

/* ═══════ WARM MINIMALISM (Igor Rosa) ═══════ */
interface WmTheme {
  name: string; bg: string; text: string; accent: string; deco: string; grid: string;
  swTop: string; swBot: string; swDot: string;
}
const WM_THEMES: WmTheme[] = [
  { name:'Clássico', bg:'#F2EDE4', text:'#1a1a1a', accent:'#C4962A', deco:'#D4573F', grid:'rgba(100,90,80,0.06)', swTop:'#F2EDE4', swBot:'#e8dfd0', swDot:'#C4962A' },
  { name:'Rosa',     bg:'#F8F0F0', text:'#2a1018', accent:'#B85C6A', deco:'#D4573F', grid:'rgba(120,60,70,0.05)', swTop:'#F8F0F0', swBot:'#f0e0e0', swDot:'#B85C6A' },
  { name:'Verde',    bg:'#EFF5EE', text:'#1a2818', accent:'#5A8A4A', deco:'#D4573F', grid:'rgba(60,100,50,0.05)', swTop:'#EFF5EE', swBot:'#d8e8d0', swDot:'#5A8A4A' },
  { name:'Azul',     bg:'#EEF2F8', text:'#0d1f3a', accent:'#3A6A9A', deco:'#D4573F', grid:'rgba(40,60,120,0.05)', swTop:'#EEF2F8', swBot:'#d8e0f0', swDot:'#3A6A9A' },
  { name:'Escuro',   bg:'#1a1814', text:'#F2EDE4', accent:'#C4962A', deco:'#D4573F', grid:'rgba(200,180,140,0.06)', swTop:'#1a1814', swBot:'#2a2820', swDot:'#C4962A' },
];

const STAR_SVG = `<svg viewBox="0 0 100 100" style="position:absolute;top:40px;left:-30px;width:200px;opacity:0.8"><g transform="translate(50,50)"><line x1="0" y1="-42" x2="0" y2="42" stroke="DECO" stroke-width="6" stroke-linecap="round"/><line x1="-42" y1="0" x2="42" y2="0" stroke="DECO" stroke-width="6" stroke-linecap="round"/><line x1="-30" y1="-30" x2="30" y2="30" stroke="DECO" stroke-width="6" stroke-linecap="round"/><line x1="30" y1="-30" x2="-30" y2="30" stroke="DECO" stroke-width="6" stroke-linecap="round"/><line x1="-15" y1="-40" x2="15" y2="40" stroke="DECO" stroke-width="5" stroke-linecap="round"/><line x1="15" y1="-40" x2="-15" y2="40" stroke="DECO" stroke-width="5" stroke-linecap="round"/></g></svg>`;

function wmGrid(gridColor: string) {
  return `background-image:linear-gradient(${gridColor} 1px, transparent 1px),linear-gradient(90deg, ${gridColor} 1px, transparent 1px);background-size:36px 36px;`;
}

function renderWmCover(c: CarouselContent, t: WmTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const star = STAR_SVG.replace(/DECO/g, t.deco);
  const hasImg = !!coverImg;
  const titleWords = esc(c.cover.title).split(' ');
  const highlighted = titleWords.length > 2 ? titleWords.slice(0, 2) : [titleWords[0]];
  const rest = titleWords.slice(highlighted.length);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${wmGrid(t.grid)}font-family:'Playfair Display','Georgia',serif;position:relative;display:flex;flex-direction:column;padding:80px 72px;">
    ${star}
    <div style="position:absolute;top:48px;left:72px;right:72px;display:flex;justify-content:space-between;font-size:20px;font-weight:600;letter-spacing:5px;color:#888;font-family:'Inter',sans-serif;text-transform:uppercase;">
      <span>${esc(c.cover.eyebrow)}</span>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;z-index:1;">
      <p style="font-size:${hasImg ? '42px' : '52px'};font-weight:700;color:${t.accent};line-height:1.5;">${highlighted.join(' ')}</p>
      <p style="font-size:${hasImg ? '90px' : '140px'};font-weight:900;color:${t.text};line-height:1.1;margin:16px 0;">${rest.join(' ') || esc(c.cover.title)}</p>
      <p style="font-size:${hasImg ? '34px' : '42px'};font-weight:400;color:${t.text};line-height:1.4;opacity:0.8;max-width:900px;">${esc(c.cover.sub)}</p>
    </div>
    ${hasImg ? `<div style="flex:1;min-height:360px;border-radius:20px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;flex-shrink:0;margin-bottom:20px;"></div>` : ''}
    <div style="background:rgba(255,255,255,0.65);border-radius:16px;padding:24px 32px;font-size:28px;color:#555;font-family:'Playfair Display',serif;flex-shrink:0;">${esc(c.cover.cta)}</div>
  </div>`;
}

function renderWmSlide(s: CarouselContent['slides'][0], t: WmTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const star = STAR_SVG.replace(/DECO/g, t.deco).replace('width:200px', 'width:120px').replace('top:40px;left:-30px', 'top:20px;right:20px;left:auto');
  const hasImg = !!imageSrc || gridImages.length > 0;
  const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${wmGrid(t.grid)}font-family:'Playfair Display','Georgia',serif;position:relative;display:flex;flex-direction:column;padding:120px 80px 80px;">
    ${star}
    <div style="position:absolute;top:48px;left:80px;right:80px;display:flex;justify-content:space-between;font-size:20px;font-weight:600;letter-spacing:5px;color:#888;font-family:'Inter',sans-serif;text-transform:uppercase;">
      <span>PASSO ${s.num}</span>
    </div>
    <div style="margin-top:60px;">
      <div style="display:inline-flex;align-items:center;justify-content:center;background:${t.accent};width:${hasImg ? '100px' : '140px'};height:${hasImg ? '100px' : '140px'};border:3px solid ${t.accent};box-shadow:0 0 0 8px ${t.bg},0 0 0 10px ${t.accent};border-radius:4px;margin-bottom:32px;overflow:hidden;">
        <span style="font-size:${hasImg ? '64px' : '90px'};font-weight:900;color:${t.text};line-height:1.1;">${s.num}</span>
      </div>
      <p style="font-size:${hasImg ? '44px' : '56px'};font-weight:900;color:${t.text};line-height:1.2;margin-bottom:16px;">${esc(s.title)}</p>
      <p style="font-size:${hasImg ? '30px' : '38px'};font-weight:400;color:${t.text};line-height:1.4;opacity:0.75;max-width:800px;">${esc(s.desc)}</p>
    </div>
    ${hasImg ? `<div style="flex:1;display:flex;flex-direction:column;margin-top:24px;min-height:0;">${imageHtml}</div>` : '<div style="flex:1;"></div>'}
    <div style="text-align:center;font-size:22px;letter-spacing:6px;color:#aaa;font-family:'Inter',sans-serif;text-transform:uppercase;flex-shrink:0;padding-top:16px;">ARRASTE PARA O LADO</div>
  </div>`;
}

function renderWmClose(c: CarouselContent, t: WmTheme, W: number, H: number) {
  const star = STAR_SVG.replace(/DECO/g, t.deco);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${wmGrid(t.grid)}font-family:'Playfair Display','Georgia',serif;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:80px 72px;">
    ${star}
    <div style="text-align:center;z-index:1;">
      <p style="font-size:88px;font-weight:900;color:${t.text};line-height:1.2;margin-bottom:32px;">${esc(c.close.q)} <span style="color:${t.accent};">${esc(c.close.qHighlight)}</span></p>
      <p style="font-size:40px;font-weight:400;color:${t.text};line-height:1.5;opacity:0.75;max-width:860px;margin-bottom:48px;">${esc(c.close.sub)}</p>
      <div style="display:inline-flex;background:${t.accent};border-radius:60px;padding:22px 56px 30px;font-size:34px;font-weight:700;color:#fff;line-height:1.1;">${esc(c.close.cta)}</div>
    </div>
  </div>`;
}

/* ═══════ BOLD TYPOGRAPHIC ═══════ */
interface BtTheme {
  name: string; bg: string; text: string; accent: string; texture: string;
  swTop: string; swBot: string; swDot: string;
}
const BT_THEMES: BtTheme[] = [
  { name:'P&B',      bg:'#FAFAF8', text:'#111111', accent:'#111111', texture:'rgba(0,0,0,0.03)', swTop:'#FAFAF8', swBot:'#f0f0e8', swDot:'#111' },
  { name:'Creme',    bg:'#F5F0E6', text:'#2a2010', accent:'#8B6B1E', texture:'rgba(80,60,20,0.04)', swTop:'#F5F0E6', swBot:'#e8dfc8', swDot:'#8B6B1E' },
  { name:'Navy',     bg:'#F0F2F8', text:'#0d1f4e', accent:'#0d1f4e', texture:'rgba(0,0,80,0.03)', swTop:'#F0F2F8', swBot:'#d8dce8', swDot:'#0d1f4e' },
  { name:'Escuro',   bg:'#111111', text:'#f0f0e8', accent:'#f0f0e8', texture:'rgba(255,255,255,0.03)', swTop:'#111', swBot:'#222', swDot:'#f0f0e8' },
];

function renderBtCover(c: CarouselContent, t: BtTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const hasImg = !!coverImg;
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='1' height='1' fill='%23ccc' opacity='0.15'/%3E%3C/svg%3E&quot;);font-family:'Playfair Display','Georgia',serif;display:flex;flex-direction:column;${hasImg ? '' : 'justify-content:center;'}padding:80px 80px;">
    <div style="flex-shrink:0;${hasImg ? '' : ''}">
    <div style="font-size:${hasImg ? '80px' : '120px'};font-weight:900;color:${t.text};line-height:1.05;padding-bottom:32px;border-bottom:4px solid ${t.text};">${esc(c.cover.title).toUpperCase()}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;">
      <p style="font-size:${hasImg ? '34px' : '38px'};color:${t.text};opacity:0.5;font-family:'Inter',sans-serif;font-weight:600;">${esc(c.cover.sub)}</p>
      <span style="font-size:64px;color:${t.text};">→</span>
    </div>
    </div>
    ${hasImg ? `<div style="flex:1;min-height:360px;border-radius:16px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:36px;flex-shrink:0;"></div>` : ''}
  </div>`;
}

function renderBtSlide(s: CarouselContent['slides'][0], t: BtTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImg = !!imageSrc || gridImages.length > 0;
  const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='1' height='1' fill='%23ccc' opacity='0.15'/%3E%3C/svg%3E&quot;);font-family:'Playfair Display','Georgia',serif;display:flex;flex-direction:column;${hasImg ? '' : 'justify-content:center;'}padding:80px 80px;">
    ${hasImg ? '<div style="flex:1;display:flex;flex-direction:column;justify-content:center;">' : ''}
    <div style="font-size:28px;font-weight:700;color:${t.text};opacity:0.3;font-family:'Inter',sans-serif;letter-spacing:4px;text-transform:uppercase;margin-bottom:32px;">${s.num}.</div>
    <div style="font-size:${hasImg ? '60px' : '80px'};font-weight:900;color:${t.text};line-height:1.08;margin-bottom:24px;">${esc(s.title).toUpperCase()}</div>
    <div style="font-size:${hasImg ? '30px' : '38px'};color:${t.text};opacity:0.6;line-height:1.5;padding-top:24px;border-top:3px solid ${t.text};max-width:900px;">${esc(s.desc)}</div>
    ${hasImg ? '</div>' : ''}
    ${hasImg ? `<div style="flex:1;display:flex;flex-direction:column;margin-top:24px;min-height:0;">${imageHtml}</div>` : ''}
  </div>`;
}

function renderBtClose(c: CarouselContent, t: BtTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='1' height='1' fill='%23ccc' opacity='0.15'/%3E%3C/svg%3E&quot;);font-family:'Playfair Display','Georgia',serif;display:flex;flex-direction:column;justify-content:center;padding:80px 80px;">
    <div style="font-size:96px;font-weight:900;color:${t.text};line-height:1.05;padding-bottom:32px;border-bottom:4px solid ${t.text};">${esc(c.close.q)} ${esc(c.close.qHighlight)}</div>
    <p style="font-size:38px;color:${t.text};opacity:0.5;line-height:1.5;margin-top:32px;margin-bottom:48px;">${esc(c.close.sub)}</p>
    <div style="display:inline-flex;background:${t.text};color:${t.bg};border-radius:60px;padding:22px 56px 30px;font-size:32px;font-weight:700;width:fit-content;line-height:1.1;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ GRID BUSINESS ═══════ */
interface GbTheme {
  name: string; bg: string; text: string; accent: string; grid: string;
  swTop: string; swBot: string; swDot: string;
}
const GB_THEMES: GbTheme[] = [
  { name:'Navy',     bg:'#ffffff', text:'#0d1f4e', accent:'#C4962A', grid:'rgba(0,0,80,0.05)', swTop:'#fff', swBot:'#f0f2f8', swDot:'#0d1f4e' },
  { name:'Verde',    bg:'#ffffff', text:'#0a3a2a', accent:'#C4962A', grid:'rgba(0,80,40,0.05)', swTop:'#fff', swBot:'#f0f8f4', swDot:'#0a3a2a' },
  { name:'Preto',    bg:'#ffffff', text:'#111111', accent:'#C4962A', grid:'rgba(0,0,0,0.04)', swTop:'#fff', swBot:'#f5f5f5', swDot:'#111' },
  { name:'Escuro',   bg:'#0d1117', text:'#e8e8e0', accent:'#C4962A', grid:'rgba(200,180,100,0.06)', swTop:'#0d1117', swBot:'#161b22', swDot:'#C4962A' },
];

function gbGrid(gridColor: string) {
  return `background-image:linear-gradient(${gridColor} 1px, transparent 1px),linear-gradient(90deg, ${gridColor} 1px, transparent 1px);background-size:32px 32px;`;
}

function renderGbCover(c: CarouselContent, t: GbTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const hasImg = !!coverImg;
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Space Grotesk','Inter',sans-serif;display:flex;flex-direction:column;${hasImg ? '' : 'justify-content:center;'}padding:80px 80px;">
    <div style="flex-shrink:0;">
    <div style="font-size:28px;font-weight:700;color:${t.accent};letter-spacing:3px;text-transform:uppercase;margin-bottom:${hasImg ? '20px' : '40px'};">${esc(c.cover.eyebrow)}</div>
    <div style="font-size:${hasImg ? '80px' : '88px'};font-weight:700;color:${t.text};line-height:1.1;margin-bottom:${hasImg ? '16px' : '36px'};">${esc(c.cover.title)}</div>
    <div style="font-size:${hasImg ? '32px' : '36px'};color:${t.text};opacity:0.7;line-height:1.5;margin-bottom:${hasImg ? '20px' : '48px'};max-width:880px;">${esc(c.cover.sub)}</div>
    <div style="font-size:26px;font-weight:700;color:${t.text};letter-spacing:2px;text-transform:uppercase;opacity:0.5;">${esc(c.cover.cta)} →</div>
    </div>
    ${hasImg ? `<div style="flex:1;min-height:360px;border-radius:16px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:36px;flex-shrink:0;"></div>` : ''}
  </div>`;
}

function renderGbSlide(s: CarouselContent['slides'][0], t: GbTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImg = !!imageSrc || gridImages.length > 0;
  const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Space Grotesk','Inter',sans-serif;display:flex;flex-direction:column;${hasImg ? '' : 'justify-content:center;'}padding:80px 80px;">
    ${hasImg ? '<div style="flex:1;display:flex;flex-direction:column;justify-content:center;">' : ''}
    <div style="font-size:${hasImg ? '56px' : '80px'};font-weight:700;color:${t.accent};line-height:1.1;margin-bottom:24px;opacity:0.4;">${s.num}</div>
    <div style="font-size:${hasImg ? '50px' : '64px'};font-weight:700;color:${t.text};line-height:1.15;margin-bottom:20px;">${esc(s.title)}</div>
    <div style="font-size:${hasImg ? '28px' : '36px'};color:${t.text};opacity:0.85;line-height:1.5;margin-bottom:16px;max-width:900px;">${esc(s.desc)}</div>
    ${pillCard(esc(s.pill), t.accent, t.bg === '#ffffff' ? '#f8f6f0' : '#1a2030', t.grid, '14px', '24px 36px', '26px', t.text, 16)}
    ${hasImg ? '</div>' : ''}
    ${hasImg ? `<div style="flex:1;display:flex;flex-direction:column;margin-top:20px;min-height:0;">${imageHtml}</div>` : ''}
  </div>`;
}

function renderGbClose(c: CarouselContent, t: GbTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Space Grotesk','Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:80px 80px;">
    <div style="font-size:88px;font-weight:700;color:${t.text};line-height:1.1;margin-bottom:36px;">${esc(c.close.q)} <span style="color:${t.accent}">${esc(c.close.qHighlight)}</span></div>
    <div style="font-size:36px;color:${t.text};opacity:0.7;line-height:1.5;margin-bottom:56px;max-width:880px;">${esc(c.close.sub)}</div>
    <div style="display:inline-flex;background:${t.text};color:${t.bg};border-radius:12px;padding:24px 56px 30px;font-size:32px;font-weight:700;width:fit-content;line-height:1.1;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ ATTENTION GRABBER ═══════ */
interface AgTheme {
  name: string; bg: string; text: string; accent: string; grid: string;
  swTop: string; swBot: string; swDot: string;
}
const AG_THEMES: AgTheme[] = [
  { name:'Vermelho', bg:'#f8f8f6', text:'#111111', accent:'#D43030', grid:'rgba(0,0,0,0.04)', swTop:'#f8f8f6', swBot:'#f0f0e8', swDot:'#D43030' },
  { name:'Laranja',  bg:'#f8f8f6', text:'#111111', accent:'#E86A2A', grid:'rgba(0,0,0,0.04)', swTop:'#f8f8f6', swBot:'#f0f0e8', swDot:'#E86A2A' },
  { name:'Azul',     bg:'#f8f8f6', text:'#111111', accent:'#2A6AE8', grid:'rgba(0,0,0,0.04)', swTop:'#f8f8f6', swBot:'#f0f0e8', swDot:'#2A6AE8' },
  { name:'Escuro',   bg:'#111111', text:'#f0f0e8', accent:'#D43030', grid:'rgba(255,255,255,0.04)', swTop:'#111', swBot:'#222', swDot:'#D43030' },
];

function renderAgCover(c: CarouselContent, name: string, handle: string, avatar: string | null, t: AgTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const hasImg = !!coverImg;
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Inter',sans-serif;position:relative;display:flex;flex-direction:column;padding:80px 80px;">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:32px;flex-shrink:0;">
      <div style="width:56px;height:56px;border-radius:50%;background:${t.accent};overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;">${avatar ? `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">` : `<span style="font-size:24px;font-weight:900;color:${t.bg};">${getInitials(name)}</span>`}</div>
      <span style="font-size:24px;font-weight:700;color:${t.text};">${esc(handle)}</span>
    </div>
    <div style="flex-shrink:0;display:flex;flex-direction:column;">
      <div style="font-family:'Bebas Neue','Inter',sans-serif;font-size:${hasImg ? '88px' : '108px'};line-height:1.1;color:${t.text};letter-spacing:2px;text-transform:uppercase;">${esc(c.cover.title)}</div>
      <div style="width:80px;height:5px;background:${t.accent};margin-top:24px;margin-bottom:28px;border-radius:3px;flex-shrink:0;"></div>
      <div style="display:inline-flex;align-items:center;gap:12px;background:${t.text};color:${t.bg};font-size:26px;font-weight:700;padding:14px 28px;border-radius:40px;letter-spacing:2px;text-transform:uppercase;width:fit-content;">${esc(c.cover.cta)} ▶</div>
    </div>
    ${hasImg ? `<div style="flex:1;min-height:360px;border-radius:16px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;flex-shrink:0;margin-top:36px;"></div>` : ''}
  </div>`;
}

function renderAgSlide(s: CarouselContent['slides'][0], name: string, handle: string, avatar: string | null, t: AgTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImg = !!imageSrc || gridImages.length > 0;
  const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Inter',sans-serif;display:flex;flex-direction:column;padding:80px 80px;">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;flex-shrink:0;">
      <div style="width:52px;height:52px;border-radius:50%;background:${t.accent};overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;">${avatar ? `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">` : `<span style="font-size:20px;font-weight:900;color:${t.bg};">${getInitials(name)}</span>`}</div>
      <span style="font-size:24px;font-weight:700;color:${t.text};">${esc(handle)}</span>
    </div>
    <div style="${hasImg ? '' : 'flex:1;display:flex;flex-direction:column;justify-content:center;'}">
      <div style="display:flex;align-items:baseline;gap:16px;margin-bottom:16px;">
        <span style="font-family:'Bebas Neue','Inter',sans-serif;font-size:28px;letter-spacing:3px;color:${t.accent};text-transform:uppercase;font-weight:700;">DICA ${s.num}</span>
        <div style="flex:1;height:2px;background:${t.accent};opacity:0.3;"></div>
      </div>
      <div style="font-family:'Bebas Neue','Inter',sans-serif;font-size:${hasImg ? '60px' : '80px'};line-height:0.95;color:${t.text};letter-spacing:2px;text-transform:uppercase;margin-bottom:20px;">${esc(s.title)}</div>
      <div style="width:60px;height:4px;background:${t.accent};margin-bottom:20px;border-radius:2px;flex-shrink:0;"></div>
      <div style="font-size:${hasImg ? '28px' : '36px'};color:${t.text};opacity:0.7;line-height:1.5;max-width:900px;">${esc(s.desc)}</div>
    </div>
    ${hasImg ? `<div style="flex:1;display:flex;flex-direction:column;margin-top:20px;min-height:0;">${imageHtml}</div>` : ''}
  </div>`;
}

function renderAgClose(c: CarouselContent, name: string, handle: string, avatar: string | null, t: AgTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${gbGrid(t.grid)}font-family:'Inter',sans-serif;position:relative;display:flex;flex-direction:column;justify-content:center;padding:80px 80px;">
    <div style="font-family:'Bebas Neue','Inter',sans-serif;font-size:80px;line-height:0.95;color:${t.text};letter-spacing:2px;text-transform:uppercase;margin-bottom:28px;">${esc(c.close.q)}</div>
    <div style="font-family:'Bebas Neue','Inter',sans-serif;font-size:80px;line-height:0.95;color:${t.accent};letter-spacing:2px;text-transform:uppercase;margin-bottom:24px;">${esc(c.close.qHighlight)}</div>
    <div style="width:80px;height:5px;background:${t.accent};margin-bottom:32px;border-radius:3px;"></div>
    <div style="font-size:36px;color:${t.text};opacity:0.6;line-height:1.5;margin-bottom:48px;max-width:880px;">${esc(c.close.sub)}</div>
    <div style="display:inline-flex;background:${t.text};color:${t.bg};border-radius:40px;padding:20px 48px 26px;font-size:30px;font-weight:700;width:fit-content;line-height:1.1;letter-spacing:1px;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ DARK MODE MINIMAL ═══════ */
interface DmTheme {
  name: string; bg: string; text: string; accent: string; sub: string;
  swTop: string; swBot: string; swDot: string;
}
const DM_THEMES: DmTheme[] = [
  { name:'Coral',    bg:'#0d0d0d', text:'#ffffff', accent:'#E8553F', sub:'#555555', swTop:'#0d0d0d', swBot:'#1a1a1a', swDot:'#E8553F' },
  { name:'Azul',     bg:'#0d0d0d', text:'#ffffff', accent:'#3B82F6', sub:'#555555', swTop:'#0d0d0d', swBot:'#1a1a1a', swDot:'#3B82F6' },
  { name:'Verde',    bg:'#0d0d0d', text:'#ffffff', accent:'#22C55E', sub:'#555555', swTop:'#0d0d0d', swBot:'#1a1a1a', swDot:'#22C55E' },
  { name:'Dourado',  bg:'#0d0d0d', text:'#ffffff', accent:'#C4962A', sub:'#555555', swTop:'#0d0d0d', swBot:'#1a1a1a', swDot:'#C4962A' },
  { name:'Rosa',     bg:'#0d0d0d', text:'#ffffff', accent:'#EC4899', sub:'#555555', swTop:'#0d0d0d', swBot:'#1a1a1a', swDot:'#EC4899' },
];

function renderDmCover(c: CarouselContent, name: string, handle: string, t: DmTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const hasImg = !!coverImg;
  const titleWords = esc(c.cover.title).toUpperCase().split(' ');
  const midIdx = Math.ceil(titleWords.length / 2);
  const line1 = titleWords.slice(0, midIdx).join(' ');
  const line2 = titleWords.slice(midIdx).join(' ');
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;position:relative;display:flex;flex-direction:column;align-items:center;padding:80px 72px;">
    <div style="position:absolute;top:48px;left:72px;font-size:56px;font-weight:900;color:${t.sub};line-height:1.1;">20<br>26</div>
    <div style="flex-shrink:0;display:flex;flex-direction:column;justify-content:center;align-items:center;">
      <div style="font-size:${hasImg ? '48px' : '72px'};color:${t.accent};margin-bottom:${hasImg ? '12px' : '28px'};">✳</div>
      <div style="text-align:center;">
        <p style="font-size:${hasImg ? '66px' : '80px'};font-weight:900;color:${t.text};line-height:1.05;letter-spacing:2px;text-transform:uppercase;">${line1}</p>
        <p style="font-size:${hasImg ? '52px' : '80px'};font-weight:900;color:${t.accent};line-height:1.05;letter-spacing:2px;text-transform:uppercase;">${line2}</p>
      </div>
      <p style="font-size:${hasImg ? '20px' : '28px'};font-weight:700;color:${t.sub};text-align:center;text-transform:uppercase;letter-spacing:3px;margin-top:16px;">${esc(c.cover.sub)}</p>
    </div>
    ${hasImg ? `<div style="flex:1;min-height:440px;width:100%;border-radius:20px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;flex-shrink:0;margin:24px 0 20px;"></div>` : '<div style="flex:1;"></div>'}
    <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
      <div style="width:40px;height:40px;background:#333;border-radius:50%;"></div>
      <span style="font-size:22px;color:${t.sub};font-weight:600;">${esc(name)} · ${esc(handle)}</span>
    </div>
  </div>`;
}

function renderDmSlide(s: CarouselContent['slides'][0], name: string, handle: string, t: DmTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50, gridLayout: string = 'single', gridImages: string[] = []) {
  const hasImg = !!imageSrc || gridImages.length > 0;
  const imageHtml = renderImageGrid(gridLayout, imageSrc, gridImages, imagePos);
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;padding:80px 80px;">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;flex-shrink:0;">
      <div style="width:40px;height:40px;background:#333;border-radius:50%;"></div>
      <span style="font-size:22px;color:${t.sub};font-weight:600;">${esc(handle)}</span>
    </div>
    <div style="${hasImg ? '' : 'flex:1;display:flex;flex-direction:column;justify-content:center;'}">
      <div style="font-size:${hasImg ? '40px' : '56px'};font-weight:900;color:${t.accent};margin-bottom:16px;">${s.num}</div>
      <div style="font-size:${hasImg ? '52px' : '68px'};font-weight:900;color:${t.text};line-height:1.08;letter-spacing:1px;text-transform:uppercase;margin-bottom:20px;">${esc(s.title)}</div>
      <div style="font-size:${hasImg ? '28px' : '36px'};color:${t.sub};line-height:1.55;max-width:900px;">${esc(s.desc)}</div>
    </div>
    ${hasImg ? `<div style="flex:1;display:flex;flex-direction:column;margin-top:20px;min-height:0;">${imageHtml}</div>` : ''}
  </div>`;
}

function renderDmClose(c: CarouselContent, name: string, handle: string, t: DmTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:80px 72px;">
    <div style="font-size:72px;color:${t.accent};margin-bottom:28px;">✳</div>
    <div style="text-align:center;">
      <p style="font-size:80px;font-weight:900;color:${t.text};line-height:1.08;letter-spacing:2px;text-transform:uppercase;margin-bottom:20px;">${esc(c.close.q)}</p>
      <p style="font-size:80px;font-weight:900;color:${t.accent};line-height:1.08;letter-spacing:2px;text-transform:uppercase;">${esc(c.close.qHighlight)}</p>
    </div>
    <p style="font-size:30px;color:${t.sub};text-align:center;line-height:1.5;margin-top:32px;margin-bottom:48px;max-width:860px;">${esc(c.close.sub)}</p>
    <div style="display:inline-flex;background:${t.accent};color:#fff;border-radius:60px;padding:22px 56px 30px;font-size:32px;font-weight:800;line-height:1.1;">${esc(c.close.cta)}</div>
    <div style="position:absolute;bottom:48px;left:72px;display:flex;align-items:center;gap:12px;">
      <div style="width:40px;height:40px;background:#333;border-radius:50%;"></div>
      <span style="font-size:22px;color:${t.sub};font-weight:600;">${esc(name)} · ${esc(handle)}</span>
    </div>
  </div>`;
}

/* ═══════ SPLIT EDITORIAL ═══════ */
interface SeTheme {
  name: string; bg: string; imgBg: string; text: string; accent: string; sub: string;
  swTop: string; swBot: string; swDot: string;
}
const SE_THEMES: SeTheme[] = [
  { name:'Clássico', bg:'#ffffff', imgBg:'#2a2a2a', text:'#111111', accent:'#C4962A', sub:'#777777', swTop:'#fff', swBot:'#2a2a2a', swDot:'#C4962A' },
  { name:'Creme',    bg:'#FAF8F3', imgBg:'#3a3530', text:'#2c2010', accent:'#8B6B1E', sub:'#999080', swTop:'#FAF8F3', swBot:'#3a3530', swDot:'#8B6B1E' },
  { name:'Navy',     bg:'#F0F2F8', imgBg:'#0d1f4e', text:'#0d1f4e', accent:'#C4962A', sub:'#6a7a9a', swTop:'#F0F2F8', swBot:'#0d1f4e', swDot:'#C4962A' },
  { name:'Escuro',   bg:'#1a1a1a', imgBg:'#0d0d0d', text:'#f0f0e8', accent:'#C4962A', sub:'#666', swTop:'#1a1a1a', swBot:'#0d0d0d', swDot:'#C4962A' },
];

function renderSeCover(c: CarouselContent, t: SeTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const imgContent = coverImg
    ? `<div style="position:absolute;inset:0;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;"></div>`
    : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,${t.imgBg},${t.accent}22);"><span style="font-size:48px;font-weight:900;color:rgba(255,255,255,.15);letter-spacing:4px;text-transform:uppercase;">FOTO</span></div>`;
  return `<div style="width:${W}px;height:${H}px;display:flex;flex-direction:row;font-family:'Inter',sans-serif;overflow:hidden;">
    <div style="width:46%;background:${t.imgBg};position:relative;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;">
      ${imgContent}
      <div style="position:absolute;bottom:16px;left:16px;background:${t.accent};font-size:18px;font-weight:700;letter-spacing:2px;color:#000;padding:6px 14px;border-radius:4px;text-transform:uppercase;">${esc(c.cover.eyebrow)}</div>
    </div>
    <div style="flex:1;padding:64px 56px;display:flex;flex-direction:column;justify-content:center;background:${t.bg};">
      <div style="font-size:20px;font-weight:700;letter-spacing:3px;color:${t.accent};text-transform:uppercase;margin-bottom:20px;">${esc(c.cover.eyebrow)}</div>
      <div style="font-family:'Playfair Display',serif;font-size:64px;font-weight:900;color:${t.text};line-height:1.05;margin-bottom:20px;">${esc(c.cover.title)}</div>
      <div style="font-size:28px;color:${t.sub};line-height:1.55;margin-bottom:24px;">${esc(c.cover.sub)}</div>
      <div style="font-size:22px;font-weight:800;color:#fff;background:${t.accent};border-radius:8px;padding:18px 40px 24px;display:inline-block;width:fit-content;letter-spacing:1px;text-transform:uppercase;line-height:1.1;">${esc(c.cover.cta)}</div>
    </div>
  </div>`;
}
function renderSeSlide(s: CarouselContent['slides'][0], t: SeTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:80px 80px;position:relative;">
    <div style="font-family:'Playfair Display',serif;font-size:160px;font-weight:900;color:${t.bg === '#ffffff' ? '#F2EDE4' : 'rgba(255,255,255,.04)'};line-height:1.1;position:absolute;top:40px;right:48px;">${s.num}</div>
    <div style="font-size:14px;font-weight:700;letter-spacing:3px;color:${t.accent};text-transform:uppercase;margin-bottom:16px;">PASSO ${s.num}</div>
    <div style="font-family:'Playfair Display',serif;font-size:52px;font-weight:900;color:${t.text};line-height:1.1;margin-bottom:20px;">${esc(s.title)}</div>
    <div style="font-size:24px;color:${t.sub};line-height:1.6;margin-bottom:24px;">${esc(s.desc)}</div>
    <div style="width:40px;height:2px;background:${t.accent};"></div>
    ${imageSrc ? `<div style="flex:1;border-radius:16px;overflow:hidden;background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;margin-top:24px;min-height:0;"></div>` : ''}
  </div>`;
}
function renderSeClose(c: CarouselContent, t: SeTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:80px 80px;">
    <div style="font-family:'Playfair Display',serif;font-size:64px;font-weight:900;color:${t.text};line-height:1.1;margin-bottom:28px;">${esc(c.close.q)} <span style="color:${t.accent}">${esc(c.close.qHighlight)}</span></div>
    <div style="font-size:24px;color:${t.sub};line-height:1.6;margin-bottom:40px;">${esc(c.close.sub)}</div>
    <div style="font-size:18px;font-weight:700;color:${t.text};letter-spacing:2px;text-transform:uppercase;border-bottom:2px solid ${t.text};display:inline-block;width:fit-content;padding-bottom:4px;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ FULL BLEED OVERLAY ═══════ */
interface FbTheme {
  name: string; bg1: string; bg2: string; text: string; accent: string; muted: string;
  swTop: string; swBot: string; swDot: string;
}
const FB_THEMES: FbTheme[] = [
  { name:'Dourado',  bg1:'#2c2520', bg2:'#0d0a08', text:'#ffffff', accent:'#C4962A', muted:'rgba(255,255,255,.2)', swTop:'#2c2520', swBot:'#0d0a08', swDot:'#C4962A' },
  { name:'Coral',    bg1:'#2a1c1c', bg2:'#0d0808', text:'#ffffff', accent:'#E8553F', muted:'rgba(255,255,255,.2)', swTop:'#2a1c1c', swBot:'#0d0808', swDot:'#E8553F' },
  { name:'Azul',     bg1:'#1c2030', bg2:'#080a14', text:'#ffffff', accent:'#4A8AFF', muted:'rgba(255,255,255,.2)', swTop:'#1c2030', swBot:'#080a14', swDot:'#4A8AFF' },
  { name:'Verde',    bg1:'#1c2a1c', bg2:'#080d08', text:'#ffffff', accent:'#4CAF50', muted:'rgba(255,255,255,.2)', swTop:'#1c2a1c', swBot:'#080d08', swDot:'#4CAF50' },
];

function renderFbCover(c: CarouselContent, t: FbTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const bg = coverImg ? `background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;` : `background:linear-gradient(160deg,${t.bg1} 0%,${t.bg2} 100%);`;
  return `<div style="width:${W}px;height:${H}px;${bg}font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:80px;position:relative;">
    ${coverImg ? `<div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(0,0,0,.7),rgba(0,0,0,.85));"></div>` : ''}
    <div style="font-size:20px;font-weight:700;letter-spacing:4px;color:${t.accent};text-transform:uppercase;margin-bottom:24px;z-index:1;">${esc(c.cover.eyebrow)}</div>
    <div style="font-family:'Playfair Display',serif;font-size:80px;font-weight:900;color:${t.text};line-height:1.05;text-align:center;z-index:1;">${esc(c.cover.title)}</div>
    <div style="width:40px;height:2px;background:${t.accent};margin:28px 0;z-index:1;"></div>
    <div style="font-size:24px;color:${t.muted};text-align:center;z-index:1;letter-spacing:1px;">${esc(c.cover.sub)}</div>
  </div>`;
}
function renderFbSlide(s: CarouselContent['slides'][0], t: FbTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  const bg = imageSrc ? `background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;` : `background:linear-gradient(160deg,${t.bg1} 0%,${t.bg2} 100%);`;
  return `<div style="width:${W}px;height:${H}px;${bg}font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:80px;position:relative;">
    ${imageSrc ? `<div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(0,0,0,.75),rgba(0,0,0,.88));"></div>` : ''}
    <div style="font-size:16px;font-weight:700;letter-spacing:4px;color:${t.accent};text-transform:uppercase;margin-bottom:16px;z-index:1;">PASSO ${s.num}</div>
    <div style="width:24px;height:1.5px;background:${t.accent};margin-bottom:16px;z-index:1;"></div>
    <div style="font-family:'Playfair Display',serif;font-size:56px;font-weight:900;color:${t.text};line-height:1.1;z-index:1;margin-bottom:20px;">${esc(s.title)}</div>
    <div style="font-size:24px;color:${t.muted};line-height:1.6;z-index:1;">${esc(s.desc)}</div>
    <div style="position:absolute;bottom:-20px;right:40px;font-family:'Playfair Display',serif;font-size:200px;font-weight:900;color:rgba(255,255,255,.03);line-height:1.1;z-index:0;">${s.num}</div>
  </div>`;
}
function renderFbClose(c: CarouselContent, t: FbTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg2};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:80px;">
    <div style="font-family:'Playfair Display',serif;font-size:72px;font-weight:900;color:${t.text};text-align:center;line-height:1.1;margin-bottom:24px;">${esc(c.close.q)} <em style="color:${t.accent};font-style:italic;">${esc(c.close.qHighlight)}</em></div>
    <div style="font-size:22px;color:${t.muted};text-align:center;margin-bottom:32px;">${esc(c.close.sub)}</div>
    <div style="background:${t.accent};color:#000;font-size:18px;font-weight:700;letter-spacing:3px;padding:16px 40px;border-radius:40px;text-transform:uppercase;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ GRAPHIC SHAPE ═══════ */
interface GsTheme {
  name: string; bg: string; text: string; shape: string; meta: string;
  swTop: string; swBot: string; swDot: string;
}
const GS_THEMES: GsTheme[] = [
  { name:'Amarelo',  bg:'#ffffff', text:'#111111', shape:'#F5C800', meta:'#bbbbbb', swTop:'#fff', swBot:'#f5f5f5', swDot:'#F5C800' },
  { name:'Coral',    bg:'#ffffff', text:'#111111', shape:'#E8553F', meta:'#bbbbbb', swTop:'#fff', swBot:'#f5f5f5', swDot:'#E8553F' },
  { name:'Azul',     bg:'#ffffff', text:'#111111', shape:'#3B82F6', meta:'#bbbbbb', swTop:'#fff', swBot:'#f5f5f5', swDot:'#3B82F6' },
  { name:'Escuro',   bg:'#111111', text:'#f0f0e8', shape:'#F5C800', meta:'#444444', swTop:'#111', swBot:'#222', swDot:'#F5C800' },
];

function renderGsCover(c: CarouselContent, t: GsTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;position:relative;overflow:hidden;">
    <div style="width:100%;height:4px;background:${t.text};flex-shrink:0;"></div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:60px 56px 80px;position:relative;">
      <div style="width:${Math.round(W*0.35)}px;height:${Math.round(W*0.35)}px;border-radius:50%;background:${t.shape};position:absolute;right:-${Math.round(W*0.08)}px;bottom:80px;z-index:0;"></div>
      <div style="font-size:16px;font-weight:700;letter-spacing:4px;color:${t.meta};text-transform:uppercase;margin-bottom:20px;z-index:1;">${esc(c.cover.eyebrow)}</div>
      <div style="font-size:80px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;z-index:1;margin-bottom:20px;">${esc(c.cover.title)}</div>
      <div style="font-size:22px;color:${t.meta};line-height:1.6;z-index:1;max-width:${Math.round(W*0.6)}px;">${esc(c.cover.sub)}</div>
      ${coverImg ? `<div style="flex:1;min-height:300px;border-radius:16px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:28px;z-index:1;"></div>` : ''}
    </div>
    <div style="height:48px;border-top:1px solid ${t.bg === '#ffffff' ? '#eee' : '#2a2a2a'};display:flex;align-items:center;padding:0 56px;gap:20px;flex-shrink:0;">
      <span style="font-size:13px;color:${t.meta};letter-spacing:1px;">${esc(c.cover.cta)}</span>
    </div>
  </div>`;
}
function renderGsSlide(s: CarouselContent['slides'][0], t: GsTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;position:relative;overflow:hidden;">
    <div style="width:100%;height:4px;background:${t.text};flex-shrink:0;"></div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:60px 56px 80px;position:relative;">
      <div style="width:${Math.round(W*0.16)}px;height:${Math.round(W*0.16)}px;border-radius:50%;background:${t.shape};position:absolute;top:40px;right:48px;z-index:0;"></div>
      <div style="font-size:14px;font-weight:700;letter-spacing:4px;color:${t.meta};text-transform:uppercase;z-index:1;">PASSO ${s.num}</div>
      <div style="font-size:56px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-2px;z-index:1;margin-top:8px;margin-bottom:16px;">${esc(s.title)}</div>
      <div style="font-size:22px;color:${t.meta};line-height:1.6;z-index:1;max-width:${Math.round(W*0.65)}px;">${esc(s.desc)}</div>
      ${imageSrc ? `<div style="flex:1;border-radius:16px;overflow:hidden;background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;margin-top:24px;z-index:1;min-height:0;"></div>` : ''}
    </div>
    <div style="height:48px;border-top:1px solid ${t.bg === '#ffffff' ? '#eee' : '#2a2a2a'};flex-shrink:0;"></div>
  </div>`;
}
function renderGsClose(c: CarouselContent, t: GsTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;position:relative;overflow:hidden;">
    <div style="width:100%;height:4px;background:${t.text};flex-shrink:0;"></div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:60px 56px;position:relative;">
      <div style="width:${Math.round(W*0.3)}px;height:${Math.round(W*0.3)}px;border-radius:50%;background:${t.shape};position:absolute;right:-${Math.round(W*0.06)}px;bottom:60px;z-index:0;"></div>
      <div style="font-size:72px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;z-index:1;margin-bottom:20px;">${esc(c.close.q)} <span style="color:${t.shape}">${esc(c.close.qHighlight)}</span></div>
      <div style="font-size:22px;color:${t.meta};line-height:1.6;z-index:1;margin-bottom:32px;">${esc(c.close.sub)}</div>
      <div style="background:${t.text};color:${t.bg};font-size:18px;font-weight:700;padding:16px 36px;border-radius:40px;width:fit-content;z-index:1;">${esc(c.close.cta)}</div>
    </div>
  </div>`;
}

/* ═══════ ULTRA CLEAN ═══════ */
interface UcTheme {
  name: string; bg: string; text: string; muted: string;
  swTop: string; swBot: string; swDot: string;
}
const UC_THEMES: UcTheme[] = [
  { name:'Cinza',    bg:'#F5F5F3', text:'#111111', muted:'#bbbbbb', swTop:'#F5F5F3', swBot:'#e8e8e6', swDot:'#111' },
  { name:'Branco',   bg:'#ffffff', text:'#111111', muted:'#cccccc', swTop:'#fff', swBot:'#f5f5f5', swDot:'#111' },
  { name:'Creme',    bg:'#F8F5EE', text:'#2a2010', muted:'#bbb0a0', swTop:'#F8F5EE', swBot:'#e8e0d0', swDot:'#2a2010' },
  { name:'Escuro',   bg:'#141414', text:'#e8e8e0', muted:'#444444', swTop:'#141414', swBot:'#222', swDot:'#e8e8e0' },
];

function renderUcCover(c: CarouselContent, t: UcTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 64px;position:relative;overflow:hidden;">
    <div style="position:absolute;bottom:-40px;right:-10px;font-size:${Math.round(W*0.4)}px;font-weight:900;color:${t.bg === '#ffffff' || t.bg === '#F5F5F3' || t.bg === '#F8F5EE' ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.04)'};line-height:1.1;letter-spacing:-8px;">01</div>
    <div style="font-size:14px;font-weight:300;letter-spacing:5px;color:${t.muted};text-transform:uppercase;margin-bottom:16px;z-index:1;">${esc(c.cover.eyebrow)}</div>
    <div style="font-size:88px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;z-index:1;margin-bottom:16px;">${esc(c.cover.title)}</div>
    <div style="font-size:28px;font-weight:300;color:${t.muted};line-height:1.6;z-index:1;margin-bottom:24px;">${esc(c.cover.sub)}</div>
    <div style="width:24px;height:1px;background:${t.muted};z-index:1;"></div>
    ${coverImg ? `<div style="height:300px;border-radius:12px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:28px;z-index:1;"></div>` : ''}
  </div>`;
}
function renderUcSlide(s: CarouselContent['slides'][0], t: UcTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 64px;position:relative;overflow:hidden;">
    <div style="position:absolute;bottom:-40px;right:-10px;font-size:${Math.round(W*0.35)}px;font-weight:900;color:${t.bg === '#ffffff' || t.bg === '#F5F5F3' || t.bg === '#F8F5EE' ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.04)'};line-height:1.1;letter-spacing:-8px;">${s.num}</div>
    <div style="font-size:12px;font-weight:700;letter-spacing:4px;color:${t.muted};text-transform:uppercase;z-index:1;">PASSO ${s.num}</div>
    <div style="font-size:${Math.round(W*0.12)}px;font-weight:900;color:${t.bg === '#ffffff' || t.bg === '#F5F5F3' || t.bg === '#F8F5EE' ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)'};line-height:1.1;letter-spacing:-4px;z-index:0;margin:-8px 0 -16px;">${s.num}</div>
    <div style="font-size:52px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-2px;z-index:1;margin-bottom:16px;">${esc(s.title)}</div>
    <div style="font-size:20px;font-weight:300;color:${t.muted};line-height:1.6;z-index:1;">${esc(s.desc)}</div>
    ${imageSrc ? `<div style="flex:1;border-radius:12px;overflow:hidden;background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;margin-top:20px;z-index:1;min-height:0;"></div>` : ''}
  </div>`;
}
function renderUcClose(c: CarouselContent, t: UcTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 64px;position:relative;">
    <div style="font-size:64px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;margin-bottom:20px;">${esc(c.close.q)} ${esc(c.close.qHighlight)}</div>
    <div style="width:24px;height:1px;background:${t.muted};margin-bottom:20px;"></div>
    <div style="font-size:20px;font-weight:300;color:${t.muted};line-height:1.6;margin-bottom:32px;">${esc(c.close.sub)}</div>
    <div style="font-size:16px;font-weight:500;color:${t.muted};letter-spacing:2px;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ ANNOTATION / SELECTION ═══════ */
interface AnTheme {
  name: string; bg: string; text: string; sel: string; accent: string;
  swTop: string; swBot: string; swDot: string;
}
const AN_THEMES: AnTheme[] = [
  { name:'Azul',     bg:'#F0EEE8', text:'#111111', sel:'rgba(28,115,240,.22)', accent:'#D43030', swTop:'#F0EEE8', swBot:'#e4e0d8', swDot:'#1c73f0' },
  { name:'Verde',    bg:'#F0EEE8', text:'#111111', sel:'rgba(34,197,94,.2)', accent:'#D43030', swTop:'#F0EEE8', swBot:'#e4e0d8', swDot:'#22C55E' },
  { name:'Rosa',     bg:'#F0EEE8', text:'#111111', sel:'rgba(236,72,153,.18)', accent:'#D43030', swTop:'#F0EEE8', swBot:'#e4e0d8', swDot:'#EC4899' },
  { name:'Escuro',   bg:'#1a1814', text:'#e8e4d8', sel:'rgba(28,115,240,.25)', accent:'#E8553F', swTop:'#1a1814', swBot:'#2a2820', swDot:'#1c73f0' },
];

function renderAnCover(c: CarouselContent, t: AnTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const words = esc(c.cover.title).split(' ');
  const mid = Math.ceil(words.length / 2);
  const highlighted = words.slice(0, mid).map(w => `<span style="background:${t.sel};border-radius:3px;padding:0 4px;">${w}</span>`).join(' ');
  const rest = words.slice(mid).join(' ');
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 56px;position:relative;">
    <div style="position:absolute;top:24px;left:56px;font-size:14px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${t.bg === '#1a1814' ? '#555' : '#aaa'};">${esc(c.cover.eyebrow)}</div>
    <div style="font-size:90px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-4px;">${highlighted} ${rest}</div>
    ${coverImg ? `<div style="height:280px;border-radius:12px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:28px;"></div>` : ''}
    <div style="position:absolute;bottom:28px;right:48px;background:${t.text};color:${t.bg};font-size:14px;font-weight:700;padding:8px 20px;border-radius:20px;letter-spacing:1px;">${esc(c.cover.cta)}</div>
  </div>`;
}
function renderAnSlide(s: CarouselContent['slides'][0], t: AnTheme, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  const hasImg = !!imageSrc;
  // Highlight first few words of title with selection effect
  const titleWords = esc(s.title).split(' ');
  const hlCount = Math.min(Math.ceil(titleWords.length / 2), 3);
  const titleHtml = titleWords.map((w, i) => i < hlCount ? `<span style="background:${t.sel};border-radius:3px;padding:0 6px;">${w}</span>` : w).join(' ');
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 56px;position:relative;overflow:hidden;">
    <div style="font-size:16px;font-weight:700;letter-spacing:5px;color:${t.accent};text-transform:uppercase;margin-bottom:16px;position:relative;z-index:1;">PASSO ${s.num}</div>
    <div style="font-size:${hasImg ? '56px' : '80px'};font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;margin-bottom:24px;position:relative;z-index:1;">${titleHtml}</div>
    <div style="font-size:${hasImg ? '20px' : '24px'};color:${t.bg === '#1a1814' ? '#888' : '#666'};line-height:1.6;position:relative;z-index:1;">${esc(s.desc)}</div>
    ${hasImg ? `<div style="flex:1;border-radius:12px;overflow:hidden;background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;margin-top:20px;min-height:0;z-index:1;"></div>` : ''}
    <div style="position:absolute;bottom:28px;right:48px;background:${t.text};color:${t.bg};font-size:14px;font-weight:700;padding:8px 20px;border-radius:20px;letter-spacing:1px;z-index:1;">${s.num} →</div>
  </div>`;
}
function renderAnClose(c: CarouselContent, t: AnTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:60px 56px;">
    <div style="font-size:80px;font-weight:900;color:${t.text};line-height:1.1;letter-spacing:-3px;margin-bottom:24px;"><span style="background:${t.sel};border-radius:3px;padding:0 4px;">${esc(c.close.q)}</span> ${esc(c.close.qHighlight)}</div>
    <div style="font-size:22px;color:${t.bg === '#1a1814' ? '#888' : '#666'};line-height:1.6;margin-bottom:32px;">${esc(c.close.sub)}</div>
    <div style="background:${t.text};color:${t.bg};font-size:16px;font-weight:700;padding:14px 32px;border-radius:24px;width:fit-content;">${esc(c.close.cta)}</div>
  </div>`;
}

/* ═══════ HAND-DRAWN EDITORIAL ═══════ */
interface HeTheme {
  name: string; bg: string; text: string; accent: string; muted: string; line: string;
  swTop: string; swBot: string; swDot: string;
}
const HE_THEMES: HeTheme[] = [
  { name:'Linho',    bg:'#EDE8DF', text:'#111111', accent:'#E84830', muted:'#888888', line:'rgba(0,0,0,.04)', swTop:'#EDE8DF', swBot:'#e0d8cc', swDot:'#E84830' },
  { name:'Creme',    bg:'#F5F0E6', text:'#2a2010', accent:'#C4962A', muted:'#999080', line:'rgba(80,60,20,.04)', swTop:'#F5F0E6', swBot:'#e8dfc8', swDot:'#C4962A' },
  { name:'Azul',     bg:'#E8ECF4', text:'#0d1f4e', accent:'#3B82F6', muted:'#6a7a9a', line:'rgba(0,0,80,.04)', swTop:'#E8ECF4', swBot:'#d8dce8', swDot:'#3B82F6' },
  { name:'Escuro',   bg:'#1a1814', text:'#e8e4d8', accent:'#E84830', muted:'#666', line:'rgba(255,255,255,.04)', swTop:'#1a1814', swBot:'#2a2820', swDot:'#E84830' },
];

function heLines(lineColor: string) {
  return `background-image:repeating-linear-gradient(90deg,${lineColor} 0,${lineColor} 1px,transparent 1px,transparent 28px);`;
}

function renderHeCover(c: CarouselContent, t: HeTheme, W: number, H: number, coverImg?: string, coverPos: number = 50) {
  const words = esc(c.cover.title).split(' ');
  const lastTwo = words.slice(-2).join(' ');
  const rest = words.slice(0, -2).join(' ');
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${heLines(t.line)}font-family:'Inter',sans-serif;display:flex;flex-direction:column;padding:40px 48px 0;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-shrink:0;">
      <span style="font-size:14px;font-weight:700;letter-spacing:3px;color:${t.muted};text-transform:uppercase;">${esc(c.cover.eyebrow)}</span>
      <span style="font-size:12px;font-weight:700;letter-spacing:2px;color:${t.muted};">01</span>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-family:'Playfair Display',serif;font-size:64px;font-weight:900;color:${t.text};line-height:1.1;">${rest} <em style="font-style:italic;color:${t.accent};">${lastTwo}</em></div>
      <div style="font-family:'Playfair Display',serif;font-size:22px;font-style:italic;color:${t.muted};line-height:1.5;margin-top:20px;max-width:80%;">${esc(c.cover.sub)}</div>
      ${coverImg ? `<div style="height:260px;border-radius:12px;overflow:hidden;background-image:url('${coverImg}');background-size:cover;background-position:center ${coverPos}%;margin-top:28px;"></div>` : ''}
    </div>
    <div style="height:44px;border-top:1px solid ${t.line.replace('0.04', '0.12')};display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
      <span style="font-size:14px;font-weight:700;color:${t.text};letter-spacing:1px;">${esc(c.cover.cta)}</span>
      <span style="font-size:12px;font-weight:700;background:${t.text};color:${t.bg};padding:4px 12px;border-radius:12px;letter-spacing:1px;text-transform:uppercase;">→</span>
    </div>
  </div>`;
}
function renderHeSlide(s: CarouselContent['slides'][0], t: HeTheme, handle: string, W: number, H: number, imageSrc?: string, imagePos: number = 50) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${heLines(t.line)}font-family:'Inter',sans-serif;display:flex;flex-direction:column;padding:40px 48px 0;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-shrink:0;">
      <span style="font-size:14px;font-weight:700;letter-spacing:3px;color:${t.accent};text-transform:uppercase;">PASSO ${s.num}</span>
      <span style="font-size:12px;font-weight:700;letter-spacing:2px;color:${t.muted};">${s.num}</span>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-family:'Playfair Display',serif;font-size:52px;font-weight:900;color:${t.text};line-height:1.1;margin-bottom:16px;">${esc(s.title)}</div>
      <div style="font-family:'Playfair Display',serif;font-size:22px;font-style:italic;color:${t.muted};line-height:1.5;">${esc(s.desc)}</div>
      ${imageSrc ? `<div style="flex:1;border-radius:12px;overflow:hidden;background-image:url('${imageSrc}');background-size:cover;background-position:center ${imagePos}%;margin-top:20px;min-height:0;"></div>` : ''}
    </div>
    <div style="height:44px;border-top:1px solid rgba(0,0,0,.12);display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
      <span style="font-size:14px;font-weight:700;color:${t.text};letter-spacing:1px;">${esc(handle)}</span>
      <span style="font-size:12px;font-weight:700;background:${t.text};color:${t.bg};padding:4px 12px;border-radius:12px;letter-spacing:1px;text-transform:uppercase;">→</span>
    </div>
  </div>`;
}
function renderHeClose(c: CarouselContent, t: HeTheme, W: number, H: number) {
  return `<div style="width:${W}px;height:${H}px;background:${t.bg};${heLines(t.line)}font-family:'Inter',sans-serif;display:flex;flex-direction:column;padding:40px 48px 0;">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
      <div style="font-family:'Playfair Display',serif;font-size:60px;font-weight:900;color:${t.text};line-height:1.1;margin-bottom:20px;">${esc(c.close.q)} <em style="font-style:italic;color:${t.accent};">${esc(c.close.qHighlight)}</em></div>
      <div style="font-family:'Playfair Display',serif;font-size:22px;font-style:italic;color:${t.muted};line-height:1.5;margin-bottom:32px;">${esc(c.close.sub)}</div>
      <div style="background:${t.text};color:${t.bg};font-size:16px;font-weight:700;padding:14px 32px;border-radius:24px;width:fit-content;">${esc(c.close.cta)}</div>
    </div>
    <div style="height:44px;border-top:1px solid ${t.line.replace('0.04', '0.12')};flex-shrink:0;"></div>
  </div>`;
}

/* ═══════ IMAGE GRID LAYOUTS ═══════ */
function renderImageGrid(layout: string, mainSrc?: string, extraSrcs: string[] = [], pos: number = 50): string {
  const radius = '24px';
  if (layout === 'compare' && extraSrcs.length >= 1) {
    const src1 = mainSrc || extraSrcs[0];
    const src2 = extraSrcs[mainSrc ? 0 : 1] || src1;
    return `<div style="flex:1;display:flex;gap:16px;min-height:0;">
      <div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${src1}');background-size:cover;background-position:center ${pos}%;"></div>
      <div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${src2}');background-size:cover;background-position:center ${pos}%;"></div>
    </div>`;
  }
  if (layout === 'triple' && extraSrcs.length >= 2) {
    const src1 = mainSrc || extraSrcs[0];
    const src2 = extraSrcs[mainSrc ? 0 : 1] || src1;
    const src3 = extraSrcs[mainSrc ? 1 : 2] || src1;
    return `<div style="flex:1;display:flex;gap:16px;min-height:0;">
      <div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${src1}');background-size:cover;background-position:center ${pos}%;"></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:16px;">
        <div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${src2}');background-size:cover;background-position:center;"></div>
        <div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${src3}');background-size:cover;background-position:center;"></div>
      </div>
    </div>`;
  }
  // single (default)
  if (mainSrc) {
    return `<div style="flex:1;border-radius:${radius};overflow:hidden;background-image:url('${mainSrc}');background-size:cover;background-position:center ${pos}%;min-height:0;"></div>`;
  }
  return '';
}

/* ═══════ COMPONENT ═══════ */
export function CarouselScreen({ content, onContentChange, onStartOver, onBackToScript, onRegenerate }: Props) {
  const [current, setCurrent] = useState(0);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [scale, setScale] = useState(0.3);
  const [aspectId, setAspectId] = useState(() => localStorage.getItem('vs_aspect') || '4:5');
  const aspect = ASPECT_RATIOS.find(a => a.id === aspectId) || ASPECT_RATIOS[0];
  const W = aspect.w;
  const H = aspect.h;
  const [mode, setMode] = useState<'twitter' | 'threads' | 'linkedin' | 'warm' | 'boldtypo' | 'gridbiz' | 'attention' | 'darkmin' | 'split' | 'bleed' | 'shape' | 'clean' | 'annot' | 'editorial'>(() => (localStorage.getItem('vs_mode') as any) || 'twitter');
  const [twIdx, setTwIdx] = useState(() => Number(localStorage.getItem('vs_twIdx')) || 0);
  const [thIdx, setThIdx] = useState(() => Number(localStorage.getItem('vs_thIdx')) || 0);
  const [liIdx, setLiIdx] = useState(() => Number(localStorage.getItem('vs_liIdx')) || 0);
  const [wmIdx, setWmIdx] = useState(() => Number(localStorage.getItem('vs_wmIdx')) || 0);
  const [btIdx, setBtIdx] = useState(() => Number(localStorage.getItem('vs_btIdx')) || 0);
  const [gbIdx, setGbIdx] = useState(() => Number(localStorage.getItem('vs_gbIdx')) || 0);
  const [agIdx, setAgIdx] = useState(() => Number(localStorage.getItem('vs_agIdx')) || 0);
  const [dmIdx, setDmIdx] = useState(() => Number(localStorage.getItem('vs_dmIdx')) || 0);
  const [seIdx, setSeIdx] = useState(() => Number(localStorage.getItem('vs_seIdx')) || 0);
  const [fbIdx, setFbIdx] = useState(() => Number(localStorage.getItem('vs_fbIdx')) || 0);
  const [gsIdx, setGsIdx] = useState(() => Number(localStorage.getItem('vs_gsIdx')) || 0);
  const [ucIdx, setUcIdx] = useState(() => Number(localStorage.getItem('vs_ucIdx')) || 0);
  const [anIdx, setAnIdx] = useState(() => Number(localStorage.getItem('vs_anIdx')) || 0);
  const [heIdx, setHeIdx] = useState(() => Number(localStorage.getItem('vs_heIdx')) || 0);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(() => localStorage.getItem('vs_avatar'));
  const [name, setName] = useState(() => localStorage.getItem('vs_name') || 'Seu Nome');
  const [handle, setHandle] = useState(() => localStorage.getItem('vs_handle') || '@seuhandle');
  const [editingSlide, setEditingSlide] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverImagePos, setCoverImagePos] = useState(50);
  const [slideImages, setSlideImages] = useState<Record<string, string>>({});
  const [slideImagePos, setSlideImagePos] = useState<Record<string, number>>({}); // 0-100, vertical position
  const [slideExtraImages, setSlideExtraImages] = useState<Record<string, string[]>>({});
  const [slideGridLayout, setSlideGridLayout] = useState<Record<string, string>>({}); // 'single' | 'compare' | 'triple'
  const [exportStyles, setExportStyles] = useState<Set<string>>(new Set([mode]));
  const [showMultiExport, setShowMultiExport] = useState(false);
  const [exportScale, setExportScale] = useState<2 | 3 | 4>(2); // 2=HD(2160px), 3=2K+(3240px), 4=4K(4320px)
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const extraImgInputRef = useRef<HTMLInputElement>(null);
  const coverImgInputRef = useRef<HTMLInputElement>(null);

  const total = content.slides.length + 2; // cover + slides + close
  const twTheme = TW_THEMES[twIdx];
  const thTheme = TH_THEMES[thIdx];
  const liTheme = LI_THEMES[liIdx];

  const updateScale = useCallback(() => {
    if (containerRef.current) setScale(containerRef.current.offsetWidth / W);
  }, [W]);

  useEffect(() => {
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [updateScale]);

  // Persist profile & preferences to localStorage
  useEffect(() => { localStorage.setItem('vs_name', name); }, [name]);
  useEffect(() => { localStorage.setItem('vs_handle', handle); }, [handle]);
  useEffect(() => { localStorage.setItem('vs_mode', mode); }, [mode]);
  useEffect(() => { localStorage.setItem('vs_aspect', aspectId); }, [aspectId]);
  useEffect(() => { localStorage.setItem('vs_twIdx', String(twIdx)); }, [twIdx]);
  useEffect(() => { localStorage.setItem('vs_thIdx', String(thIdx)); }, [thIdx]);
  useEffect(() => { localStorage.setItem('vs_liIdx', String(liIdx)); }, [liIdx]);
  useEffect(() => { localStorage.setItem('vs_wmIdx', String(wmIdx)); }, [wmIdx]);
  useEffect(() => { localStorage.setItem('vs_btIdx', String(btIdx)); }, [btIdx]);
  useEffect(() => { localStorage.setItem('vs_gbIdx', String(gbIdx)); }, [gbIdx]);
  useEffect(() => { localStorage.setItem('vs_agIdx', String(agIdx)); }, [agIdx]);
  useEffect(() => { localStorage.setItem('vs_dmIdx', String(dmIdx)); }, [dmIdx]);
  useEffect(() => { localStorage.setItem('vs_seIdx', String(seIdx)); }, [seIdx]);
  useEffect(() => { localStorage.setItem('vs_fbIdx', String(fbIdx)); }, [fbIdx]);
  useEffect(() => { localStorage.setItem('vs_gsIdx', String(gsIdx)); }, [gsIdx]);
  useEffect(() => { localStorage.setItem('vs_ucIdx', String(ucIdx)); }, [ucIdx]);
  useEffect(() => { localStorage.setItem('vs_anIdx', String(anIdx)); }, [anIdx]);
  useEffect(() => { localStorage.setItem('vs_heIdx', String(heIdx)); }, [heIdx]);
  useEffect(() => {
    try {
      if (avatarSrc) localStorage.setItem('vs_avatar', avatarSrc);
      else localStorage.removeItem('vs_avatar');
    } catch (e) {
      console.warn('Avatar too large for localStorage');
    }
  }, [avatarSrc]);

  const handleAvatarUpload = (e: { target: HTMLInputElement }) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 400;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
        } else {
          if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
        }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setAvatarSrc(dataUrl);
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSlideImageUpload = (e: { target: HTMLInputElement }) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const slideNum = content.slides[current - 1]?.num;
      if (slideNum) {
        setSlideImages(prev => ({ ...prev, [slideNum]: ev.target?.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCoverImageUpload = (e: { target: HTMLInputElement }) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCoverImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleExtraImageUpload = (e: { target: HTMLInputElement }) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const slideNum = content.slides[current - 1]?.num;
      if (slideNum) {
        setSlideExtraImages(prev => ({
          ...prev,
          [slideNum]: [...(prev[slideNum] || []), ev.target?.result as string]
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Render any slide by index
  const renderSlideForMode = (idx: number, m: string): string => {
    if (m === 'twitter') {
      const t = twTheme;
      if (idx === 0) return renderTwCover(content, total, name, handle, avatarSrc, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderTwClose(content, idx, total, name, handle, avatarSrc, t, W, H);
      const s = content.slides[idx - 1];
      return renderTwSlide(s, idx, content.slides.length, total, name, handle, avatarSrc, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'threads') {
      const t = thTheme;
      if (idx === 0) return renderThCover(content, name, handle, avatarSrc, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderThClose(content, name, handle, avatarSrc, t, W, H);
      const s = content.slides[idx - 1];
      const isLastSlide = idx === total - 2;
      return renderThSlide(s, name, handle, avatarSrc, t, !isLastSlide, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'linkedin') {
      const t = liTheme;
      if (idx === 0) return renderLiCover(content, total, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderLiClose(content, idx, total, t, W, H);
      const s = content.slides[idx - 1];
      const layout = slideGridLayout[s.num] || 'single';
      const extras = slideExtraImages[s.num] || [];
      return renderLiSlide(s, idx, content.slides.length, total, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, layout, extras);
    } else if (m === 'warm') {
      const t = WM_THEMES[wmIdx];
      const s = content.slides[idx - 1];
      if (idx === 0) return renderWmCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderWmClose(content, t, W, H);
      return renderWmSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'boldtypo') {
      const t = BT_THEMES[btIdx];
      const s = content.slides[idx - 1];
      if (idx === 0) return renderBtCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderBtClose(content, t, W, H);
      return renderBtSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'gridbiz') {
      const t = GB_THEMES[gbIdx];
      const s = content.slides[idx - 1];
      if (idx === 0) return renderGbCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderGbClose(content, t, W, H);
      return renderGbSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'attention') {
      const t = AG_THEMES[agIdx];
      const s = content.slides[idx - 1];
      if (idx === 0) return renderAgCover(content, name, handle, avatarSrc, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderAgClose(content, name, handle, avatarSrc, t, W, H);
      return renderAgSlide(s, name, handle, avatarSrc, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'darkmin') {
      const t = DM_THEMES[dmIdx];
      const s = content.slides[idx - 1];
      if (idx === 0) return renderDmCover(content, name, handle, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderDmClose(content, name, handle, t, W, H);
      return renderDmSlide(s, name, handle, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50, slideGridLayout[s.num] || 'single', slideExtraImages[s.num] || []);
    } else if (m === 'split') {
      const t = SE_THEMES[seIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderSeCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderSeClose(content, t, W, H);
      return renderSeSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    } else if (m === 'bleed') {
      const t = FB_THEMES[fbIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderFbCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderFbClose(content, t, W, H);
      return renderFbSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    } else if (m === 'shape') {
      const t = GS_THEMES[gsIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderGsCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderGsClose(content, t, W, H);
      return renderGsSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    } else if (m === 'clean') {
      const t = UC_THEMES[ucIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderUcCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderUcClose(content, t, W, H);
      return renderUcSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    } else if (m === 'annot') {
      const t = AN_THEMES[anIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderAnCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderAnClose(content, t, W, H);
      return renderAnSlide(s, t, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    } else {
      const t = HE_THEMES[heIdx]; const s = content.slides[idx - 1];
      if (idx === 0) return renderHeCover(content, t, W, H, coverImage ?? undefined, coverImagePos);
      if (idx === total - 1) return renderHeClose(content, t, W, H);
      return renderHeSlide(s, t, handle, W, H, slideImages[s.num], slideImagePos[s.num] ?? 50);
    }
    return '';
  };

  const renderSlide = (idx: number) => renderSlideForMode(idx, mode);

  const getBgColor = (m?: string) => {
    const bgMap: Record<string, string> = {
      twitter: twTheme.bg, threads: thTheme.thBg, linkedin: liTheme.bg,
      warm: WM_THEMES[wmIdx].bg, boldtypo: BT_THEMES[btIdx].bg,
      gridbiz: GB_THEMES[gbIdx].bg, attention: AG_THEMES[agIdx].bg, darkmin: DM_THEMES[dmIdx].bg,
      split: SE_THEMES[seIdx].bg, bleed: FB_THEMES[fbIdx].bg2, shape: GS_THEMES[gsIdx].bg,
      clean: UC_THEMES[ucIdx].bg, annot: AN_THEMES[anIdx].bg, editorial: HE_THEMES[heIdx].bg,
    };
    return bgMap[m || mode] || '#fff';
  };

  const handleCopyAll = () => {
    const parts = [
      `[CAPA] ${content.cover.title}\n${content.cover.sub}`,
      ...content.slides.map(s => `[${s.num}] ${s.title}\n${s.desc}\n${s.pill}`),
      `[FINAL] ${content.close.q} ${content.close.qHighlight}\n${content.close.sub}\n${content.close.cta}`,
    ];
    navigator.clipboard.writeText(parts.join('\n\n---\n\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportAll = async (stylesToExport?: string[]) => {
    setExporting(true);
    try {
      const zip = new JSZip();
      const styles = stylesToExport || [mode];

      for (const styleId of styles) {
        const folder = styles.length > 1 ? zip.folder(styleId)! : zip;
        for (let i = 0; i < total; i++) {
          const container = document.createElement('div');
          container.style.position = 'fixed';
          container.style.left = '-9999px';
          container.style.top = '0';
          container.innerHTML = renderSlideForMode(i, styleId);
          document.body.appendChild(container);
          const canvas = await html2canvas(container.firstElementChild as HTMLElement, {
            width: W, height: H, scale: exportScale, useCORS: true, allowTaint: true, backgroundColor: getBgColor(styleId),
          });
          document.body.removeChild(container);
          const dataUrl = canvas.toDataURL('image/png');
          const base64 = dataUrl.split(',')[1];
          folder.file(`slide-${String(i + 1).padStart(2, '0')}.png`, base64, { base64: true });
        }
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = styles.length > 1 ? 'carrossel-multi-estilos.zip' : 'carrossel-vibestream.zip';
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) {
      console.error('Export failed:', e);
    } finally {
      setExporting(false);
    }
  };

  // Editor
  const openEditor = (slideId: string) => {
    if (slideId === 'cover') setEditData({ ...content.cover });
    else if (slideId === 'close') setEditData({ ...content.close });
    else {
      const s = content.slides.find(x => x.num === slideId);
      if (s) setEditData({ ...s });
    }
    setEditingSlide(slideId);
  };

  const applyEdit = () => {
    if (!editingSlide || !onContentChange) return;
    const updated = { ...content };
    if (editingSlide === 'cover') updated.cover = { ...editData };
    else if (editingSlide === 'close') updated.close = { ...editData };
    else {
      updated.slides = content.slides.map(s => s.num === editingSlide ? { ...editData } : s);
    }
    onContentChange(updated);
    setEditingSlide(null);
  };

  const themeMap: Record<string, { themes: any[]; idx: number; setIdx: (n: number) => void }> = {
    twitter:   { themes: TW_THEMES, idx: twIdx, setIdx: setTwIdx },
    threads:   { themes: TH_THEMES, idx: thIdx, setIdx: setThIdx },
    linkedin:  { themes: LI_THEMES, idx: liIdx, setIdx: setLiIdx },
    warm:      { themes: WM_THEMES, idx: wmIdx, setIdx: setWmIdx },
    boldtypo:  { themes: BT_THEMES, idx: btIdx, setIdx: setBtIdx },
    gridbiz:   { themes: GB_THEMES, idx: gbIdx, setIdx: setGbIdx },
    attention: { themes: AG_THEMES, idx: agIdx, setIdx: setAgIdx },
    darkmin:   { themes: DM_THEMES, idx: dmIdx, setIdx: setDmIdx },
    split:     { themes: SE_THEMES, idx: seIdx, setIdx: setSeIdx },
    bleed:     { themes: FB_THEMES, idx: fbIdx, setIdx: setFbIdx },
    shape:     { themes: GS_THEMES, idx: gsIdx, setIdx: setGsIdx },
    clean:     { themes: UC_THEMES, idx: ucIdx, setIdx: setUcIdx },
    annot:     { themes: AN_THEMES, idx: anIdx, setIdx: setAnIdx },
    editorial: { themes: HE_THEMES, idx: heIdx, setIdx: setHeIdx },
  };
  const { themes, idx: activeThemeIdx, setIdx: setActiveTheme } = themeMap[mode] || themeMap.twitter;

  const getSlideLabel = () => {
    if (current === 0) return 'Capa';
    if (current === total - 1) return 'Final';
    return `Slide ${content.slides[current - 1]?.num}`;
  };

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="container mx-auto px-5 pt-12 pb-32 max-w-lg"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <button onClick={onBackToScript} className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-900 text-sm font-bold transition-all bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-full">
          <ChevronLeft size={16} /> Voltar
        </button>
        <span className="inline-flex py-1 px-3 bg-black rounded-full text-white font-black tracking-widest text-[9px] uppercase shadow-sm">Carrossel</span>
      </div>

      {/* Profile Panel */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 mb-4 shadow-sm">
        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-3 block">Perfil</span>
        <div className="flex items-center gap-3">
          <button onClick={() => fileInputRef.current?.click()} className="w-14 h-14 rounded-full bg-neutral-100 border-2 border-dashed border-neutral-300 hover:border-pink-400 flex flex-col items-center justify-center cursor-pointer flex-shrink-0 overflow-hidden transition-colors">
            {avatarSrc ? <img src={avatarSrc} alt="" className="w-full h-full object-cover rounded-full" /> : <><Camera size={16} className="text-neutral-400" /><span className="text-[8px] text-neutral-400 font-medium mt-0.5">Foto</span></>}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          <div className="flex gap-2 flex-1">
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[9px] font-bold text-neutral-400">Nome</span>
              <input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={30} className="bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-xs font-medium text-neutral-900 outline-none focus:border-pink-300 w-full" />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[9px] font-bold text-neutral-400">Handle</span>
              <input type="text" value={handle} onChange={e => setHandle(e.target.value)} maxLength={20} className="bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-xs font-medium text-neutral-900 outline-none focus:border-pink-300 w-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Style Selector */}
      <div className="mb-4">
        <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Estilo</span>
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
          {([
            { id: 'twitter', label: '𝕏 Twitter' },
            { id: 'threads', label: '@ Threads' },
            { id: 'linkedin', label: 'Minimal' },
            { id: 'warm', label: '✦ Warm' },
            { id: 'boldtypo', label: 'Bold Typo' },
            { id: 'gridbiz', label: 'Business' },
            { id: 'attention', label: 'Grabber' },
            { id: 'darkmin', label: '✳ Dark' },
            { id: 'split', label: 'Split' },
            { id: 'bleed', label: 'Overlay' },
            { id: 'shape', label: 'Shape' },
            { id: 'clean', label: 'Clean' },
            { id: 'annot', label: 'Annot' },
            { id: 'editorial', label: 'Editorial' },
          ] as const).map(s => (
            <button
              key={s.id}
              onClick={() => setMode(s.id)}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border-2 whitespace-nowrap ${
                mode === s.id
                  ? 'border-neutral-900 bg-white text-neutral-900 shadow-sm'
                  : 'border-transparent bg-neutral-100 text-neutral-400 hover:text-neutral-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="mb-4">
        <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Formato</span>
        <div className="flex gap-2">
          {ASPECT_RATIOS.map(ar => {
            const isActive = aspectId === ar.id;
            return (
              <button
                key={ar.id}
                onClick={() => setAspectId(ar.id)}
                className={`flex-1 py-2.5 px-2 rounded-xl text-center transition-all border-2 ${
                  isActive ? 'border-neutral-900 bg-neutral-50 shadow-sm' : 'border-transparent bg-white hover:border-neutral-200'
                }`}
              >
                <span className="text-base block mb-0.5">{ar.icon}</span>
                <span className={`text-xs font-black block ${isActive ? 'text-neutral-900' : 'text-neutral-600'}`}>{ar.label}</span>
                <span className="text-[9px] text-neutral-400 font-medium">{ar.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme Picker */}
      <div className="mb-4">
        <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Paleta</span>
        <div className="flex gap-2 flex-wrap">
          {themes.map((t, i) => {
            const isActive = i === activeThemeIdx;
            const top = 'swTop' in t ? t.swTop : '';
            const bot = 'swBot' in t ? t.swBot : '';
            const dot = 'swDot' in t ? t.swDot : '';
            return (
              <button key={i} onClick={() => setActiveTheme(i)} className="flex flex-col items-center gap-1">
                <div className={`w-10 h-10 rounded-lg overflow-hidden relative border-2 transition-all ${isActive ? 'border-neutral-900 scale-110' : 'border-transparent hover:scale-105'}`}>
                  <div className="absolute top-0 left-0 right-0 h-1/2" style={{ background: top }} />
                  <div className="absolute bottom-0 left-0 right-0 h-1/2" style={{ background: bot }} />
                  <div className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full" style={{ background: dot, border: '1px solid rgba(255,255,255,0.3)' }} />
                </div>
                <span className="text-[9px] text-neutral-400 font-medium">{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nav */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 text-neutral-900 text-xs font-medium disabled:opacity-20">
          ← Anterior
        </button>
        <div className="text-center">
          <span className="text-neutral-900 text-xs font-bold block">{getSlideLabel()}</span>
          <span className="text-neutral-400 text-[10px]">{current + 1} / {total}</span>
        </div>
        <button onClick={() => setCurrent(c => Math.min(total - 1, c + 1))} disabled={current === total - 1} className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 text-neutral-900 text-xs font-medium disabled:opacity-20">
          Proximo →
        </button>
      </div>

      {/* Slide Preview */}
      <div className="relative mb-4" ref={containerRef}>
        <div className="w-full rounded-2xl overflow-hidden border border-neutral-200 shadow-xl" style={{ height: `${H * scale}px`, background: getBgColor() }}>
          <div style={{ width: `${W}px`, height: `${H}px`, transform: `scale(${scale})`, transformOrigin: 'top left' }} dangerouslySetInnerHTML={{ __html: renderSlide(current) }} />
        </div>
      </div>

      {/* Edit + Image buttons */}
      <div className="space-y-2 mb-4">
        {onContentChange && (
          <button
            onClick={() => {
              if (current === 0) openEditor('cover');
              else if (current === total - 1) openEditor('close');
              else openEditor(content.slides[current - 1].num);
            }}
            className="w-full py-3 rounded-xl bg-white border border-neutral-200 text-neutral-900 font-bold text-sm flex items-center justify-center gap-2 hover:bg-neutral-50 shadow-sm"
          >
            <Pencil size={14} /> Editar {getSlideLabel()}
          </button>
        )}
        {/* Cover image */}
        {current === 0 && (
          <>
            <button
              onClick={() => coverImgInputRef.current?.click()}
              className="w-full py-3 rounded-xl bg-white border border-neutral-200 text-neutral-900 font-bold text-sm flex items-center justify-center gap-2 hover:bg-neutral-50 shadow-sm"
            >
              <Camera size={14} />
              {coverImage ? 'Trocar Imagem da Capa' : 'Adicionar Imagem na Capa'}
            </button>
            {coverImage && (
              <button
                onClick={() => { setCoverImage(null); setCoverImagePos(50); }}
                className="w-full py-3 rounded-xl bg-white border border-red-200 text-red-500 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-50 shadow-sm"
              >
                <X size={14} /> Remover Imagem da Capa
              </button>
            )}
          </>
        )}
        {/* Slide images */}
        {current > 0 && current < total - 1 && (
          <>
            <button
              onClick={() => imgInputRef.current?.click()}
              className="w-full py-3 rounded-xl bg-white border border-neutral-200 text-neutral-900 font-bold text-sm flex items-center justify-center gap-2 hover:bg-neutral-50 shadow-sm"
            >
              <Camera size={14} />
              {slideImages[content.slides[current - 1]?.num] ? 'Trocar Imagem Principal' : 'Adicionar Imagem'}
            </button>

            {/* Grid layout selector — only when main image exists */}
            {slideImages[content.slides[current - 1]?.num] && (
              <div className="bg-white border border-neutral-200 rounded-xl p-3 shadow-sm">
                <span className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Layout de Imagens</span>
                <div className="flex gap-2">
                  {([
                    { id: 'single', label: '1 Imagem', icon: <Camera size={14} /> },
                    { id: 'compare', label: '2 Comparar', icon: <Grid2x2 size={14} /> },
                    { id: 'triple', label: '1 + 2 Grid', icon: <Grid3x3 size={14} /> },
                  ] as const).map(opt => {
                    const slideNum = content.slides[current - 1]?.num;
                    const currentLayout = slideGridLayout[slideNum] || 'single';
                    const isActive = currentLayout === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          if (slideNum) setSlideGridLayout(prev => ({ ...prev, [slideNum]: opt.id }));
                        }}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all border ${
                          isActive ? 'border-neutral-900 bg-neutral-50 text-neutral-900' : 'border-transparent bg-neutral-100 text-neutral-400 hover:text-neutral-600'
                        }`}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    );
                  })}
                </div>
                {/* Extra image buttons for compare/triple */}
                {(() => {
                  const slideNum = content.slides[current - 1]?.num;
                  const layout = slideGridLayout[slideNum] || 'single';
                  const extras = slideExtraImages[slideNum] || [];
                  const neededExtras = layout === 'compare' ? 1 : layout === 'triple' ? 2 : 0;
                  if (neededExtras === 0) return null;
                  return (
                    <div className="mt-2 space-y-1.5">
                      {extras.length < neededExtras && (
                        <button
                          onClick={() => extraImgInputRef.current?.click()}
                          className="w-full py-2 rounded-lg bg-neutral-100 text-neutral-500 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:bg-neutral-200 transition-all"
                        >
                          <Camera size={12} /> Adicionar Imagem {extras.length + 2} de {neededExtras + 1}
                        </button>
                      )}
                      {extras.length > 0 && (
                        <button
                          onClick={() => {
                            if (slideNum) setSlideExtraImages(prev => ({ ...prev, [slideNum]: [] }));
                          }}
                          className="w-full py-2 rounded-lg bg-red-50 border border-red-200 text-red-500 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:bg-red-100 transition-all"
                        >
                          <X size={12} /> Limpar Imagens Extras ({extras.length})
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {slideImages[content.slides[current - 1]?.num] && (
              <button
                onClick={() => {
                  const num = content.slides[current - 1].num;
                  setSlideImages(prev => { const n = { ...prev }; delete n[num]; return n; });
                  setSlideImagePos(prev => { const n = { ...prev }; delete n[num]; return n; });
                  setSlideExtraImages(prev => { const n = { ...prev }; delete n[num]; return n; });
                  setSlideGridLayout(prev => { const n = { ...prev }; delete n[num]; return n; });
                }}
                className="w-full py-3 rounded-xl bg-white border border-red-200 text-red-500 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-50 shadow-sm"
              >
                <X size={14} /> Remover Todas as Imagens
              </button>
            )}
          </>
        )}
      </div>

      {/* Cover image position slider */}
      {current === 0 && coverImage && (
        <div className="flex items-center gap-3 mb-4 bg-white border border-neutral-200 rounded-xl px-4 py-3 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 whitespace-nowrap">Ajustar</span>
          <input type="range" min={0} max={100} value={coverImagePos} onChange={(e) => setCoverImagePos(Number(e.target.value))} className="flex-1 accent-neutral-900 h-1.5 cursor-pointer" />
          <div className="flex gap-1 text-[9px] text-neutral-400 font-bold">
            <span>Topo</span><span>·</span><span>Base</span>
          </div>
        </div>
      )}

      {/* Slide image position slider */}
      {current > 0 && current < total - 1 && slideImages[content.slides[current - 1]?.num] && (
        <div className="flex items-center gap-3 mb-4 bg-white border border-neutral-200 rounded-xl px-4 py-3 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 whitespace-nowrap">Ajustar</span>
          <input
            type="range"
            min={0}
            max={100}
            value={slideImagePos[content.slides[current - 1]?.num] ?? 50}
            onChange={(e) => {
              const num = content.slides[current - 1]?.num;
              if (num) setSlideImagePos(prev => ({ ...prev, [num]: Number(e.target.value) }));
            }}
            className="flex-1 accent-neutral-900 h-1.5 cursor-pointer"
          />
          <div className="flex gap-1 text-[9px] text-neutral-400 font-bold">
            <span>Topo</span>
            <span>·</span>
            <span>Base</span>
          </div>
        </div>
      )}
      <input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={handleSlideImageUpload} />
      <input ref={extraImgInputRef} type="file" accept="image/*" className="hidden" onChange={handleExtraImageUpload} />
      <input ref={coverImgInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverImageUpload} />

      {/* Download & Actions */}
      <div className="space-y-3">
        {/* Quality selector */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-3 shadow-sm">
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Qualidade de Export</p>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { scale: 2 as const, label: '1080p', sub: 'HD · Rápido' },
              { scale: 3 as const, label: '2K',    sub: '3240px · Recomendado' },
              { scale: 4 as const, label: '4K',    sub: '4320px · Lento' },
            ] as const).map(({ scale, label, sub }) => (
              <button
                key={scale}
                onClick={() => setExportScale(scale)}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl border-2 font-bold text-xs transition-all ${exportScale === scale ? 'border-black bg-black text-white' : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-400'}`}
              >
                <span className="text-[15px] font-extrabold leading-none mb-0.5">{label}</span>
                <span className={`text-[9px] font-medium ${exportScale === scale ? 'opacity-70' : 'text-neutral-400'}`}>{sub}</span>
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => handleExportAll()} disabled={exporting} className="w-full bg-black text-white rounded-[1.25rem] py-4 px-8 font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] active:scale-[0.98] transition-transform disabled:opacity-60">
          {exporting ? <><Loader2 size={18} className="animate-spin" /> Exportando...</> : <><Download size={18} /> Baixar {total} Slides · {exportScale === 2 ? '1080p' : exportScale === 3 ? '2K' : '4K'}</>}
        </button>

        {/* Multi-style export */}
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          <button
            onClick={() => setShowMultiExport(!showMultiExport)}
            className="w-full py-3 px-4 text-sm font-bold text-neutral-700 flex items-center justify-center gap-2 hover:bg-neutral-50 transition-all"
          >
            <Download size={14} /> Baixar em Múltiplos Estilos
            <span className="text-[10px] font-black bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded-full">NOVO</span>
          </button>

          {showMultiExport && (
            <div className="px-4 pb-4 border-t border-neutral-100 pt-3">
              <p className="text-[10px] text-neutral-400 font-medium mb-3">Selecione os estilos e baixe tudo em um ZIP organizado por pastas.</p>
              <div className="grid grid-cols-3 gap-1.5 mb-3">
                {([
                  { id: 'twitter', label: '𝕏 Twitter' }, { id: 'threads', label: '@ Threads' }, { id: 'linkedin', label: 'Minimal' },
                  { id: 'warm', label: '✦ Warm' }, { id: 'boldtypo', label: 'Bold Typo' }, { id: 'gridbiz', label: 'Business' },
                  { id: 'attention', label: 'Grabber' }, { id: 'darkmin', label: '✳ Dark' }, { id: 'split', label: 'Split' },
                  { id: 'bleed', label: 'Overlay' }, { id: 'shape', label: 'Shape' }, { id: 'clean', label: 'Clean' },
                  { id: 'annot', label: 'Annot' }, { id: 'editorial', label: 'Editorial' },
                ] as const).map(s => {
                  const selected = exportStyles.has(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => setExportStyles(prev => {
                        const next = new Set(prev);
                        if (next.has(s.id)) next.delete(s.id);
                        else next.add(s.id);
                        return next;
                      })}
                      className={`py-2 px-2 rounded-lg text-[10px] font-bold transition-all border ${
                        selected
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-400 hover:border-neutral-300'
                      }`}
                    >
                      {selected ? '✓ ' : ''}{s.label}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => handleExportAll(Array.from(exportStyles))}
                disabled={exporting || exportStyles.size === 0}
                className="w-full py-3 bg-neutral-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-all"
              >
                {exporting
                  ? <><Loader2 size={16} className="animate-spin" /> Gerando {exportStyles.size} estilos...</>
                  : <><Download size={16} /> Baixar {exportStyles.size} {exportStyles.size === 1 ? 'Estilo' : 'Estilos'} ({exportStyles.size * total} slides)</>
                }
              </button>
            </div>
          )}
        </div>
        <button onClick={handleCopyAll} className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] border ${copied ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-neutral-200 text-neutral-900 hover:bg-neutral-50 shadow-sm'}`}>
          {copied ? <><Check size={16} /> Copiado!</> : <><Copy size={16} /> Copiar Todos os Textos</>}
        </button>

        {/* Regenerate with slide count */}
        {onRegenerate && (
          <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm space-y-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">Regenerar com outra quantidade</span>
            <div className="flex gap-2">
              {[3, 5, 7, 10].map(n => (
                <button
                  key={n}
                  onClick={() => onRegenerate(n)}
                  className="flex-1 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.97]"
                >
                  <RefreshCw size={12} /> {n}
                </button>
              ))}
            </div>
          </div>
        )}

        <button onClick={onStartOver} className="w-full py-3 text-neutral-400 hover:text-neutral-900 font-bold text-sm active:scale-[0.99] transition-all text-center">
          Criar Novo Conteúdo
        </button>
      </div>

      {/* Edit Modal */}
      {editingSlide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4" onClick={(e) => { if (e.target === e.currentTarget) setEditingSlide(null); }}>
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-black text-neutral-900">Editar {editingSlide === 'cover' ? 'Capa' : editingSlide === 'close' ? 'Final' : `Slide ${editingSlide}`}</h3>
              <button onClick={() => setEditingSlide(null)} className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center hover:bg-neutral-200"><X size={16} /></button>
            </div>
            <div className="space-y-4">
              {editingSlide === 'cover' && (
                <>
                  <Field label="Eyebrow" value={editData.eyebrow} onChange={v => setEditData({ ...editData, eyebrow: v })} />
                  <Field label="Titulo" value={editData.title} onChange={v => setEditData({ ...editData, title: v })} />
                  <Field label="Subtitulo" value={editData.sub} onChange={v => setEditData({ ...editData, sub: v })} multiline />
                  <Field label="CTA" value={editData.cta} onChange={v => setEditData({ ...editData, cta: v })} />
                </>
              )}
              {editingSlide === 'close' && (
                <>
                  <Field label="Pergunta" value={editData.q} onChange={v => setEditData({ ...editData, q: v })} />
                  <Field label="Destaque" value={editData.qHighlight} onChange={v => setEditData({ ...editData, qHighlight: v })} />
                  <Field label="Subtitulo" value={editData.sub} onChange={v => setEditData({ ...editData, sub: v })} multiline />
                  <Field label="CTA" value={editData.cta} onChange={v => setEditData({ ...editData, cta: v })} />
                </>
              )}
              {editingSlide !== 'cover' && editingSlide !== 'close' && (
                <>
                  <Field label="Titulo" value={editData.title} onChange={v => setEditData({ ...editData, title: v })} />
                  <Field label="Descricao" value={editData.desc} onChange={v => setEditData({ ...editData, desc: v })} multiline />
                  <Field label="Destaque" value={editData.pill} onChange={v => setEditData({ ...editData, pill: v })} />
                </>
              )}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setEditingSlide(null)} className="flex-1 py-3 rounded-xl border border-neutral-200 text-neutral-500 font-bold text-sm">Cancelar</button>
              <button onClick={applyEdit} className="flex-1 py-3 rounded-xl bg-black text-white font-bold text-sm">Aplicar</button>
            </div>
          </div>
        </div>
      )}
    </motion.main>
  );
}

function Field({ label, value, onChange, multiline }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return (
    <div>
      <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1 block">{label}</span>
      {multiline ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm text-neutral-900 outline-none focus:border-pink-300 resize-none" />
      ) : (
        <input type="text" value={value} onChange={e => onChange(e.target.value)} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm text-neutral-900 outline-none focus:border-pink-300" />
      )}
    </div>
  );
}
