import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconGroq = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>Groq</title>
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 4a6 6 0 0 1 4.9 9.4H13V13h3.4A3.98 3.98 0 0 0 12 8a4 4 0 0 0-4 4 4 4 0 0 0 4 4h.5v2H12a6 6 0 0 1 0-12z" fill="currentColor" />
  </svg>
);
export default IconGroq;
