import { createRoot } from 'react-dom/client'
import './reset.css'
import './monospace.css'
import './demo.css'
import App from './App.jsx'

// No StrictMode: its double-invoked effects would double every token counter.
createRoot(document.getElementById('root')).render(<App />)
