import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[ERROR BOUNDARY] Caught rendering exception:", error, errorInfo);
  }

  handleRecover = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRecover) {
      this.props.onRecover();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0F1117] flex items-center justify-center p-6 text-white font-sans select-none">
          <div className="max-w-md w-full bg-[#1F222A] border border-[#2B2F38] rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500" />
            
            <div className="flex items-center gap-3 text-rose-500 mb-4">
              <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/20">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-white">Component Crash Intercepted</h1>
                <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider mt-0.5 block">Rendering Exception</span>
              </div>
            </div>
            
            <p className="text-xs text-[#9CA3AF] mb-6 leading-relaxed select-text">
              The application encountered a runtime interface drawing error. Your source code changes have been preserved in memory.
            </p>
            
            <div className="bg-[#0F1117] p-3.5 rounded-xl border border-[#2B2F38] text-[10px] font-mono text-rose-400 mb-6 overflow-x-auto max-h-32 select-text leading-relaxed">
              {this.state.error?.stack || this.state.error?.message || "Unknown rendering exception."}
            </div>
            
            <button
              onClick={this.handleRecover}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8] text-white rounded-xl text-xs font-bold shadow-lg shadow-[#3B82F6]/10 border border-[#3B82F6]/30 transition-all select-none"
            >
              <RefreshCw size={14} />
              <span>Recover Workspace View</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
