export function Sigil({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width="22"
      height="22"
      aria-hidden="true"
    >
      <polygon points="16,3.2 28.8,16 16,28.8 3.2,16" fill="#e7d5a4" />
      <rect
        x="14.35"
        y="7.4"
        width="3.3"
        height="17.2"
        rx="0.7"
        fill="#a981f1"
        transform="rotate(45 16 16)"
      />
      <rect
        x="14.35"
        y="7.4"
        width="3.3"
        height="17.2"
        rx="0.7"
        fill="#a981f1"
        transform="rotate(-45 16 16)"
      />
    </svg>
  );
}
