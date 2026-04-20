import * as React from "react";

interface ErnieLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

const ErnieLogo = ({
  size = 24,
  className = "",
  ...props
}: ErnieLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ERNIE Logo"
      {...props}
    >
      <title>文心一言</title>
      <defs>
        <linearGradient id="ernieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#ernieGradient)" />
      <path
        d="M8 7h8v2H8V7zm0 4h8v2H8v-2zm0 4h5v2H8v-2z"
        fill="white"
      />
    </svg>
  );
};

export default ErnieLogo;
