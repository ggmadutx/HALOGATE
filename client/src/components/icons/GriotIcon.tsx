import { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * GriotIcon - An Adinkra-inspired geometric logo for the Griot Assistant.
 * Based on the "Mate Masie" symbol, representing wisdom, knowledge, and prudence.
 * This symbol signifies the "System of Record" - the ability to hear, understand, and remember.
 */
export function GriotIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-primary", className)}
      {...props}
    >
      {/* Outer Circle Container */}
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.2" />
      
      {/* Mate Masie Geometric Construction */}
      {/* Top Circle */}
      <circle cx="12" cy="8.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Bottom Circle */}
      <circle cx="12" cy="15.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Left Circle */}
      <circle cx="8.5" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Right Circle */}
      <circle cx="15.5" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      
      {/* Central Connector Dot */}
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      
      {/* Subtle Interweaving Lines (Representing the "Story" or "Thread") */}
      <path
        d="M12 6V11"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
      <path
        d="M12 13V18"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
      <path
        d="M6 12H11"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
      <path
        d="M13 12H18"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

export default GriotIcon;
