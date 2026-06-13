type ReportIconProps = {
  className?: string;
};

export function ReportIcon({ className = 'h-4 w-4' }: ReportIconProps) {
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
      <path d="M4 21V4" />
      <path d="M4 5h13l-1 5 1 5H4" />
    </svg>
  );
}
