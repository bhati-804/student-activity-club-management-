import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          background: 'var(--bg-primary)',
          color: 'var(--text-primary)',
        }}>
          <div className="card" style={{ maxWidth: 520, padding: 24 }}>
            <h1 style={{ fontSize: '1.25rem', marginBottom: 10 }}>Something went wrong</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              The page could not render. Refresh the page and try again.
            </p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Refresh
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
