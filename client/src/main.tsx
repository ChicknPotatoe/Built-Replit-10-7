console.log("main.tsx executing");

import { createRoot } from "react-dom/client";
import App from "./App-minimal";
import "./index.css";

const rootElement = document.getElementById("root");
if (rootElement) {
  console.log("Creating React root");
  const root = createRoot(rootElement);
  root.render(<App />);
  console.log("React app rendered");
} else {
  console.error("Root element not found");
}
