import type { ReactNode } from 'react';

/**
 * One hand-drawn illustration per card (About us, Community, Media centre, mailing lists), in the same visual language as the
 * service illustrations: line + soft fills, `currentColor` for the tone, `--service-art-paper` for light surfaces. 600×260 canvas.
 */
export type ArtName =
  | 'corporate' | 'secretariat' | 'careers' | 'contact'
  | 'members' | 'partners' | 'lists'
  | 'news' | 'events' | 'videos' | 'photos' | 'resources' | 'newsletters'
  | 'mlCommunity' | 'mlWiw' | 'mlLibraries' | 'mlCsirts' | 'mlTech';

const P = 'var(--service-art-paper)';
const line = { stroke: 'currentColor', strokeOpacity: '.3', strokeWidth: 2 } as const;
const bar = (x: number, y: number, w: number, o = 0.22, h = 8) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={h / 2} fill="currentColor" opacity={o} />;

function Person({ x, y, r = 28, solid = false }: { x: number; y: number; r?: number; solid?: boolean }) {
  const s = r / 28;
  return <g>
    <circle cx={x} cy={y} r={r} fill={solid ? 'currentColor' : P} {...(solid ? {} : line)} />
    <circle cx={x} cy={y - 6 * s} r={9 * s} fill={solid ? P : 'currentColor'} opacity={solid ? 1 : 0.5} />
    <path d={`M${x - 16 * s} ${y + 17 * s}q${16 * s}-${24 * s} ${32 * s} 0`} fill={solid ? P : 'currentColor'} opacity={solid ? 1 : 0.5} />
  </g>;
}

const ART: Record<ArtName, () => ReactNode> = {
  corporate: () => <>
    <ellipse cx="300" cy="241" rx="200" ry="11" fill="currentColor" opacity=".07" />
    <rect x="160" y="108" width="100" height="130" rx="9" fill={P} {...line} />
    <rect x="345" y="128" width="95" height="110" rx="9" fill={P} {...line} />
    <rect x="245" y="46" width="120" height="192" rx="11" fill="currentColor" />
    {[68, 98, 128, 158, 188].map((y) => [263, 292, 321].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="16" height="14" rx="3" fill={P} opacity=".85" />))}
    {[132, 162, 192].map((y) => [178, 210].map((x) => <rect key={`l${x}${y}`} x={x} y={y} width="16" height="14" rx="3" fill="currentColor" opacity=".25" />))}
    {[152, 182, 210].map((y) => [362, 392].map((x) => <rect key={`r${x}${y}`} x={x} y={y - 6} width="16" height="14" rx="3" fill="currentColor" opacity=".25" />))}
    <path d="M305 46V16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M305 16h34l-8 11 8 11h-34z" fill="currentColor" opacity=".7" />
  </>,
  secretariat: () => <>
    <path d="M300 112v36M182 148h236M182 148v26M300 148v26M418 148v26" stroke="currentColor" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    <Person x={300} y={72} r={38} solid />
    {[182, 300, 418].map((x) => <Person key={x} x={x} y={205} />)}
    <rect x="352" y="40" width="96" height="40" rx="14" fill={P} {...line} />{bar(366, 54, 52, 0.3)}{bar(366, 66, 34, 0.2, 6)}
  </>,
  careers: () => <>
    <rect x="390" y="38" width="120" height="80" rx="14" fill={P} {...line} transform="rotate(6 450 78)" />
    <g transform="rotate(6 450 78)"><circle cx="416" cy="68" r="14" fill="currentColor" opacity=".3" />{bar(438, 60, 56, 0.3)}{bar(438, 76, 40, 0.2, 6)}{bar(410, 96, 84, 0.18, 6)}</g>
    <path d="M255 96V76a14 14 0 0 1 14-14h62a14 14 0 0 1 14 14v20" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    <rect x="185" y="94" width="230" height="134" rx="20" fill="currentColor" />
    <path d="M185 150h230" stroke={P} strokeOpacity=".5" strokeWidth="3" />
    <rect x="276" y="138" width="48" height="26" rx="7" fill={P} />
    <circle cx="150" cy="86" r="28" fill={P} {...line} /><path d="m140 96 10-20 10 20M150 76v26" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" transform="rotate(0)" />
  </>,
  contact: () => <>
    <rect x="145" y="44" width="250" height="116" rx="26" fill={P} {...line} />
    <path d="M205 160l-8 36 42-36" fill={P} {...line} />
    {bar(178, 80, 170, 0.22, 9)}{bar(178, 104, 118, 0.22, 9)}{bar(178, 128, 148, 0.22, 9)}
    <rect x="285" y="118" width="175" height="92" rx="24" fill="currentColor" />
    <path d="M420 208l14 26-44-26" fill="currentColor" />
    {[336, 372, 408].map((x) => <circle key={x} cx={x} cy="164" r="8" fill={P} />)}
  </>,
  members: () => <>
    {Array.from({ length: 11 }).flatMap((_, i) => Array.from({ length: 6 }).map((__, j) => { const x = 130 + i * 34, y = 52 + j * 34; return ((x - 300) / 190) ** 2 + ((y - 140) / 110) ** 2 < 1 ? <circle key={`${i}${j}`} cx={x} cy={y} r="3" fill="currentColor" opacity=".25" /> : null; }))}
    <path d="M232 112L300 172 372 98 424 176M232 112L184 172" stroke="currentColor" strokeOpacity=".4" strokeWidth="2.5" strokeDasharray="4 8" fill="none" />
    {[[232, 112], [300, 172], [372, 98], [424, 176], [184, 172]].map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><ellipse cx="0" cy="3" rx="14" ry="5" fill="currentColor" opacity=".15" /><path d="M0 0c-20-24-27-34-27-46a27 27 0 0 1 54 0c0 12-7 22-27 46z" fill="currentColor" /><circle cy="-46" r="10" fill={P} /></g>)}
  </>,
  partners: () => <>
    <circle cx="248" cy="135" r="86" fill="currentColor" opacity=".13" {...line} />
    <circle cx="352" cy="135" r="86" fill="currentColor" opacity=".13" {...line} />
    <circle cx="300" cy="135" r="38" fill="currentColor" /><path d="M300 115v40M280 135h40" stroke={P} strokeWidth="7" strokeLinecap="round" />
    {[[150, 52], [450, 52], [150, 214], [450, 214]].map(([x, y]) => <g key={`${x}${y}`}><path d={`M${x} ${y}L300 135`} stroke="currentColor" strokeOpacity=".3" strokeWidth="2" strokeDasharray="3 7" /><rect x={x - 22} y={y - 22} width="44" height="44" rx="12" fill={P} {...line} /><circle cx={x} cy={y} r="8" fill="currentColor" opacity=".6" /></g>)}
  </>,
  lists: () => <>
    <rect x="165" y="80" width="270" height="160" rx="22" fill={P} {...line} />
    <path d="M172 98l128 84 128-84" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill="none" />
    {bar(200, 208, 90, 0.22)}{bar(200, 224, 60, 0.15, 6)}
    <circle cx="438" cy="84" r="36" fill="currentColor" /><path d="M438 66v36M420 84h36" stroke={P} strokeWidth="7" strokeLinecap="round" />
  </>,
  news: () => <>
    <rect x="185" y="52" width="240" height="190" rx="16" fill="currentColor" opacity=".1" transform="rotate(6 300 150)" />
    <rect x="160" y="42" width="260" height="198" rx="16" fill={P} {...line} />
    {bar(186, 68, 160, 0.85, 14)}{bar(186, 90, 104, 0.45, 10)}
    <rect x="186" y="118" width="108" height="76" rx="9" fill="currentColor" opacity=".18" /><circle cx="266" cy="138" r="9" fill="currentColor" opacity=".7" /><path d="M186 194l36-44 28 30 14-14 30 28z" fill="currentColor" opacity=".5" />
    {[122, 140, 158, 176].map((y) => bar(308, y, 88, 0.2, 7))}
    {bar(186, 210, 210, 0.16, 7)}{bar(186, 224, 150, 0.16, 7)}
  </>,
  events: () => <>
    <rect x="190" y="48" width="230" height="186" rx="22" fill={P} {...line} />
    <rect x="190" y="48" width="230" height="50" rx="22" fill="currentColor" /><rect x="190" y="76" width="230" height="22" fill="currentColor" />
    <rect x="240" y="32" width="12" height="36" rx="6" fill="currentColor" stroke={P} strokeWidth="3" /><rect x="358" y="32" width="12" height="36" rx="6" fill="currentColor" stroke={P} strokeWidth="3" />
    {[0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={212 + i * 52} y={116 + j * 36} width="38" height="26" rx="7" fill="currentColor" opacity={i === 2 && j === 1 ? 1 : 0.17} />))}
    <circle cx="420" cy="214" r="36" fill={P} {...line} /><circle cx="420" cy="214" r="26" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M420 200v15l11 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </>,
  videos: () => <>
    <rect x="140" y="42" width="320" height="186" rx="24" fill={P} {...line} />
    <rect x="158" y="60" width="284" height="116" rx="15" fill="currentColor" opacity=".16" />
    <circle cx="300" cy="118" r="40" fill="currentColor" /><path d="M289 98l34 20-34 20z" fill={P} />
    <rect x="158" y="196" width="284" height="9" rx="4.5" fill="currentColor" opacity=".18" /><rect x="158" y="196" width="120" height="9" rx="4.5" fill="currentColor" /><circle cx="278" cy="200" r="10" fill="currentColor" />
    <path d="M404 78l16 0M404 94h28" stroke={P} strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" />
  </>,
  photos: () => <>
    <g transform="rotate(-9 250 135)"><rect x="150" y="62" width="200" height="152" rx="14" fill={P} {...line} /><rect x="164" y="76" width="172" height="100" rx="8" fill="currentColor" opacity=".13" /></g>
    <g transform="rotate(5 340 135)"><rect x="240" y="48" width="212" height="170" rx="14" fill={P} {...line} />
      <rect x="256" y="64" width="180" height="116" rx="8" fill="currentColor" opacity=".14" /><circle cx="400" cy="92" r="15" fill="currentColor" />
      <path d="M256 180l54-66 40 46 24-24 62 44z" fill="currentColor" opacity=".55" />{bar(256, 195, 80, 0.25, 7)}</g>
  </>,
  resources: () => <>
    <rect x="185" y="48" width="170" height="150" rx="12" fill="currentColor" opacity=".1" transform="rotate(-8 270 123)" />
    <rect x="245" y="48" width="170" height="150" rx="12" fill="currentColor" opacity=".13" transform="rotate(8 330 123)" />
    <rect x="212" y="34" width="176" height="160" rx="13" fill={P} {...line} />
    <path d="M356 34v30a10 10 0 0 0 10 10h22" fill="currentColor" opacity=".18" />
    {bar(232, 66, 92, 0.75, 11)}{[92, 110, 128, 146].map((y) => bar(232, y, y === 146 ? 70 : 128, 0.2, 7))}
    <path d="M232 236h136" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    <circle cx="300" cy="196" r="34" fill="currentColor" /><path d="M300 180v28M287 197l13 13 13-13" stroke={P} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </>,
  newsletters: () => <>
    <rect x="165" y="108" width="270" height="130" rx="20" fill="currentColor" opacity=".16" />
    <rect x="208" y="48" width="184" height="140" rx="11" fill={P} {...line} />
    {bar(228, 68, 96, 0.8, 12)}{[92, 110, 128, 146].map((y) => bar(228, y, y === 146 ? 70 : 144, 0.2, 7))}
    <path d="M165 128l135 82 135-82v90a20 20 0 0 1-20 20H185a20 20 0 0 1-20-20z" fill="currentColor" />
    <path d="M165 128l135 82 135-82" stroke={P} strokeOpacity=".45" strokeWidth="3" fill="none" />
  </>,
  mlCommunity: () => <>
    <path d="M222 96a110 110 0 0 1 156 0M246 120a76 76 0 0 1 108 0" stroke="currentColor" strokeOpacity=".4" strokeWidth="5" strokeLinecap="round" fill="none" />
    <Person x={300} y={168} r={42} solid />
    <Person x={168} y={206} r={26} /><Person x={432} y={206} r={26} />
    <path d="M200 192q50-20 56-6M400 192q-50-20-56-6" stroke="currentColor" strokeOpacity=".3" strokeWidth="2.5" strokeDasharray="3 6" fill="none" />
  </>,
  mlWiw: () => <>
    <ellipse cx="300" cy="135" rx="200" ry="54" stroke="currentColor" strokeOpacity=".28" strokeWidth="2" fill="none" transform="rotate(-18 300 135)" />
    <ellipse cx="300" cy="135" rx="170" ry="38" stroke="currentColor" strokeOpacity=".18" strokeWidth="2" fill="none" transform="rotate(22 300 135)" />
    <circle cx="300" cy="104" r="46" fill={P} stroke="currentColor" strokeWidth="9" />
    <path d="M300 150v66M270 188h60" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    {[[132, 176], [470, 86], [440, 204]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="currentColor" opacity=".2" /><circle cx={x} cy={y} r="5.5" fill="currentColor" /></g>)}
  </>,
  mlLibraries: () => <>
    <rect x="130" y="222" width="340" height="12" rx="6" fill="currentColor" opacity=".35" />
    {[[158, 40, 138, 0.85], [200, 32, 112, 0.5], [236, 44, 150, 0.7], [284, 34, 124, 0.35], [322, 40, 140, 0.6]].map(([x, w, h, o]) => <g key={x}><rect x={x} y={222 - h} width={w} height={h} rx="6" fill="currentColor" opacity={o} /><path d={`M${x + 6} ${222 - h + 24}h${w - 12}M${x + 6} ${222 - h + 34}h${w - 12}`} stroke={P} strokeOpacity=".6" strokeWidth="3" /></g>)}
    <rect x="372" y="96" width="40" height="126" rx="6" fill="currentColor" opacity=".8" transform="rotate(14 392 222)" />
    <rect x="430" y="108" width="30" height="114" rx="6" fill="currentColor" opacity=".4" />
  </>,
  mlCsirts: () => <>
    <circle cx="300" cy="138" r="118" stroke="currentColor" strokeOpacity=".18" strokeWidth="2" strokeDasharray="3 9" fill="none" />
    <circle cx="300" cy="138" r="86" stroke="currentColor" strokeOpacity=".28" strokeWidth="2" fill="none" />
    <path d="M300 42l76 28v56q0 54-76 90-76-36-76-90V70z" fill={P} stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
    <circle cx="290" cy="122" r="26" fill="none" stroke="currentColor" strokeWidth="7" /><path d="M309 141l30 30" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    <path d="M300 138L430 80" stroke="currentColor" strokeOpacity=".35" strokeWidth="2.5" /><circle cx="430" cy="80" r="9" fill="currentColor" />
  </>,
  mlTech: () => <>
    {[255, 300, 345].map((x) => <g key={x}><path d={`M${x} 62V32M${x} 208v30`} stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><circle cx={x} cy="28" r="6" fill="currentColor" /><circle cx={x} cy="242" r="6" fill="currentColor" /></g>)}
    {[92, 135, 178].map((y) => <g key={y}><path d={`M225 ${y}H196M375 ${y}h29`} stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><circle cx="190" cy={y} r="6" fill="currentColor" /><circle cx="410" cy={y} r="6" fill="currentColor" /></g>)}
    <rect x="225" y="62" width="150" height="146" rx="20" fill={P} stroke="currentColor" strokeWidth="4" />
    <rect x="256" y="92" width="88" height="86" rx="12" fill="currentColor" /><path d="M276 112h48M276 135h48M276 158h30" stroke={P} strokeWidth="5" strokeLinecap="round" />
    <path d="M190 92H140M410 178h56" stroke="currentColor" strokeOpacity=".3" strokeWidth="2.5" />
  </>,
};

export function Illustration({ name, tone }: { name: ArtName; tone: string }) {
  return <div className={`service-art service-art-${tone}`} aria-hidden="true">
    <svg viewBox="0 0 600 260" fill="none" focusable="false">{ART[name]()}</svg>
  </div>;
}
