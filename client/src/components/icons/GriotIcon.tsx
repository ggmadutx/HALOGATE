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
          "M5 1h5v3H5z",
          "M14 1h5v3h-5z",
          "M5 6h5v3H5z",
          "M14 6h5v3h-5z",
          "M5 15h5v3H5z",
          "M14 15h5v3h-5z",
          "M5 20h5v3H5z",
          "M14 20h5v3h-5z",
          "M1 5h3v5H1z",
          "M1 14h3v5H1z",
          "M6 5h3v5H6z",
          "M6 14h3v5H6z",
          "M15 5h3v5h-3z",
          "M15 14h3v5h-3z",
          "M20 5h3v5h-3z",
          "M20 14h3v5h-3z",
        ].join(" ")}
      />
    </svg>
  );
}

export default GriotIcon;
