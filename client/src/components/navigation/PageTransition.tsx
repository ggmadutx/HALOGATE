import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import halogateLogoUrl from "@assets/7qQwQYGEnuKxqLTHcILN--1--l1erl_1768497256185.jpg";

interface PageTransitionProps {
  children: React.ReactNode;
}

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

    if (location !== previousLocation.current) {
      previousLocation.current = location;
      setIsTransitioning(true);
      setShowContent(false);

      const showContentTimer = setTimeout(() => {
        setShowContent(true);
      }, 800);

      const hideTransitionTimer = setTimeout(() => {
        setIsTransitioning(false);
      }, 1600);

      return () => {
        clearTimeout(showContentTimer);
        clearTimeout(hideTransitionTimer);
      };
    }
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
            transition={{ duration: 0.3 }}
          >
            {/* Left Gate */}
            <motion.div
              className="absolute top-0 left-0 h-full w-1/2"
              style={{ backgroundColor: "hsl(216 65% 8%)" }}
              initial={{ x: "-100%" }}
              animate={{ x: ["-100%", "0%", "0%", "-100%"] }}
              transition={{ 
                duration: 1.6, 
                times: [0, 0.3, 0.7, 1],
                ease: [0.4, 0, 0.2, 1] 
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
                duration: 1.6, 
                times: [0, 0.3, 0.7, 1],
                ease: [0.4, 0, 0.2, 1] 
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
                duration: 1.6, 
                times: [0, 0.3, 0.7, 1],
                ease: "easeInOut" 
              }}
            >
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-xl blur-xl"
                  style={{ backgroundColor: "rgba(100,255,218,0.3)" }}
                />
                <img
                  src={halogateLogoUrl}
                  alt="Halogate"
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
              transition={{ duration: 1.6, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-12 h-px" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-px h-12" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>

            <motion.div
              className="absolute top-6 right-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-12 h-px ml-auto" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-px h-12 ml-auto" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>

            <motion.div
              className="absolute bottom-6 left-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-px h-12" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-12 h-px" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>

            <motion.div
              className="absolute bottom-6 right-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.3, 0.7, 1] }}
            >
              <div className="w-px h-12 ml-auto" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
              <div className="w-12 h-px ml-auto" style={{ backgroundColor: "rgba(100,255,218,0.5)" }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: showContent ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </>
  );
}
