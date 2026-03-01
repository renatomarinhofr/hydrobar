import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { moveWindow, Position } from "@tauri-apps/plugin-positioner";

const appWindow = getCurrentWebviewWindow();

appWindow.listen("tauri://focus", async () => {
  await moveWindow(Position.TrayCenter);
});

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
