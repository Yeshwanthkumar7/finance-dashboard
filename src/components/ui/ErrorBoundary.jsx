import { Component } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60dvh] flex items-center justify-center p-6">
          <div className="glass-card rounded-2xl max-w-md w-full p-6 text-center space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Something went wrong rendering this view
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {this.state.error?.message || 'An unexpected UI error occurred.'}
            </p>
            <Button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.assign('/');
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Dashboard</span>
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
