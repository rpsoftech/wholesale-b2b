import { Component } from "react";

/**
 * App-wide error boundary. Catches render/lifecycle errors thrown by any
 * descendant so a single broken component can never blank-screen the whole
 * site. Shows a calm, RP GOLD-branded fallback with recovery actions.
 *
 * Usage:
 *  - Top-level (catastrophic catch) wrapped around the whole app in main.jsx.
 *  - Route-level: keyed to the pathname in App.jsx so navigating to another
 *    page automatically remounts the boundary and clears the error.
 *
 * Note: error boundaries only catch errors during rendering, in lifecycle
 * methods, and in constructors of the tree below them — NOT errors inside
 * event handlers or async code (those are handled with try/catch + toasts).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReload = this.handleReload.bind(this);
    this.handleHome = this.handleHome.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Surface to the console (and any error-tracking hooked into it) so the
    // failure isn't swallowed silently.
    // eslint-disable-next-line no-console
    console.error("[ErrorBoundary] Uncaught render error:", error, info);
  }

  handleReload() {
    window.location.reload();
  }

  handleHome() {
    // Hard navigation guarantees a clean tree even if routing itself broke.
    window.location.assign("/");
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#faf8f2] px-6 py-16">
        {/* Soft top-light gold wash + faint dotted texture for depth */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-gradient-to-b from-amber-100/50 to-transparent" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(180,140,40,0.07) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative w-full max-w-lg">
          {/* Brand wordmark */}
          <div className="mb-10 text-center">
            <span className="marcellus text-2xl tracking-wide text-slate-900">
              RP <span className="text-amber-600">GOLD</span>
            </span>
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-amber-200/60 bg-white/85 shadow-[0_30px_80px_-30px_rgba(120,90,20,0.35)] backdrop-blur-xl">
            {/* Gold hairline accent at the top edge */}
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

            <div className="px-8 py-12 text-center sm:px-12">
              {/* Icon with concentric gold rings */}
              <div className="relative mx-auto mb-8 flex h-20 w-20 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-amber-400/10" />
                <span className="absolute inset-2 rounded-full bg-amber-400/15" />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/30">
                  <svg
                    className="h-6 w-6 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </span>
              </div>

              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-700">
                Unexpected Error
              </p>
              <h1 className="mt-3 marcellus text-[28px] leading-tight text-slate-900 sm:text-[32px]">
                Something needs our attention
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-[14px] leading-relaxed text-slate-500">
                This page ran into a problem while loading. Nothing you've done
                is lost — try reloading, or head back home and we'll get you
                going again.
              </p>

              {import.meta.env.DEV && this.state.error && (
                <details className="mt-6 text-left">
                  <summary className="cursor-pointer select-none text-[12px] font-medium text-slate-400 transition-colors hover:text-amber-700">
                    Technical details (development only)
                  </summary>
                  <pre className="mt-3 max-h-44 overflow-auto rounded-xl bg-slate-900 p-4 text-[11px] leading-relaxed text-amber-100/90">
                    {String(this.state.error?.stack || this.state.error)}
                  </pre>
                </details>
              )}

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-8 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45 active:scale-[0.98]"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  Reload page
                </button>
                <button
                  type="button"
                  onClick={this.handleHome}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:border-amber-200 hover:bg-amber-50/50 active:scale-[0.98]"
                >
                  Go to home
                </button>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-[12px] text-slate-400">
            Still stuck? Reach our trade desk on WhatsApp and we'll help right
            away.
          </p>
        </div>
      </div>
    );
  }
}
