import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('[app]', error, info?.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="crash">
          <h1>Ada yang rusak di sini</h1>
          <p>Jangan panik, ini cuma tampilan. Coba muat ulang halamannya.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Muat ulang
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
