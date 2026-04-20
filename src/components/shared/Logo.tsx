import React from "react";

interface LogoProps {
  size?: number;
  className?: string;
  onClick?: () => void;
}

const Logo: React.FC<LogoProps> = ({
  size = 60,
  className = "",
  onClick,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "inherit" }}
    >
      {/* Magic wand body */}
      <path d="M14 46L38 22" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/>
      {/* Wand tip */}
      <circle cx="40" cy="20" r="3" fill="currentColor" opacity="0.9"/>
      {/* Sparkle 1 - top */}
      <path d="M40 8L41.5 14L48 15.5L41.5 17L40 23L38.5 17L32 15.5L38.5 14Z" fill="currentColor"/>
      {/* Sparkle 2 - right */}
      <path d="M50 12L51 16L55 17L51 18L50 22L49 18L45 17L49 16Z" fill="currentColor" opacity="0.7"/>
      {/* Sparkle 3 - small */}
      <circle cx="34" cy="10" r="1.5" fill="currentColor" opacity="0.5"/>
      {/* Sparkle 4 - tiny */}
      <circle cx="48" cy="24" r="1" fill="currentColor" opacity="0.4"/>
    </svg>
  );
};

export default Logo;
