import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconMoonshot = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>Moonshot AI</title>
    <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.91-.1-1.36A6 6 0 0 1 12 9a6 6 0 0 1-2.64-11.36A9.04 9.04 0 0 0 12 3z" fill="currentColor" />
    <path d="M20 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" fill="currentColor" opacity=".5" />
  </svg>
);
export default IconMoonshot;
