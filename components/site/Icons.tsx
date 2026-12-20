import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const SearchIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
);
export const CartIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></svg>
);
export const TruckIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
);
export const ReturnIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 9h11a5 5 0 010 10H8" /><path d="M8 5L4 9l4 4" /></svg>
);
export const ShieldIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" /><path d="M8.8 12.2l2.3 2.3 4.2-4.6" /></svg>
);
export const WrenchIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M14.5 6.5a4.5 4.5 0 005.9 5.9L11 21.8a2 2 0 01-2.8-2.8l9.4-9.4" transform="translate(-2 -3)" /><path d="M15 4.5l-2.6 2.6 1.5 3 3 1.5L19.5 9" transform="translate(-1 -1)" /></svg>
);
export const ArrowIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ChevronIcon = ({ size = 18, dir = 'right', ...p }: P & { dir?: 'left' | 'right' }) => (
  <svg {...base(size)} {...p}><path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>
);
export const CubeIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z" /><path d="M4 7.2l8 4.4 8-4.4M12 11.6v9.6" /></svg>
);
export const CloseIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 5l14 14M19 5L5 19" /></svg>
);
export const CheckIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} {...p} strokeWidth={2.4}><path d="M4.5 12.5l5 5L19.5 7" /></svg>
);
export const NoteIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} strokeWidth={2.2}><path d="M9 18V5l10-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>
);
