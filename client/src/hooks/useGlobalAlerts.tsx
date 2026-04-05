import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";

type AlertPriority = "polite" | "assertive";

interface QueuedAlert {
  id: string;
  message: string;
  priority: AlertPriority;
  timestamp: number;
}

interface GlobalAlertContextType {
  announce: (message: string, priority?: AlertPriority) => void;
  clearAlerts: () => void;
}

const GlobalAlertContext = createContext<GlobalAlertContextType | undefined>(undefined);

/**
 * GlobalAlertProvider: Centralized ARIA-live orchestration.
 * Implements WCAG 2.2 compliant dynamic announcements for screen readers.
 * Prevents "alert collision" by queuing messages and ensuring critical 
 * security breaches (assertive) take precedence.
 */
export function GlobalAlertProvider({ children }: { children: React.ReactNode }) {
  const [activePolite, setActivePolite] = useState<string>("");
  const [activeAssertive, setActiveAssertive] = useState<string>("");
  const queenRef = useRef<QueuedAlert[]>([]);
  const isProcessingRef = useRef(false);

  const processQueue = useCallback(() => {
    if (isProcessingRef.current || queenRef.current.length === 0) return;

    isProcessingRef.current = true;
    const nextAlert = queenRef.current.shift()!;

    if (nextAlert.priority === "assertive") {
      // Assertive updates immediately interrupt
      setActiveAssertive(nextAlert.message);
      // Reset assertive after a delay to allow for the next interruption
      setTimeout(() => {
        setActiveAssertive("");
        isProcessingRef.current = false;
        processQueue();
      }, 3000);
    } else {
      // Polite updates wait for a natural pause
      setActivePolite(nextAlert.message);
      // Wait for the message to be likely read before clearing
      setTimeout(() => {
        setActivePolite("");
        isProcessingRef.current = false;
        processQueue();
      }, 5000);
    }
  }, []);

  const announce = useCallback((message: string, priority: AlertPriority = "polite") => {
    const id = Math.random().toString(36).substring(2, 9);
    const newAlert: QueuedAlert = { id, message, priority, timestamp: Date.now() };
    
    if (priority === "assertive") {
      // Put assertive alerts at the front of the queue
      queenRef.current.unshift(newAlert);
    } else {
      queenRef.current.push(newAlert);
    }

    processQueue();
  }, [processQueue]);

  const clearAlerts = useCallback(() => {
    queenRef.current = [];
    setActivePolite("");
    setActiveAssertive("");
  }, []);

  return (
    <GlobalAlertContext.Provider value={{ announce, clearAlerts }}>
      {children}
      {/* Hidden ARIA-live regions for global orchestration */}
      <div 
        className="sr-only" 
        aria-live="polite" 
        aria-atomic="true"
        data-testid="aria-live-polite"
      >
        {activePolite}
      </div>
      <div 
        className="sr-only" 
        role="alert" 
        aria-live="assertive" 
        aria-atomic="true"
        data-testid="aria-live-assertive"
      >
        {activeAssertive}
      </div>
    </GlobalAlertContext.Provider>
  );
}

export function useGlobalAlerts() {
  const context = useContext(GlobalAlertContext);
  if (context === undefined) {
    throw new Error("useGlobalAlerts must be used within a GlobalAlertProvider");
  }
  return context;
}
