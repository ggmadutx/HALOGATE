import { Fragment } from "react";
import { useLocation, Link } from "wouter";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Home } from "lucide-react";
import { featureRegistry } from "@/lib/featureRegistry";

interface BreadcrumbSegment {
  label: string;
  href: string;
  icon?: React.ComponentType<any>;
}

interface PageBreadcrumbProps {
  /**
   * Custom breadcrumb segments (overrides auto-generation)
   */
  segments?: BreadcrumbSegment[];

  /**
   * Show home icon as first item
   */
  showHome?: boolean;

  /**
   * Custom home path
   */
  homePath?: string;

  /**
   * Additional class name
   */
  className?: string;
}

/**
 * Auto-generating breadcrumb component
 *
 * Automatically generates breadcrumbs from the current route path by:
 * 1. Splitting path into segments
 * 2. Looking up features in featureRegistry
 * 3. Using feature titles or formatted path segments
 *
 * Usage:
 * <PageBreadcrumb /> // Auto-generates from current route
 * <PageBreadcrumb showHome={false} /> // Without home link
 * <PageBreadcrumb segments={[...]} /> // Custom segments
 */
export function PageBreadcrumb({
  segments: customSegments,
  showHome = true,
  homePath = "/lifecycle",
  className,
}: PageBreadcrumbProps) {
  const [location] = useLocation();

  // Generate segments from current path if not provided
  const segments = customSegments || generateSegmentsFromPath(location);

  // Don't show breadcrumbs on home page
  if (location === "/" || location === homePath) {
    return null;
  }

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {showHome && (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={homePath}>
                  <Home className="h-4 w-4" />
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {segments.length > 0 && <BreadcrumbSeparator />}
          </>
        )}

        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const SegmentIcon = segment.icon;

          return (
            <Fragment key={segment.href}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="flex items-center gap-2">
                    {SegmentIcon && <SegmentIcon className="h-4 w-4" />}
                    {segment.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={segment.href} className="flex items-center gap-2">
                      {SegmentIcon && <SegmentIcon className="h-4 w-4" />}
                      {segment.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/**
 * Generate breadcrumb segments from URL path
 */
function generateSegmentsFromPath(path: string): BreadcrumbSegment[] {
  const segments: BreadcrumbSegment[] = [];

  // Remove leading/trailing slashes and split
  const parts = path.replace(/^\/|\/$/g, "").split("/");

  // Build cumulative path for each segment
  let cumulativePath = "";

  parts.forEach((part, index) => {
    cumulativePath += `/${part}`;

    // Try to find feature in registry
    const feature = featureRegistry.find((f) => f.url === cumulativePath);

    if (feature) {
      segments.push({
        label: feature.shortTitle || feature.title,
        href: cumulativePath,
        icon: feature.icon,
      });
    } else {
      // Format path segment as human-readable label
      const label = formatPathSegment(part);
      segments.push({
        label,
        href: cumulativePath,
      });
    }
  });

  return segments;
}

/**
 * Format path segment as human-readable label
 */
function formatPathSegment(segment: string): string {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Helper function to create custom breadcrumb segments
 */
export function createBreadcrumb(
  label: string,
  href: string,
  icon?: React.ComponentType<any>,
): BreadcrumbSegment {
  return { label, href, icon };
}

/**
 * Predefined breadcrumb templates for common patterns
 */
export const breadcrumbTemplates = {
  // Audit-related pages
  audit: (currentPage: string) => [
    createBreadcrumb("Governance", "/audit-center"),
    createBreadcrumb(currentPage, "#"),
  ],

  // Compliance program pages
  program: (currentPage: string) => [
    createBreadcrumb("Program", "/comprehensive-program"),
    createBreadcrumb(currentPage, "#"),
  ],

  // Settings pages
  settings: (currentPage: string) => [
    createBreadcrumb("Settings", "/settings"),
    createBreadcrumb(currentPage, "#"),
  ],

  // Admin pages
  admin: (currentPage: string) => [
    createBreadcrumb("Admin", "/halogate-admin"),
    createBreadcrumb(currentPage, "#"),
  ],

  // Partner portal pages
  partner: (currentPage: string) => [
    createBreadcrumb("Partner Portal", "/partners/portal"),
    createBreadcrumb(currentPage, "#"),
  ],
};
