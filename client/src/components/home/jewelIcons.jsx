/**
 * Minimal line-art jewellery icons for the category navbar.
 * Each accepts a `className` (sizing + color via currentColor).
 */

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function RingIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="15.5" r="6" />
      <path d="M12 2.6 L15 5.6 L12 9 L9 5.6 Z" />
      <path d="M9 5.6 L12 9 L15 5.6" />
    </svg>
  );
}

export function NecklaceIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <path d="M4 4C4 12.5 12 16.4 12 16.4S20 12.5 20 4" />
      <circle cx="12" cy="19" r="2.5" />
    </svg>
  );
}

export function BangleIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <ellipse cx="12" cy="7.5" rx="7.4" ry="2.9" />
      <ellipse cx="12" cy="12" rx="7.4" ry="2.9" />
      <ellipse cx="12" cy="16.5" rx="7.4" ry="2.9" />
    </svg>
  );
}

export function ChainIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <ellipse cx="7" cy="16.5" rx="2.9" ry="4.6" transform="rotate(-45 7 16.5)" />
      <ellipse cx="12" cy="12" rx="2.9" ry="4.6" transform="rotate(-45 12 12)" />
      <ellipse cx="17" cy="7.5" rx="2.9" ry="4.6" transform="rotate(-45 17 7.5)" />
    </svg>
  );
}

export function EarringIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="5" r="2.6" />
      <path d="M12 7.6 L15.6 14 L12 20.6 L8.4 14 Z" />
    </svg>
  );
}

export function PendantIcon({ className }) {
  return (
    <svg className={className} {...base}>
      <path d="M5 4.5 L12 9 L19 4.5" />
      <path d="M8.4 9 L15.6 9 L12 18 Z" />
      <path d="M8.4 9 L12 12.6 L15.6 9" />
      <path d="M12 9 L12 12.6" />
    </svg>
  );
}

/** category slug → icon (optional; unknown slugs simply render without one) */
export const CATEGORY_ICON = {
  rings: RingIcon,
  necklaces: NecklaceIcon,
  bangles: BangleIcon,
  chains: ChainIcon,
  earrings: EarringIcon,
  pendants: PendantIcon,
};
