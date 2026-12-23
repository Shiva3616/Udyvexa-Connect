import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('ErrorBoundary caught error:', error, info);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="status-page-wrap" role="alert">
          <div className="status-page-card">
            <div className="status-page-icon is-danger">
              <AlertTriangle size={26} />
            </div>
            <h2>Something went wrong</h2>
            <p>{this.state.message}</p>
            <div className="status-page-actions">
              <button type="button" className="primary-btn" onClick={this.handleRetry}>
                <RotateCcw size={15} />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => window.location.assign('/dashboard')}
              >
                Reload Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
