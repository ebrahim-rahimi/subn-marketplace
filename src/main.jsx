import { createRoot } from 'react-dom/client'
import App from './app/App.jsx'
import { ErrorBoundary } from './shared/ui/ErrorBoundary.jsx'
import './styles/index.js'
createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)
