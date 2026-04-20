import * as React from "react";
interface Props extends React.SVGProps<SVGSVGElement> { size?: number; className?: string; }
const IconHunyuan = ({ size = 24, className = "", ...props }: Props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <title>Hunyuan</title>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <path d="M12 3C12 3 7 7 7 12s5 9 5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M12 3C12 3 17 7 17 12s-5 9-5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".5" />
  </svg>
);
export default IconHunyuan;
