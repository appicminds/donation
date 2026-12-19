import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Decorative dove in flight. Drawn as SVG so it costs no image request.
 * Hidden from assistive technology.
 */
export function Dove({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 96"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d6f7" />
        </linearGradient>
        <linearGradient id={`${id}-wing`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f2ff" />
          <stop offset="1" stopColor="#c8c4f0" />
        </linearGradient>
      </defs>
      {/* Far wing */}
      <path
        d="M62 54C57 40 54 24 57 6c5 10 10 16 16 20-1-10 1-18 5-24 4 12 8 22 9 36-4 8-12 14-25 16Z"
        fill={`url(#${id}-wing)`}
        opacity="0.8"
      />
      {/* Body, tail and head */}
      <path
        d="M16 72c12-8 30-12 44-14 10-2 18-10 24-18 4-6 10-8 15-5h8l-6 4c-2 9-10 21-24 29-12 7-28 10-40 14l-14 10 4-12-11 1Z"
        fill={`url(#${id}-body)`}
      />
      {/* Near wing */}
      <path
        d="M60 58C46 46 31 35 22 19c12 6 22 10 30 12-8-8-12-16-12-24 13 12 23 28 29 46Z"
        fill={`url(#${id}-wing)`}
      />
      <circle cx="99" cy="36" r="1.3" fill="#3b2f63" opacity="0.7" />
    </svg>
  );
}

/** Slim six-petal lilac lily on a curved stem (the redesign's accent flower). */
export function StarLily({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 150"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        <linearGradient id={`${id}-petal`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c9a6f2" />
          <stop offset="1" stopColor="#f1e4fb" />
        </linearGradient>
      </defs>
      <path d="M50 46c4 30 14 62 30 102" stroke="#4f7a5e" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M58 96c-12 0-22-6-26-14 12-2 22 4 26 14Z" fill="#5d8a69" opacity="0.85" />
      <g transform="translate(50 44)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg})`}
            d="M0 0C-5-12-4-28 0-40C4-28 5-12 0 0Z"
            fill={`url(#${id}-petal)`}
          />
        ))}
        <circle r="3.2" fill="#e8c67a" />
      </g>
    </svg>
  );
}
