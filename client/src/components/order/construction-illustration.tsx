import type { ReactNode } from 'react';

type ConstructionIllustrationProps = { kind: string };

const stroke = '#315f5c';
const wood = '#bd8655';
const woodDark = '#8b5d3d';
const brass = '#c79c58';

export function ConstructionIllustration({ kind }: ConstructionIllustrationProps) {
  const drawings: Record<string, ReactNode> = {
    mortise_tenon: <><rect x="14" y="27" width="72" height="10" rx="2" fill={wood} /><rect x="43" y="37" width="14" height="18" fill={woodDark} /><rect x="36" y="52" width="28" height="9" rx="2" fill={wood} /><path d="M39 52h22" stroke={stroke} strokeWidth="2" /></>,
    dovetail: <><path d="M20 22h60v34H20z" fill={wood} /><path d="M30 22v34M70 22v34" stroke={woodDark} strokeWidth="3" /><path d="M39 22l4 7-4 7 4 7-4 7M61 22l-4 7 4 7-4 7 4 7" fill="none" stroke={brass} strokeWidth="3" /></>,
    live_edge: <><path d="M15 27c8-7 12 3 20-3s13 5 21-1 14 5 29-2v18c-12 7-17-2-27 4s-15-4-24 2-13-3-19 1z" fill={wood} /><path d="M18 27c8-7 12 3 20-3s13 5 21-1 14 5 26-2" fill="none" stroke={woodDark} strokeWidth="2" /></>,
    adjustable_shelf: <><rect x="16" y="17" width="12" height="48" rx="2" fill={woodDark} /><rect x="72" y="17" width="12" height="48" rx="2" fill={woodDark} /><path d="M28 26h44M28 42h44M28 58h44" stroke={wood} strokeWidth="7" /><circle cx="23" cy="31" r="2" fill={brass} /><circle cx="23" cy="47" r="2" fill={brass} /><circle cx="77" cy="31" r="2" fill={brass} /><circle cx="77" cy="47" r="2" fill={brass} /></>,
    soft_close: <><rect x="18" y="20" width="56" height="38" rx="3" fill={wood} /><path d="M28 29h36v20H28z" fill="#f0dfc5" /><path d="M64 29c10 4 10 16 0 20" fill="none" stroke={stroke} strokeWidth="3" /><circle cx="64" cy="39" r="5" fill={brass} /><path d="M66 35l4 4-4 4" fill="none" stroke="#fff8e8" strokeWidth="2" /></>,
    breadboard_ends: <><rect x="25" y="23" width="50" height="30" rx="2" fill={wood} /><rect x="16" y="20" width="12" height="36" rx="3" fill={woodDark} /><rect x="72" y="20" width="12" height="36" rx="3" fill={woodDark} /><path d="M22 25v26M78 25v26" stroke={brass} strokeWidth="2" strokeDasharray="3 3" /></>,
    inlay: <><rect x="16" y="21" width="68" height="34" rx="3" fill={wood} /><path d="M24 38c9-13 17 13 26 0s17 13 26 0" fill="none" stroke="#f2d798" strokeWidth="4" /><path d="M24 38c9-13 17 13 26 0s17 13 26 0" fill="none" stroke={stroke} strokeWidth="1.5" /></>,
    metal_accents: <><path d="M20 21h60l-7 8H27z" fill={wood} /><path d="M29 29l-8 31M71 29l8 31" stroke="#4f6060" strokeWidth="6" strokeLinecap="round" /><path d="M20 60h18M62 60h18" stroke="#4f6060" strokeWidth="4" /></>,
    tapered_wood: <><rect x="18" y="17" width="64" height="11" rx="2" fill={wood} /><path d="M29 28l7 35M71 28l-7 35" stroke={woodDark} strokeWidth="8" strokeLinecap="round" /><path d="M27 63h17M56 63h17" stroke={woodDark} strokeWidth="3" /></>,
    turned_wood: <><rect x="16" y="17" width="68" height="10" rx="2" fill={wood} /><path d="M31 27c-5 8 7 7 0 14s9 7 2 22M69 27c5 8-7 7 0 14s-9 7-2 22" fill="none" stroke={woodDark} strokeWidth="8" strokeLinecap="round" /><path d="M27 63h18M55 63h18" stroke={woodDark} strokeWidth="3" /></>,
    hairpin: <><rect x="18" y="18" width="64" height="10" rx="2" fill={wood} /><path d="M30 28l-10 34M38 28l-10 34M74 28l10 34M66 28l10 34" stroke="#4f6060" strokeWidth="4" strokeLinecap="round" /><path d="M17 62h18M65 62h18" stroke="#4f6060" strokeWidth="3" /></>,
    trestle: <><rect x="15" y="17" width="70" height="10" rx="2" fill={wood} /><path d="M28 27l-8 34M72 27l8 34" stroke={woodDark} strokeWidth="7" /><path d="M20 51h24M60 51h20" stroke={woodDark} strokeWidth="6" /><path d="M18 62h25M57 62h25" stroke={woodDark} strokeWidth="3" /></>,
    pedestal: <><rect x="17" y="17" width="66" height="10" rx="2" fill={wood} /><path d="M48 27v10c-14 6-14 14 0 19-13 2-16 7-16 8M52 27v10c14 6 14 14 0 19 13 2 16 7 16 8" fill="none" stroke={woodDark} strokeWidth="7" strokeLinecap="round" /><path d="M25 64h50" stroke={woodDark} strokeWidth="4" /></>,
  };
  return <svg viewBox="0 0 100 80" aria-hidden="true" className="h-full w-full">{drawings[kind] || drawings.tapered_wood}</svg>;
}