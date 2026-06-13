type DislikeIconProps = {
  className?: string;
};

export function DislikeIcon({ className = 'h-4 w-4' }: DislikeIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 19 4 7h16l-8 12z" />
    </svg>
  );
}
