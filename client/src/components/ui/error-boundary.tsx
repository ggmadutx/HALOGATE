import React, { Component, ErrorInfo, ReactNode } from "react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ShieldAlert, RefreshCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class SimpleErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // In production, we would log this to an error reporting service
    // but we'll strip the logs for now as per the production cleanse
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center min-h-[400px] p-6 w-full h-full">
          <Alert
            variant="destructive"
            className="max-w-xl border-red-500/50 bg-red-50/50 dark:bg-red-950/20"
          >
            <ShieldAlert className="h-5 w-5" />
            <AlertTitle className="text-lg font-semibold">System Status Alert</AlertTitle>
            <AlertDescription className="mt-2 space-y-4">
              <p>
                A component has encountered an unexpected state. The Hardened Data Layer (RLS/BYOK)
                remains secure.
              </p>
              <div className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={this.handleReset}
                  className="bg-background hover:bg-muted"
                >
                  <RefreshCcw className="h-4 w-4 mr-2" />
                  Restore Session
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      );
    }

    return this.props.children;
  }
}
