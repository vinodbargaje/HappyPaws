import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";
import ErrorBoundary from "@/components/ErrorBoundary";

// Suppress MetaMask and browser extension errors
window.addEventListener('error', (event) => {
  if (event.message?.includes('MetaMask') || 
      event.message?.includes('chrome-extension') ||
      event.message?.includes('ethereum')) {
    event.preventDefault();
    console.warn('Browser extension error suppressed:', event.message);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (event.reason?.message?.includes('MetaMask') || 
      event.reason?.message?.includes('chrome-extension') ||
      event.reason?.message?.includes('ethereum')) {
    event.preventDefault();
    console.warn('Browser extension promise rejection suppressed:', event.reason);
  }
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
