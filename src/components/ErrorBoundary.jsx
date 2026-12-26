import { Component } from "react";
import { Link } from "react-router-dom";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    try {
      const record = { message: String(error?.message || error), stack: error?.stack, componentStack: info?.componentStack, at: new Date().toISOString() };
      const list = JSON.parse(localStorage.getItem("redline.errors.v1") || "[]");
      list.unshift(record);
      localStorage.setItem("redline.errors.v1", JSON.stringify(list.slice(0, 20)));
    } catch {
      // Storage may be blocked; ignore.
    }
    // eslint-disable-next-line no-console
    console.error("AISAT error boundary:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="page not-found">
          <div className="container not-found-inner">
            <span className="mono-label">SOMETHING WENT WRONG</span>
            <h1>The page hit an <em>unexpected error.</em></h1>
            <p>Your progress is saved on this device. Reload to continue, or go back to the dashboard.</p>
            <div className="not-found-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={this.handleReload}>Reload page</button>
              <Link className="btn btn-outline btn-lg" to="/">Back to dashboard</Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
