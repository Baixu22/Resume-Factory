import * as React from "react";

interface MistralLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

const MistralLogo = ({
  size = 24,
  className = "",
  ...props
}: MistralLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mistral Logo"
      {...props}
    >
      <title>Mistral AI</title>
      <path
        d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4z"
        fill="currentColor"
      />
    </svg>
  );
};

export default MistralLogo;
