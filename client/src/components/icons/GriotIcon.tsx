import { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * GriotIcon — The Adinkra symbol "Nea Onnim No Sua A, Ohu"
 *
 * From the Akan people of Ghana. Translates to:
 * "He who does not know can learn."
 *
 * A symbol of knowledge, lifelong learning, and the humility to grow.
 * Two interlocking combs form a cross — representing the quest for
 * understanding from every direction.
 *
 * This is Griot's mark: the guide who helps you learn what you
 * don't yet know.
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
      aria-label="Nea Onnim — He who does not know can learn"
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="nonzero"
        d={[
          "M10 2h4v20h-4z",
          "M2 10h20v4H2z",
          "M7 4h3v2H7z",
          "M14 4h3v2h-3z",
          "M7 7h3v2H7z",
          "M14 7h3v2h-3z",
          "M7 15h3v2H7z",
          "M14 15h3v2h-3z",
          "M7 18h3v2H7z",
          "M14 18h3v2h-3z",
          "M4 7h2v3H4z",
          "M4 14h2v3H4z",
          "M7 7h2v3H7z",
          "M7 14h2v3H7z",
          "M15 7h2v3h-2z",
          "M15 14h2v3h-2z",
          "M18 7h2v3h-2z",
          "M18 14h2v3h-2z",
        ].join(" ")}
      />
    </svg>
  );
}

export default GriotIcon;
