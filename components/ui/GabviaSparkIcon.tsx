import React, { useId } from "react";

export interface GabviaSparkIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  className?: string;
}

/**
 * Modern, minimal Gabvia AI Spark icon:
 * Precision-crafted 4-point luminous star with a subtle companion glint,
 * rendered in Gabvia's signature electric-blue-to-cyan gradient (or custom color).
 */
export function GabviaSparkIcon({
  size = 16,
  color,
  className,
  ...rest
}: GabviaSparkIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mainGradId = `gabviaSparkMain_${uid}`;
  const accentGradId = `gabviaSparkAccent_${uid}`;

  const primaryFill = color ? color : `url(#${mainGradId})`;
  const secondaryFill = color ? color : `url(#${accentGradId})`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <defs>
        <linearGradient
          id={mainGradId}
          x1="3"
          y1="21"
          x2="21"
          y2="3"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1D63FF" />
          <stop offset="50%" stopColor="#2496FF" />
          <stop offset="100%" stopColor="#3EE8F0" />
        </linearGradient>
        <linearGradient
          id={accentGradId}
          x1="15"
          y1="9"
          x2="22"
          y2="2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2496FF" />
          <stop offset="100%" stopColor="#6CF4F8" />
        </linearGradient>
      </defs>

      {/* Primary sleek 4-point concave diamond spark */}
      <path
        d="M10.5 3C11.15 7.45 12.55 8.85 17 9.5C12.55 10.15 11.15 11.55 10.5 16C9.85 11.55 8.45 10.15 4 9.5C8.45 8.85 9.85 7.45 10.5 3Z"
        fill={primaryFill}
      />

      {/* Secondary precision glint (bottom-right) */}
      <path
        d="M17.5 13.5C17.88 15.85 18.65 16.62 21 17C18.65 17.38 17.88 18.15 17.5 20.5C17.12 18.15 16.35 17.38 14 17C16.35 16.62 17.12 15.85 17.5 13.5Z"
        fill={secondaryFill}
        opacity={color ? 0.85 : 1}
      />

      {/* Subtle micro-glint (top-right) */}
      <circle cx="18.25" cy="5.75" r="1.25" fill={secondaryFill} opacity={color ? 0.65 : 0.9} />
    </svg>
  );
}

export { GabviaSparkIcon as Sparkles };
export default GabviaSparkIcon;
