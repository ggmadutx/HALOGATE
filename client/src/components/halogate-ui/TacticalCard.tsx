import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TacticalCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  glow?: boolean;
  density?: "compact" | "normal" | "spacious";
}

export function TacticalCard({
  className,
  glass = true,
  glow = false,
  density = "normal",
  children,
  ...props
}: TacticalCardProps) {
  const paddingMap = {
    compact: "p-3",
    normal: "p-6",
    spacious: "p-8",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative overflow-hidden rounded-xl transition-all duration-300",
        glass ? "glass-spatial" : "bg-card border border-border/50",
        glow && "shadow-[0_0_20px_rgba(16,185,129,0.05)] border-emerald-500/20",
        paddingMap[density],
        className,
      )}
      {...(props as any)}
    >
      {glow && (
        <div className="absolute top-0 right-0 p-1">
          <div className="h-1 w-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export function TacticalHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-1.5 mb-4", className)} {...props} />;
}

export function TacticalTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-sm font-semibold tracking-tight uppercase font-display text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function TacticalDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "text-[11px] font-mono text-muted-foreground/50 uppercase tracking-widest",
        className,
      )}
      {...props}
    />
  );
}

export function TacticalContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("text-sm", className)} {...props} />;
}

export function TacticalFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center pt-4 mt-4 border-t border-border/50", className)}
      {...props}
    />
  );
}
