import { Link } from 'react-router-dom';

interface BrandLogoProps {
  compact?: boolean;
}

export default function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link to="/" className={`brand-lockup${compact ? ' brand-lockup-compact' : ''}`} aria-label="StoreVXM home">
      <span className="brand-symbol" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M8 12.5h24l-2.1 19H10.1L8 12.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14.2 15V11a5.8 5.8 0 0 1 11.6 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="m14 23 5.6 5.2L27 20" stroke="#d8835e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-wordmark"><span>Store</span><strong>VXM</strong><i aria-hidden="true">.</i></span>
    </Link>
  );
}
