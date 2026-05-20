'use client';
import { Component } from 'react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';
import Button from '../ui/Button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service natively (e.g Sentry)
    console.error("Global Error Caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-lg w-full text-center">
             <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
             </div>
             
             <h1 className="text-3xl font-black text-gray-900 mb-3">Something went wrong</h1>
             <p className="text-gray-500 mb-8 max-w-md mx-auto">
               We encountered an unexpected error while rendering this page. Our team has been notified.
             </p>
             
             <div className="bg-gray-100 p-4 rounded-xl text-left border border-gray-200 overflow-x-auto mb-8">
               <code className="text-xs text-red-600 font-mono break-words block whitespace-pre-wrap">
                 {this.state.error?.toString()}
               </code>
             </div>
             
             <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 justify-center">
                <Button 
                  onClick={() => window.location.reload()} 
                  leftIcon={<RefreshCcw className="w-4 h-4" />}
                >
                  Reload Page
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/'}
                  leftIcon={<Home className="w-4 h-4" />}
                >
                  Return Home
                </Button>
             </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
