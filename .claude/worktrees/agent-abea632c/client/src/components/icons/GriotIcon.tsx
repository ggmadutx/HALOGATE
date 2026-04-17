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
          "M10 0h4v24h-4z",
          "M0 10h24v4H0z",
          "M3 2h7v2H3z",
          "M3 6h7v2H3z",
          "M14 2h7v2h-7z",
          "M14 6h7v2h-7z",
          "M3 16h7v2H3z",
          "M3 20h7v2H3z",
          "M14 16h7v2h-7z",
          "M14 20h7v2h-7z",
          "M2 3h2v7H2z",
          "M6 3h2v7H6z",
          "M2 14h2v7H2z",
          "M6 14h2v7H6z",
          "M16 3h2v7h-2z",
          "M20 3h2v7h-2z",
          "M16 14h2v7h-2z",
          "M20 14h2v7h-2z",
        ].join(" ")}
      />
    </svg>
  );
}

export default GriotIcon;
