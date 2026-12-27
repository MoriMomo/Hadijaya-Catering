import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({
            error: error,
            errorInfo: errorInfo
        });

        // Log to console in development
        if (import.meta.env.DEV) {
            console.error('🔴 Error Boundary Caught:', error, errorInfo);
        }

        // In production, you could send this to an error tracking service like Sentry
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="mx-auto flex min-h-screen max-w-lg flex-col items-start justify-center px-6 font-sans">
                    <h1 className="text-3xl font-medium">Halaman ini bermasalah</h1>
                    <p className="mt-3 leading-7 text-ink-2">Muat ulang halaman. Jika masih terjadi, kembali ke beranda atau hubungi kami lewat WhatsApp.</p>
                    {import.meta.env.DEV && this.state.error && (
                        <pre className="mt-6 max-h-60 w-full overflow-auto rounded-lg bg-raised p-4 text-xs">
                            {this.state.error.toString()}
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">Muat ulang</button>
                        <a href="/" className="btn btn-secondary">Ke beranda</a>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
