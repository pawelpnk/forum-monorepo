type ImageIconProps = {
  className?: string;
};

export function ImageIcon({ className = 'h-4 w-4' }: ImageIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10.5" r="1.5" />
      <path d="m21 15-4.5-4.5L10 17" />
      <path d="m14 17-2.5-2.5L7 19" />
    </svg>
  );
}
