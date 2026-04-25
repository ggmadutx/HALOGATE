import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface PageTransitionProps {
  children: React.ReactNode;
}

type Portal = "admin" | "partner" | "main";

const PUBLIC_PARTNER_PATHS = ["/partners/apply", "/partners/showcase", "/partner-program"];

function getPortal(pathname: string): Portal {
  if (pathname.startsWith("/halogate-admin") || pathname.startsWith("/admin")) {
    return "admin";
  }
  if (
    pathname.startsWith("/partners") &&
    !PUBLIC_PARTNER_PATHS.some((p) => pathname.startsWith(p))
  ) {
    return "partner";
  }
  return "main";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const GATE_DURATION_MS = 500;
const CONTENT_REVEAL_MS = 250;
const GATE_DURATION_S = GATE_DURATION_MS / 1000;

export function PageTransition({ children }: PageTransitionProps) {
  const [location] = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showContent, setShowContent] = useState(true);
  const previousLocation = useRef(location);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      previousLocation.current = location;
      return;
    }

    if (location === previousLocation.current) return;

    const fromPortal = getPortal(previousLocation.current);
    const toPortal = getPortal(location);
    previousLocation.current = location;

    // Only fire the brand "gate" transition on cross-portal jumps
    // (e.g., main app → platform admin). Skip for all in-portal navigation
    // and when the user prefers reduced motion. Internal route changes get
    // an instant swap so the app feels responsive.
    if (fromPortal === toPortal || prefersReducedMotion()) {
      // Reset transition state in case a previous cross-portal animation was
      // interrupted by this in-portal navigation. Without this, prior cleanup
      // would clear the timers and leave isTransitioning=true / showContent=false.
      setIsTransitioning(false);
      setShowContent(true);
      return;
    }

    setIsTransitioning(true);
    setShowContent(false);

    const showContentTimer = setTimeout(() => {
      setShowContent(true);
    }, CONTENT_REVEAL_MS);

    const hideTransitionTimer = setTimeout(() => {
      setIsTransitioning(false);
    }, GATE_DURATION_MS);

    return () => {
      clearTimeout(showContentTimer);
      clearTimeout(hideTransitionTimer);
    };
  }, [location]);

  return (
    <>
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            data-testid="page-transition-gate"
          >
            {/* Left Gate */}
            <motion.div
              className="absolute top-0 left-0 h-full w-1/2"
              style={{ backgroundColor: "hsl(216 65% 8%)" }}
              initial={{ x: "-100%" }}
              animate={{ x: ["-100%", "0%", "0%", "-100%"] }}
              transition={{
                duration: GATE_DURATION_S,
                times: [0, 0.3, 0.7, 1],
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <div className="absolute inset-0 flex justify-end overflow-hidden">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="h-full w-1"
                    style={{
                      backgroundColor: "rgba(100,255,218,0.1)",
                      marginLeft: `${i * 12}%`,
                    }}
                  />
                ))}
              </div>
              <div
                className="absolute top-0 right-0 h-full w-1"
                style={{ backgroundColor: "rgba(100,255,218,0.3)" }}
              />
            </motion.div>

            {/* Right Gate */}
            <motion.div
              className="absolute top-0 right-0 h-full w-1/2"
              style={{ backgroundColor: "hsl(216 65% 8%)" }}
              initial={{ x: "100%" }}
              animate={{ x: ["100%", "0%", "0%", "100%"] }}
              transition={{
                duration: GATE_DURATION_S,
                times: [0, 0.3, 0.7, 1],
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <div className="absolute inset-0 flex overflow-hidden">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="h-full w-1"
                    style={{
                      backgroundColor: "rgba(100,255,218,0.1)",
                      marginRight: `${i * 12}%`,
                    }}
                  />
                ))}
              </div>
              <div
                className="absolute top-0 left-0 h-full w-1"
                style={{ backgroundColor: "rgba(100,255,218,0.3)" }}
              />
            </motion.div>

            {/* Center Logo */}
            <motion.div
              className="relative z-10 flex flex-col items-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.8, 1, 1, 0.8], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: GATE_DURATION_S,
                times: [0, 0.3, 0.7, 1],
                ease: "easeInOut",
              }}
            >
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-xl blur-xl"
                  style={{ backgroundColor: "rgba(100,255,218,0.3)" }}
                />
                <img
                  src={halogateLogoUrl}
                  alt="Griot"
                  className="relative h-16 w-16 rounded-xl object-cover"
                  style={{ boxShadow: "0 0 40px rgba(100,255,218,0.4)" }}
                />
              </div>
            </motion.div>

            {/* Corner accents */}
            <motion.div
              className="absolute top-6 left-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: GATE_DURATION_S, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-12 h-px" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-px h-12" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>

            <motion.div
              className="absolute top-6 right-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: GATE_DURATION_S, times: [0, 0.3, 0.7, 1] }}
            >
              <div
                className="w-12 h-px ml-auto"
                style={{ backgroundColor: "rgba(100,255,218,0.5)" }}
              />
              <div
                className="w-px h-12 ml-auto"
                style={{ backgroundColor: "rgba(100,255,218,0.5)" }}
              />
            </motion.div>

            <motion.div
              className="absolute bottom-6 left-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: GATE_DURATION_S, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-px h-12" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-12 h-px" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>

            <motion.div
              className="absolute bottom-6 right-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: GATE_DURATION_S, times: [0, 0.3, 0.7, 1] }}
            >
              <div
                className="w-px h-12 ml-auto"
                style={{ backgroundColor: "rgba(100,255,218,0.5)" }}
              />
              <div
                className="w-12 h-px ml-auto"
                style={{ backgroundColor: "rgba(100,255,218,0.5)" }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: showContent ? 1 : 0 }}
        transition={{ duration: 0.15 }}
      >
        {children}
      </motion.div>
    </>
  );
}
