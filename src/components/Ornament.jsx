// Thin gold mandala divider. Decorative only.
const PETALS = [0, 45, 90, 135, 180, 225, 270, 315]

export default function Ornament({ className = '' }) {
  return (
    <svg className={`ornament ${className}`} viewBox="0 0 240 32" width="240" height="32" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round">
        <path d="M8 16h84M148 16h84" />
        <path d="M30 16h50" strokeWidth="1.4" opacity="0.5" />
        <path d="M160 16h50" strokeWidth="1.4" opacity="0.5" />
        <circle cx="120" cy="16" r="13" />
        <circle cx="120" cy="16" r="15.5" strokeDasharray="1 2.4" />
      </g>
      <g fill="currentColor">
        <path d="M96 16l3.5-3.5 3.5 3.5-3.5 3.5z" />
        <path d="M137 16l3.5-3.5 3.5 3.5-3.5 3.5z" />
        <circle cx="120" cy="16" r="2.2" />
        <g transform="translate(120 16)" opacity="0.85">
          {PETALS.map((deg) => (
            <ellipse key={deg} rx="1.7" ry="4.6" transform={`rotate(${deg}) translate(0 -7.2)`} />
          ))}
        </g>
      </g>
    </svg>
  )
}
