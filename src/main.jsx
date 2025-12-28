import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { toast } from "react-toastify";

import "./index.css";
import "react-toastify/dist/ReactToastify.css";
import App from "./App.jsx";

const updateSW = registerSW({
  immediate: true,

  onNeedRefresh() {
    toast.info("Nova versão disponível!", {
      position: "bottom-right",
      autoClose: false,
      closeOnClick: false,
      onClick: () => updateSW(true),
    });
  },

  onOfflineReady() {
    toast.success("App pronto para uso offline 🚀", {
      position: "bottom-right",
    });
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
