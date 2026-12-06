import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "lenis/dist/lenis.css"
import "./index.css"
import "./motion/motion.css"
import "./motion/seams.css"
import "./motion/showcase.css"
import "./motion/closing.css"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
