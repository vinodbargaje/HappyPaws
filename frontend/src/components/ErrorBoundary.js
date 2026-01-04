import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Ignore MetaMask and other browser extension errors
    if (error?.message?.includes('MetaMask') || 
        error?.message?.includes('chrome-extension') ||
        error?.message?.includes('ethereum')) {
      return { hasError: false };
    }
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Ignore browser extension errors
    if (error?.message?.includes('MetaMask') || 
        error?.message?.includes('chrome-extension') ||
        error?.message?.includes('ethereum')) {
      console.warn('Browser extension error ignored:', error.message);
      return;
    }
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
          <div className="text-center p-8">
            <h1 className="text-3xl font-fredoka font-bold text-foreground mb-4">
              Something went wrong
            </h1>
            <p className="text-muted-foreground mb-6">
              Please refresh the page to try again
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-primary text-white rounded-full font-bold hover:opacity-90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
