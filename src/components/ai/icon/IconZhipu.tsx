import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconZhipu = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>Zhipu AI</title>
    <rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" opacity=".12" />
    <path d="M7 8h10L7 16h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export default IconZhipu;
