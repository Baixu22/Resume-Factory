import * as React from "react";

interface ClaudeLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

const ClaudeLogo = ({
  size = 24,
  className = "",
  ...props
}: ClaudeLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Claude Logo"
      {...props}
    >
      <title>Claude</title>
      <path
        d="M21.996 12.004c0 5.517-4.479 9.996-9.996 9.996S2.004 17.521 2.004 12.004 6.483 2.008 12 2.008s9.996 4.479 9.996 9.996zM12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.555 8.168c-.164-.098-.358-.148-.555-.148-.318 0-.612.118-.828.332l-2.172 2.168-2.172-2.168a1.176 1.176 0 00-.828-.332c-.197 0-.39.05-.555.148-.348.207-.555.586-.555.996v5.672c0 .41.207.789.555.996.164.098.358.148.555.148.318 0 .612-.118.828-.332l2.172-2.168 2.172 2.168c.216.214.51.332.828.332.197 0 .39-.05.555-.148.348-.207.555-.586.555-.996V9.164c0-.41-.207-.789-.555-.996z"
        fill="currentColor"
      />
    </svg>
  );
};

export default ClaudeLogo;
