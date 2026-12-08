import React, { useId } from "react";

export interface GabviaSparkIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  className?: string;
}

/**
 * Premium Gabvia Brand Icon crafted directly from the official Gabvia logo:
 * Circular speech-bubble ring with bottom-left tail, bold geometric "G",
 * and the signature sweeping horizon bridge arc in Gabvia's electric-blue-to-cyan gradient.
 */
export function GabviaSparkIcon({
  size = 16,
  color,
  className,
  ...rest
}: GabviaSparkIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const brandGradId = `gabviaLogoGrad_${uid}`;
  const sheenGradId = `gabviaLogoSheen_${uid}`;

  const strokeFill = color ? color : `url(#${brandGradId})`;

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
          id={brandGradId}
          x1="2"
          y1="20"
          x2="22"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#005EFF" />
          <stop offset="52%" stopColor="#00A3FF" />
          <stop offset="100%" stopColor="#00E8F0" />
        </linearGradient>
        <linearGradient
          id={sheenGradId}
          x1="0.7"
          y1="14.6"
          x2="23.3"
          y2="11.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={color || "#005EFF"} />
          <stop offset="50%" stopColor={color || "#00B8FF"} />
          <stop offset="100%" stopColor={color || "#00F0F5"} />
        </linearGradient>
      </defs>

      {/* Upper Circular Chat-Bubble Arc */}
      <path
        d="M4.63 10.75A7.4 7.4 0 0 1 19.37 10.75"
        stroke={strokeFill}
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Lower Chat-Bubble Arc with Signature Bottom-Left Speech Tail */}
      <path
        d="M19.1 13.5A7.4 7.4 0 0 1 8.9 18.1L5.9 19.45C5.35 19.7 4.82 19.18 5.05 18.62L6.25 16.15A7.4 7.4 0 0 1 4.9 13.5"
        stroke={strokeFill}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner Bold Geometric "G" */}
      <path
        d="M14.55 8.95A3.65 3.65 0 1 0 14.8 13.55V12.05"
        stroke={strokeFill}
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Signature Sweeping Horizon Bridge Arc (integrating the G crossbar) */}
      <path
        d="M0.7 14.6Q12 8.2 23.3 14.6Q12 11.4 0.7 14.6Z"
        fill={color ? color : `url(#${sheenGradId})`}
      />
    </svg>
  );
}

export { GabviaSparkIcon as Sparkles };
export default GabviaSparkIcon;
