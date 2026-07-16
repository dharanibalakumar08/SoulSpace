import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'rgba(15, 15, 35, 0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: '12px',
            backdropFilter: 'blur(12px)',
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#4ade80', secondary: '#0f0f23' } },
          error: { iconTheme: { primary: '#f87171', secondary: '#0f0f23' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)
