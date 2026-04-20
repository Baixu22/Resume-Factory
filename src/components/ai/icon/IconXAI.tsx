import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconXAI = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>xAI</title>
    <path d="M4 4L20 20M20 4L4 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
  </svg>
);
export default IconXAI;
