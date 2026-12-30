import { useId } from 'react';
import type { Product } from '../types/product';

const PALETTES = [
  { paper: '#e8ebe3', mid: '#91a68f', deep: '#344d42', screen: '#d3e1d4' },
  { paper: '#ece7df', mid: '#c58d6b', deep: '#624637', screen: '#ead7c8' },
  { paper: '#e4e8eb', mid: '#7d99ad', deep: '#344d5d', screen: '#d1e0e9' },
  { paper: '#ebe7ec', mid: '#a28aab', deep: '#514456', screen: '#dfd4e3' },
  { paper: '#e9e8dc', mid: '#a6a26b', deep: '#545239', screen: '#deddbd' },
  { paper: '#e2e9e7', mid: '#6e9c98', deep: '#315b57', screen: '#cde1dc' },
];

export default function ProductArtwork({ product, className = '' }: { product: Product; className?: string }) {
  const rawId = useId();
  const artworkId = rawId.replace(/:/g, '');
  const palette = PALETTES[product.id % PALETTES.length];
  const variant = product.id % 4;
  return (
    <div className={`product-art ${className}`} style={{ backgroundColor: palette.paper }}>
      <svg viewBox="0 0 640 480" role="img" aria-label={`Illustration of ${product.name}`} className="h-full w-full">
        <defs>
          <linearGradient id={`${artworkId}-surface`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={palette.mid} /><stop offset="1" stopColor={palette.deep} /></linearGradient>
          <linearGradient id={`${artworkId}-screen`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={palette.screen} /><stop offset="1" stopColor="#f8f8f3" /></linearGradient>
          <filter id={`${artworkId}-shadow`} x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="13" /></filter>
          <pattern id={`${artworkId}-grid`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth="1" /></pattern>
        </defs>
        <rect width="640" height="480" fill={palette.paper} />
        <path d="M0 340c130-47 210-17 320-47s213-66 320-38v225H0z" fill="#fff" fillOpacity=".33" />
        <path d="M412 20h194v194H412z" fill={`url(#${artworkId}-grid)`} opacity=".72" />
        <circle cx="112" cy="96" r="39" fill={palette.mid} fillOpacity=".15" />
        <ellipse cx="323" cy="373" rx="186" ry="32" fill="#17251f" fillOpacity=".2" filter={`url(#${artworkId}-shadow)`} />
        <ProductShape category={product.category} palette={palette} variant={variant} artworkId={artworkId} />
        <text x="28" y="445" fill={palette.deep} fillOpacity=".66" fontFamily="ui-monospace,monospace" fontSize="11" letterSpacing="2">SF / {String(product.id).padStart(3, '0')}</text>
        <text x="610" y="445" textAnchor="end" fill={palette.deep} fillOpacity=".66" fontFamily="ui-monospace,monospace" fontSize="10" letterSpacing="1">{product.category.toUpperCase()}</text>
      </svg>
    </div>
  );
}

function ProductShape({ category, palette, variant, artworkId }: { category: string; palette: typeof PALETTES[number]; variant: number; artworkId: string }) {
  const surface = `url(#${artworkId}-surface)`;
  const screen = `url(#${artworkId}-screen)`;
  const shadow = `url(#${artworkId}-shadow)`;
  if (category === 'Smartphone') return (
    <g>
      <rect x="235" y="79" width="170" height="286" rx="25" fill="#1d2926" />
      <rect x="244" y="88" width="152" height="268" rx="19" fill={surface} />
      <rect x="253" y="108" width="134" height="212" rx="9" fill={screen} />
      <rect x="269" y="126" width={variant % 2 ? 76 : 102} height="10" rx="5" fill={palette.deep} fillOpacity=".8" />
      <rect x="269" y="147" width="101" height="5" rx="2.5" fill={palette.deep} fillOpacity=".22" />
      <rect x="269" y="159" width="82" height="5" rx="2.5" fill={palette.deep} fillOpacity=".16" />
      <rect x="269" y="190" width={variant % 2 ? 95 : 72} height="83" rx="7" fill={palette.mid} fillOpacity=".58" />
      <circle cx="320" cy="337" r="5" fill="#f1f1e8" />
      <circle cx="378" cy="105" r="3" fill="#dbe1d8" />
    </g>
  );
  if (category === 'Tablet') return (
    <g>
      <rect x="123" y="104" width="394" height="250" rx="20" fill="#1d2926" />
      <rect x="133" y="114" width="374" height="230" rx="13" fill={surface} />
      <rect x="146" y="127" width="348" height="204" rx="7" fill={screen} />
      <rect x="172" y="151" width="104" height="7" rx="3.5" fill={palette.deep} fillOpacity=".74" />
      <rect x="172" y="168" width="188" height="4" rx="2" fill={palette.deep} fillOpacity=".2" />
      <rect x="172" y="180" width="159" height="4" rx="2" fill={palette.deep} fillOpacity=".18" />
      <path d={variant % 2 ? 'M176 282l36-46 27 22 34-40 54 64z' : 'M178 272c35-41 56-50 86-20s57 39 98-26v65H178z'} fill={palette.mid} fillOpacity=".56" />
      <circle cx="489" cy="229" r="4" fill="#d8ded5" />
    </g>
  );
  if (category === 'Headphones') return (
    <g>
      <path d="M181 267v-43a139 139 0 0 1 278 0v43" fill="none" stroke="#24312d" strokeWidth="31" strokeLinecap="round" />
      <path d="M197 229a123 123 0 0 1 246 0" fill="none" stroke={surface} strokeWidth="19" strokeLinecap="round" />
      <rect x="163" y="237" width="86" height="132" rx="30" fill={surface} />
      <rect x="391" y="237" width="86" height="132" rx="30" fill={surface} />
      <rect x="178" y="251" width="55" height="105" rx="24" fill={screen} />
      <rect x="407" y="251" width="55" height="105" rx="24" fill={screen} />
      <path d={variant % 2 ? 'M185 270v63' : 'M414 270v63'} stroke={palette.deep} strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
  if (category === 'Accessories') return <AccessoryShape palette={palette} variant={variant} surface={surface} screen={screen} shadow={shadow} />;
  return (
    <g>
      <rect x="166" y="78" width="308" height="235" rx="13" fill="#1d2926" />
      <rect x="177" y="89" width="286" height="212" rx="5" fill={surface} />
      <rect x="191" y="103" width="258" height="184" rx="3" fill={screen} />
      <rect x="211" y="122" width="88" height="7" rx="3.5" fill={palette.deep} fillOpacity=".75" />
      <rect x="211" y="141" width="138" height="4" rx="2" fill={palette.deep} fillOpacity=".2" />
      <rect x="211" y="153" width="112" height="4" rx="2" fill={palette.deep} fillOpacity=".16" />
      <rect x={variant % 2 ? '349' : '365'} y="122" width={variant % 2 ? '74' : '58'} height="65" rx="4" fill={palette.mid} fillOpacity=".56" />
      <path d="M133 315h374l-41 24H174z" fill="#28342f" />
      <path d="M299 315h42l-7 7h-28z" fill="#718078" />
    </g>
  );
}

function AccessoryShape({ palette, variant, surface, screen, shadow }: { palette: typeof PALETTES[number]; variant: number; surface: string; screen: string; shadow: string }) {
  if (variant === 1) return <g><path d="M234 142h172v182H234z" fill={surface} /><rect x="249" y="157" width="142" height="152" rx="12" fill={screen} /><rect x="275" y="184" width="90" height="53" rx="8" fill={palette.mid} /><path d="M293 184v-18a27 27 0 0 1 54 0v18" fill="none" stroke={palette.deep} strokeWidth="8" /><path d="M365 251c80 0 73 101 138 101" fill="none" stroke={palette.deep} strokeWidth="4" strokeLinecap="round" /></g>;
  if (variant === 2) return <g><rect x="196" y="191" width="248" height="123" rx="19" fill={surface} /><rect x="211" y="206" width="218" height="93" rx="11" fill={screen} /><rect x="234" y="226" width="33" height="52" rx="7" fill={palette.deep} /><rect x="280" y="218" width="115" height="7" rx="3.5" fill={palette.deep} fillOpacity=".24" /><rect x="280" y="235" width="93" height="7" rx="3.5" fill={palette.deep} fillOpacity=".17" /><circle cx="401" cy="278" r="5" fill={palette.mid} /><path d="M444 251c48 0 51 94 111 94" fill="none" stroke={palette.deep} strokeWidth="4" strokeLinecap="round" /></g>;
  if (variant === 3) return <g><rect x="211" y="148" width="218" height="178" rx="19" fill={surface} /><rect x="226" y="163" width="188" height="148" rx="12" fill={screen} /><rect x="251" y="190" width="136" height="8" rx="4" fill={palette.deep} fillOpacity=".74" /><rect x="251" y="209" width="95" height="6" rx="3" fill={palette.deep} fillOpacity=".2" /><rect x="251" y="224" width="113" height="6" rx="3" fill={palette.deep} fillOpacity=".18" /><circle cx="320" cy="276" r="24" fill={palette.mid} fillOpacity=".65" /><path d="M429 286c71 0 76 57 134 57" fill="none" stroke={palette.deep} strokeWidth="4" strokeLinecap="round" /></g>;
  return <g><rect x="222" y="157" width="196" height="166" rx="18" fill={surface} /><rect x="238" y="173" width="164" height="133" rx="10" fill={screen} /><rect x="267" y="197" width="107" height="7" rx="3.5" fill={palette.deep} fillOpacity=".72" /><rect x="267" y="215" width="83" height="6" rx="3" fill={palette.deep} fillOpacity=".22" /><circle cx="283" cy="270" r="14" fill={palette.mid} /><circle cx="320" cy="270" r="14" fill={palette.deep} fillOpacity=".65" /><circle cx="357" cy="270" r="14" fill={palette.mid} /><path d="M418 250c61 0 68 93 128 93" fill="none" stroke={palette.deep} strokeWidth="4" strokeLinecap="round" /><ellipse cx="320" cy="335" rx="139" ry="12" fill={palette.deep} fillOpacity=".12" filter={shadow} /></g>;
}
