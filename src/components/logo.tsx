export const Mark = ({ className, play = 'var(--color-raspberry)' }: { className?: string; play?: string }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <path
      d="M86.30 70.49A41.6875 41.6875 0 1 1 74.83 16.51A32.34375 32.34375 0 1 0 86.30 70.49Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="8.62"
      strokeLinejoin="round"
    />
    <path
      d="M54.3 35.5L75.2 47.1L54.3 58.7Z"
      fill={play}
      stroke={play}
      strokeWidth="7.85"
      strokeLinejoin="round"
    />
  </svg>
);

/** The word "clipnap", where the moon is the letter c. */
export const Logo = () => (
  <span role="img" aria-label="Clipnap" className="inline-flex items-baseline text-[1.75rem] leading-none font-extrabold tracking-[-0.035em]">
    <Mark className="size-[0.6em] translate-y-[0.045em]" />
    <span aria-hidden="true">lipnap</span>
  </span>
);
