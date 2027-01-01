import React from "react";
import { logError } from "@/game/errorLog";

type Props = { children: React.ReactNode };

type State = { hasError: boolean; error?: Error };

/** Global React error boundary for the yard.
 * Catches render failures so the page never white-screens.
 * Logs the defect with stack and context; offers a clean reload.
 */
export class GameErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logError(error, `react.boundary:${info.componentStack?.slice(0, 200) ?? ""}`);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="pc-gate">
          <article className="pc-card">
            <p className="pc-kicker">XDruid I · Alpha</p>
            <h1>The yard hit a snag.</h1>
            <p>
              A rendering error occurred. The homestead remains on this device. Reload to try again.
              The structured error log captured the stack and a state snapshot.
            </p>
            <button type="button" onClick={() => window.location.reload()}>
              Reload the yard
            </button>
            <p className="pc-fine">Failures stay informative. Nothing reaches the player as a blank page.</p>
          </article>
        </main>
      );
    }
    return this.props.children;
  }
}
