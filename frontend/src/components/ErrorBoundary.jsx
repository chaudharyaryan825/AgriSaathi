import { Component } from "react";
import i18n from "../i18n";

/** Plain full-screen message with one action, used for crashes and for "server unreachable". */
export function ProblemScreen({ title, message, actionLabel, onAction }) {
  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-6" role="alert">
      <div className="max-w-md w-full bg-white/90 border border-slate-200 rounded-3xl shadow-sm p-7 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600 mt-3">{message}</p>
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-emerald-600 text-white font-semibold hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

/**
 * Catches render errors anywhere below it. Without this, one bad value from the API
 * turns the whole app into a blank white page with no way back.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("AgriSaathi crashed:", error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <ProblemScreen
          title={i18n.t("Something went wrong")}
          message={i18n.t("This page could not be shown. Your saved data is safe. Reload to try again.")}
          actionLabel={i18n.t("Reload")}
          onAction={() => window.location.assign("/")}
        />
      );
    }
    return this.props.children;
  }
}
