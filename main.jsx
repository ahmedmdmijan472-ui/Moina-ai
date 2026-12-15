import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error('MOiNA AI website render error:', error)
  }
  render() {
    if (this.state.failed) {
      return React.createElement('main', {
        style: {
          minHeight: '100vh', display: 'grid', placeContent: 'center',
          padding: '24px', textAlign: 'center',
          background: '#e9edf2', color: '#2b2f3a',
          fontFamily: 'system-ui, sans-serif'
        }
      },
        React.createElement('h1', null, 'MOiNA AI is temporarily unavailable'),
        React.createElement('p', null, 'A page error occurred. Please reload the website.'),
        React.createElement('button', {
          type: 'button',
          onClick: () => window.location.reload(),
          style: { padding: '12px 20px', border: 0, borderRadius: 12, cursor: 'pointer' }
        }, 'Reload website')
      )
    }
    return this.props.children
  }
}

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    React.createElement(AppErrorBoundary, null, React.createElement(App))
  )
} else {
  document.body.innerHTML = '<main style="padding:24px;font-family:system-ui"><h1>MOiNA AI</h1><p>Website setup error: root element is missing.</p></main>'
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.warn('MOiNA AI offline support could not be enabled:', error)
    })
  })
}
