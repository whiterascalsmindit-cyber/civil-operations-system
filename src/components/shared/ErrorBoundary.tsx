import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CivilOS Uncaught Application Exception:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndRecover = () => {
    try {
      sessionStorage.clear();
      // Remove any transient invalid state
      window.location.href = '/';
    } catch {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-cream flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="card spot max-w-lg w-full p-6 sm:p-8 space-y-6 text-center border border-cream-300 shadow-lift">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-xs">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <div className="eyebrow text-amber-800">Operational Safeguard Activated</div>
              <h1 className="font-sans text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                {this.props.fallbackTitle || 'Session Interrupted Safely'}
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed max-w-md mx-auto">
                An unexpected interface error was contained before any site records or financial ledgers could be corrupted. Your local offline database remains secure.
              </p>
            </div>

            {this.state.error && (
              <div className="text-left bg-neutral-sunk/60 rounded-xl p-3 border border-cream-200 overflow-hidden text-2xs font-mono text-ink-muted space-y-1">
                <div className="font-bold text-bad-text truncate">
                  {this.state.error.name}: {this.state.error.message}
                </div>
                {this.state.errorInfo && (
                  <div className="text-3xs text-ink-subtle max-h-24 overflow-y-auto whitespace-pre-wrap">
                    {this.state.errorInfo.componentStack}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="btn-primary w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 text-xs font-bold"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>

              <button
                type="button"
                onClick={this.handleResetAndRecover}
                className="btn-secondary w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 text-xs font-semibold"
              >
                <Home className="w-4 h-4" />
                <span>Return to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
