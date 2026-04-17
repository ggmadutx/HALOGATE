import * as React from "react";
import { useLocation } from "wouter";

/**
 * RouteAnnouncer provides a visually hidden aria-live region 
 * to announce page changes to screen reader users.
 */
export function RouteAnnouncer() {
  const [location] = useLocation();
  const [announcement, setAnnouncement] = React.useState("");
  const prevLocation = React.useRef(location);

  React.useEffect(() => {
    // Only announce if the location actually changed (ignore query updates if preferred)
    if (location !== prevLocation.current) {
      // Use document title as the announcement source, 
      // ensuring we capture the most accurate page name.
      // Small timeout to allow usePageTitle hook to update the title first.
      const timer = setTimeout(() => {
        const title = document.title.split(" | ")[0] || "New Page";
        setAnnouncement(`Navigated to ${title}`);
        prevLocation.current = location;
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [location]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      style={{
        position: "fixed",
        width: "1px",
        height: "1px",
        padding: "0",
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0, 0, 0, 0)",
        whiteSpace: "nowrap",
        border: "0",
      }}
    >
      {announcement}
    </div>
  );
}
