export const Logo = ({ s = 34 }) => (
  <span className="logo">
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="10" fill="#EC5C27" />
      <path
        d="M27 13c-2-2-10-3-11 2-1 5 11 2 10 8-1 5-9 4-12 1"
        stroke="#F9EFE5"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
    <b>SUBN</b>
  </span>
)
