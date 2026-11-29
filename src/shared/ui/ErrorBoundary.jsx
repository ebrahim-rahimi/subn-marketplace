import { Component } from 'react'

export class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="emp" role="alert">
        <h2>Something went wrong</h2>
        <p>Reload the page. If it keeps happening, your saved data may be damaged.</p>
        <button className="btn" onClick={() => location.reload()}>
          Reload page
        </button>
      </div>
    )
  }
}
