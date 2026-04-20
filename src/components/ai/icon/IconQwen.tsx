import * as React from "react";

interface QwenLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

const QwenLogo = ({
  size = 24,
  className = "",
  ...props
}: QwenLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Qwen Logo"
      {...props}
    >
      <title>通义千问</title>
      <defs>
        <linearGradient id="qwenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#qwenGradient)" />
      <path
        d="M7 8h2v8H7V8zm4 0h2l4 5.5V8h2v8h-2l-4-5.5V16h-2V8z"
        fill="white"
      />
    </svg>
  );
};

export default QwenLogo;
