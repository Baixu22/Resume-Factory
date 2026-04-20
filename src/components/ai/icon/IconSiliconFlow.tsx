import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconSiliconFlow = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>SiliconFlow</title>
    <path d="M3 8c5 0 5 8 10 8s5-8 10-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M3 14c5 0 5-6 10-6s5 6 10 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".5" />
    <circle cx="3" cy="8" r="1.5" fill="currentColor" />
    <circle cx="21" cy="8" r="1.5" fill="currentColor" />
  </svg>
);
export default IconSiliconFlow;
