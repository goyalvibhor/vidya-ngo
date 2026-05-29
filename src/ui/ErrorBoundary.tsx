import React from 'react'

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  reset = () => this.setState({ hasError: false })

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-8 text-center">
          <span className="text-5xl">⚠️</span>
          <p className="text-lg font-strong text-primary">Something went wrong.</p>
          <button
            className="min-h-touch px-8 py-3 bg-accent text-white rounded-xl text-lg font-strong active:scale-95 transition-transform"
            onClick={this.reset}
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
