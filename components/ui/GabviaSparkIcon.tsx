import React, { useId } from "react";

export interface GabviaSparkIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  className?: string;
}

/**
 * Redesigned Gabvia Signature Spark Icon:
 * Fuses a luminous faceted 4-point star with Gabvia's signature sweeping
 * horizon bridge arc and a delicate orbiting glint—crisp at every size.
 */
export function GabviaSparkIcon({
  size = 16,
  color,
  className,
  ...rest
}: GabviaSparkIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mainGradId = `gabviaWebSparkMain_${uid}`;
  const arcGradId = `gabviaWebSparkArc_${uid}`;

  const primaryStart = color || "#0066FF";
  const primaryMid = color ? color : "#0EA5E9";
  const primaryEnd = "#00F0FF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...rest}
    >
      <defs>
        <linearGradient
          id={mainGradId}
          x1="4"
          y1="21"
          x2="20"
          y2="3"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={primaryStart} />
          <stop offset="55%" stopColor={primaryMid} />
          <stop offset="100%" stopColor={primaryEnd} />
        </linearGradient>
        <linearGradient
          id={arcGradId}
          x1="1.5"
          y1="15"
          x2="22.5"
          y2="11"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={primaryStart} stopOpacity="0.95" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor={primaryEnd} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Main Luminous Faceted Gabvia Star */}
      <path
        d="M11.2 2.4C11.9 7.1 14.3 9.5 19 10.2C14.3 10.9 11.9 13.3 11.2 18C10.5 13.3 8.1 10.9 3.4 10.2C8.1 9.5 10.5 7.1 11.2 2.4Z"
        fill={`url(#${mainGradId})`}
      />

      {/* Inner Highlight Diamond Core for jewel-like depth */}
      <path
        d="M11.2 6.8C11.6 8.8 12.6 9.8 14.6 10.2C12.6 10.6 11.6 11.6 11.2 13.6C10.8 11.6 9.8 10.6 7.8 10.2C9.8 9.8 10.8 8.8 11.2 6.8Z"
        fill="#FFFFFF"
        fillOpacity={0.35}
      />

      {/* Signature Gabvia Horizon Bridge Arc sweeping beneath/across */}
      <path
        d="M2.2 18.6C6.9 14.9 15.6 14.5 21.8 17.8C16.2 16.2 7.8 16.5 2.2 18.6Z"
        fill={`url(#${arcGradId})`}
      />

      {/* Satellite Accent Spark (top-right) */}
      <path
        d="M19.2 3.2C19.5 4.8 20.3 5.6 21.9 5.9C20.3 6.2 19.5 7 19.2 8.6C18.9 7 18.1 6.2 16.5 5.9C18.1 5.6 18.9 4.8 19.2 3.2Z"
        fill={`url(#${mainGradId})`}
      />

      {/* Delicate floating dot accent (bottom-left) */}
      <circle cx="4.8" cy="19.6" r="1.15" fill={`url(#${mainGradId})`} opacity={0.9} />
    </svg>
  );
}

export { GabviaSparkIcon as Sparkles };
export default GabviaSparkIcon;
