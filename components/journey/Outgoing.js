export default function Outgoing({ down = false }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      aria-hidden="true"
      style={{
        display: 'inline-block',
        verticalAlign: '-.1em',
        transform: down ? 'rotate(90deg)' : undefined,
      }}
      stroke="currentColor"
      strokeWidth="1.55"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 13L13 3M4 3H13V12" />
    </svg>
  );
}
