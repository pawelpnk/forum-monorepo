type LikeIconProps = {
  className?: string;
};

export function LikeIcon({ className = 'h-4 w-4' }: LikeIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 5 4 17h16L12 5z" />
    </svg>
  );
}
