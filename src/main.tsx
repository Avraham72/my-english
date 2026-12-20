import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./styles.css";
import "./vivid.css";

// The vivid colors (src/vivid.css) are on; open the app with ?calm for the old soft colors.
if (!new URLSearchParams(location.search).has("calm")) document.documentElement.classList.add("vivid");

registerSW({ immediate: true });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
