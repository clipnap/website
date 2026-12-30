import { useId } from 'react';

type Props = {
  /** How far the mouth is open, 0 to 1. */
  talking?: number;
  /** Moves the mouth by itself. */
  speaking?: boolean;
  asleep?: boolean;
};

/** The drawn clip: someone talking to their phone in the kitchen. They doze off in every silence. */
export function Speaker({ talking = 0, speaking, asleep }: Props) {
  const id = useId();
  return (
    <svg viewBox="0 0 270 480" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7c3d3" />
          <stop offset="1" stopColor="#e88aa9" />
        </linearGradient>
        <linearGradient id={`${id}window`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2447" />
          <stop offset="1" stopColor="#b8446f" />
        </linearGradient>
        <clipPath id={`${id}face`}>
          <path d="M88 178c0-46 22-70 50-70s50 24 50 70c0 44-22 76-50 76s-50-32-50-76Z" />
        </clipPath>
      </defs>
      <g className="room">
        <rect width="270" height="480" fill={`url(#${id}wall)`} />
        <rect x="178" y="46" width="104" height="136" rx="6" fill="#fbe6ed" />
        <rect x="186" y="54" width="96" height="120" fill={`url(#${id}window)`} />
        <circle cx="236" cy="94" r="16" fill="#f7f2f8" />
        <circle cx="243" cy="90" r="14" fill="#6b2f56" />
        <path d="M186 114h96" stroke="#fbe6ed" strokeWidth="5" />
        <path d="M0 96h84v9H0z" fill="#b8446f" />
        <path d="M14 96V66h22v30zM42 96V54h15v42z" fill="#f0b93a" />
        <path d="M61 96c-3-22 3-34 9-34s12 12 9 34z" fill="#4a2447" />
      </g>
      <g style={{ transform: asleep ? 'rotate(7deg) translateY(9px)' : 'none', transformOrigin: '138px 330px', transition: 'transform .35s ease-in-out' }}>
        <path d="M80 200c-24-60 8-118 60-118s82 52 58 122c-4 30 12 44 6 74H76c-8-32 10-46 4-78Z" fill="#1b1320" />
        <path d="M116 230h44v52l-22 16-22-16z" fill="#a9604b" />
        <path d="M88 178c0-46 22-70 50-70s50 24 50 70c0 44-22 76-50 76s-50-32-50-76Z" fill="#c67a5e" />
        <path d="M160 90c34 30 34 130-8 172h60V90z" fill="#a9604b" opacity=".55" clipPath={`url(#${id}face)`} />
        <path d="M84 172c2-46 26-62 48-66 30 2 58 24 58 70-14-12-24-28-28-44-20 22-48 34-78 40Z" fill="#1b1320" />
        {asleep ? (
          <path d="M106 184q9 7 18 0M150 184q9 7 18 0" fill="none" stroke="#1b1320" strokeWidth="4" strokeLinecap="round" />
        ) : (
          <>
            <g className="eyes" fill="#1b1320">
              <ellipse cx="115" cy="183" rx="5.5" ry="7" />
              <ellipse cx="159" cy="183" rx="5.5" ry="7" />
            </g>
            <path d="M103 168q11-7 22-2M149 166q11-5 22 2" fill="none" stroke="#1b1320" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        <path d="M137 188q-7 16 2 18" fill="none" stroke="#8e4c3b" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="138" cy="225" rx={speaking ? 12 : 13 - talking * 2} ry={speaking ? 9 : 2 + talking * 9} className={speaking ? 'mouth' : ''} fill="#5b1730" />
        <circle cx="87" cy="204" r="6" fill="#f0b93a" />
        <circle cx="189" cy="204" r="6" fill="#f0b93a" />
      </g>
      <path d="M22 480c0-116 38-184 92-196q24 26 48 0c56 12 92 80 92 196z" fill="#f0b93a" />
      <path d="M196 312c36 32 58 90 58 168h-52c6-60 4-120-6-168Z" fill="#c98d1f" />
      <g className="room">
        <path d="M0 436h270v44H0z" fill="#4a2447" />
        <path d="M44 392h54v32a18 18 0 0 1-18 18H62a18 18 0 0 1-18-18z" fill="#f7f2f8" />
        <path d="M98 400h7a11 11 0 0 1 0 23h-7" fill="none" stroke="#f7f2f8" strokeWidth="6" />
        <path d="M82 392h16v32a18 18 0 0 1-18 18h-6c8-14 10-32 8-50Z" fill="#d8cbdc" />
      </g>
    </svg>
  );
}
