# Phase 1: Menu Bar Shell Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Set up HydroBar as a macOS menu bar-only app with a tray icon (droplet + "0%" badge), a dark-themed popover window (320x480), Tailwind CSS, and Zustand.

**Architecture:** Tauri 2.x with React + TypeScript frontend. The app hides from Dock/CMD+Tab via `ActivationPolicy::Accessory`. A system tray icon with a template image droplet SVG and title "0%" is the entry point. Clicking it toggles a borderless webview window positioned below the tray icon using `tauri-plugin-positioner`.

**Tech Stack:** Tauri 2.x, React 19, TypeScript (strict), Tailwind CSS v3, Zustand, tauri-plugin-positioner

---

### Task 1: Install frontend dependencies (Tailwind CSS v3 + Zustand)

**Files:**
- Modify: `package.json`
- Create: `postcss.config.js`
- Create: `tailwind.config.js`
- Create: `src/index.css`

**Step 1: Install Tailwind CSS v3 with PostCSS and autoprefixer**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npm install -D tailwindcss@3 postcss autoprefixer
```

**Step 2: Install Zustand**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npm install zustand
```

**Step 3: Initialize Tailwind config**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npx tailwindcss init -p
```

**Step 4: Configure tailwind.config.js with design tokens**

Write `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#0f0f0f",
        "bg-secondary": "#1a1a1a",
        "bg-card": "#222222",
        "border-subtle": "#2a2a2a",
        "text-primary": "#f5f5f5",
        "text-secondary": "#888888",
        accent: "#3b82f6",
        "accent-hover": "#2563eb",
        success: "#22c55e",
        warning: "#f59e0b",
        destructive: "#ef4444",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "8px",
        input: "6px",
      },
    },
  },
  plugins: [],
};
```

**Step 5: Create src/index.css with Tailwind directives**

Write `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  font-size: 13px;
  background-color: #0f0f0f;
  color: #f5f5f5;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}
```

**Step 6: Verify Tailwind compiles**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npx tailwindcss --content "./src/**/*.tsx" --output /dev/null 2>&1 || echo "Tailwind check failed"
```
Expected: No errors

**Step 7: Commit**

```bash
git add package.json package-lock.json postcss.config.js tailwind.config.js src/index.css
git commit -m "feat: install Tailwind CSS v3 and Zustand with design tokens"
```

---

### Task 2: Configure Tauri for menu bar-only app

**Files:**
- Modify: `src-tauri/tauri.conf.json`
- Modify: `src-tauri/Cargo.toml`

**Step 1: Update tauri.conf.json — hidden window, no decorations, always on top**

Replace the `app` section in `src-tauri/tauri.conf.json`:
```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "hydrobar",
  "version": "0.1.0",
  "identifier": "com.renatomarinhofr.hydrobar",
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "label": "main",
        "title": "HydroBar",
        "width": 320,
        "height": 480,
        "visible": false,
        "decorations": false,
        "alwaysOnTop": true,
        "resizable": false,
        "skipTaskbar": true,
        "transparent": true
      }
    ],
    "security": {
      "csp": null
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ],
    "macOS": {
      "minimumSystemVersion": "10.15"
    }
  }
}
```

**Step 2: Update Cargo.toml — add tray-icon feature and positioner plugin**

Update `src-tauri/Cargo.toml` dependencies:
```toml
[dependencies]
tauri = { version = "2", features = ["tray-icon", "image-png"] }
tauri-plugin-opener = "2"
tauri-plugin-positioner = { version = "2", features = ["tray-icon"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

**Step 3: Install the positioner JS package**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npm install @tauri-apps/plugin-positioner
```

**Step 4: Commit**

```bash
git add src-tauri/tauri.conf.json src-tauri/Cargo.toml package.json package-lock.json
git commit -m "feat: configure Tauri for menu bar-only app with tray-icon and positioner"
```

---

### Task 3: Create droplet SVG tray icon

**Files:**
- Create: `src-tauri/icons/tray-icon.png`

**Step 1: Create a 22x22 black droplet PNG for macOS template image**

The tray icon must be a PNG file. On macOS, when set as a template image, the system automatically handles light/dark mode by using the alpha channel. The image should be black shapes on a transparent background, 22x22 pixels (retina: 44x44).

We need to generate a simple droplet icon. Use a minimal SVG converted to PNG. Since we cannot use ImageMagick easily, we will create the icon in the Rust code using a raw PNG, or provide a pre-made PNG.

Simplest approach: create a simple droplet SVG inline in the Rust code and render it as an icon using the `tauri::image::Image` API with raw RGBA bytes. However, the cleanest approach is providing a PNG file.

Create a small script to generate the PNG, or use the Tauri `include_bytes!` macro with a pre-made PNG file.

**Alternative approach:** Use a simple Unicode/emoji approach for the tray icon initially, then replace with a proper PNG. Actually, the cleanest way is to create the PNG from SVG at build time or provide a static asset.

For simplicity, we will create a small 22x22 PNG programmatically in Rust using raw RGBA pixel data representing a water droplet shape, OR we can use a base64-encoded PNG.

**Practical approach:** Create a minimal SVG file, convert it to PNG using an online tool or include it as a static asset. Since we need a working build, let's create the icon as a raw RGBA buffer in Rust code.

Actually, the simplest approach: we'll use `Image::from_bytes` with an embedded PNG. Let's create a simple droplet SVG in `src-tauri/icons/` and convert it.

We will use the `resvg` crate to render SVG to PNG at runtime, but that adds complexity. Simpler: embed a tiny hand-crafted PNG.

**Final approach for Task 3:** Create a droplet SVG file at `src-tauri/icons/tray-icon.svg`, then use a build script or manual conversion to get a PNG. For the MVP, we'll use the Tauri `Icon::Raw` API with RGBA bytes generated from a simple shape.

Let me simplify: we'll create the SVG, use `resvg` + `tiny-skia` in build.rs to convert to PNG, and embed it. Or even simpler — just provide a static PNG file checked into the repo.

**Simplest viable approach:** Create a Python/Node script to generate the PNG, or create it manually. Since we have Node available, use the `canvas` package or just embed a base64 PNG.

We'll create the icon as a static `.png` file. To generate it, we'll write a quick Node script using the `canvas` package, or we can simply draw it with raw bytes.

For the plan, let's just note that a 22x22 (and 44x44 @2x) black-on-transparent droplet PNG is needed at `src-tauri/icons/tray-icon.png`. In implementation, we'll create this using whatever tool is available.

**Step 2: Commit**

```bash
git add src-tauri/icons/tray-icon.png
git commit -m "feat: add droplet tray icon PNG for macOS template image"
```

---

### Task 4: Implement Rust tray icon with click-to-toggle popover

**Files:**
- Modify: `src-tauri/src/lib.rs`

**Step 1: Rewrite lib.rs with tray icon setup and click handler**

```rust
use tauri::{
    image::Image,
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_positioner::init())
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let tray_icon = Image::from_path("icons/tray-icon.png")
                .unwrap_or_else(|_| app.default_window_icon().unwrap().clone());

            TrayIconBuilder::new()
                .icon(tray_icon)
                .icon_as_template(true)
                .title("0%")
                .tooltip("HydroBar")
                .menu_on_left_click(false)
                .on_tray_icon_event(|tray, event| {
                    tauri_plugin_positioner::on_tray_event(tray.app_handle(), &event);

                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false) {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

**Step 2: Build and verify the Rust code compiles**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar/src-tauri && cargo check
```
Expected: Compiles without errors

**Step 3: Commit**

```bash
git add src-tauri/src/lib.rs
git commit -m "feat: implement tray icon with click-to-toggle popover window"
```

---

### Task 5: Add positioner to position window below tray icon

**Files:**
- Modify: `src-tauri/src/lib.rs` (already has positioner plugin init)
- Modify: `src/main.tsx`

**Step 1: Update the tray click handler to position the window**

In the on_tray_icon_event handler, after showing the window, use the positioner to move it to TrayCenter. This is already handled by `tauri_plugin_positioner::on_tray_event` being called. The frontend will call `moveWindow(Position.TrayCenter)` on mount.

Update `src/main.tsx` to position window on show:
```tsx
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
```

**Step 2: Install the webviewWindow API if not present**

The `@tauri-apps/api` package is already installed which includes `webviewWindow`.

**Step 3: Commit**

```bash
git add src/main.tsx
git commit -m "feat: position popover window below tray icon on focus"
```

---

### Task 6: Create the popover shell UI with dark theme

**Files:**
- Modify: `src/App.tsx`
- Delete: `src/App.css`
- Create: `src/store/useHydrationStore.ts`

**Step 1: Create the Zustand store skeleton**

Write `src/store/useHydrationStore.ts`:
```ts
import { create } from "zustand";

interface HydrationState {
  dailyGoalMl: number;
  consumedMl: number;
  percentage: number;
}

export const useHydrationStore = create<HydrationState>()(() => ({
  dailyGoalMl: 2000,
  consumedMl: 0,
  percentage: 0,
}));
```

**Step 2: Rewrite App.tsx with popover shell**

```tsx
import { useHydrationStore } from "./store/useHydrationStore";

function App() {
  const percentage = useHydrationStore((s) => s.percentage);

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <span className="text-sm font-semibold">HydroBar</span>
        <span className="text-xs text-text-secondary">{percentage}%</span>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-secondary text-sm">Phase 2 content goes here</p>
      </div>
    </div>
  );
}

export default App;
```

**Step 3: Delete the old App.css file**

Run:
```bash
rm /Users/renatomarinhofr/dev/hydrobar/src/App.css
```

**Step 4: Remove the unused assets directory content**

```bash
rm /Users/renatomarinhofr/dev/hydrobar/src/assets/react.svg
```

**Step 5: Verify frontend compiles**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npx tsc --noEmit
```
Expected: No errors

**Step 6: Commit**

```bash
git add src/App.tsx src/store/useHydrationStore.ts src/index.css
git rm src/App.css src/assets/react.svg
git commit -m "feat: popover shell with dark theme and Zustand store skeleton"
```

---

### Task 7: Update index.html and clean up boilerplate

**Files:**
- Modify: `index.html`
- Modify: `src-tauri/capabilities/default.json`

**Step 1: Update index.html title and remove Vite favicon**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>HydroBar</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 2: Update capabilities to include positioner permissions**

```json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Capability for the main window",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "opener:default",
    "positioner:default"
  ]
}
```

**Step 3: Commit**

```bash
git add index.html src-tauri/capabilities/default.json
git commit -m "feat: clean up boilerplate and add positioner permissions"
```

---

### Task 8: Full integration test — build and run

**Step 1: Run the full Tauri dev build**

Run:
```bash
cd /Users/renatomarinhofr/dev/hydrobar && npm run tauri dev
```

**Expected behavior:**
- App does NOT show in the Dock
- App does NOT appear in CMD+Tab
- A droplet icon with "0%" text appears in the macOS menu bar
- Clicking the icon shows a 320x480 dark-themed popover below the tray icon
- Clicking the icon again hides the popover
- The popover has a "HydroBar" header with "0%" and placeholder text

**Step 2: Fix any issues found during testing**

**Step 3: Final commit**

```bash
git add -A
git commit -m "feat: Phase 1 complete — menu bar app with tray icon and popover shell"
```

---

## Summary

| Task | Description | Key Files |
|------|-------------|-----------|
| 1 | Install Tailwind CSS v3 + Zustand | package.json, tailwind.config.js, postcss.config.js, src/index.css |
| 2 | Configure Tauri (hidden window, tray features) | tauri.conf.json, Cargo.toml |
| 3 | Create droplet tray icon PNG | src-tauri/icons/tray-icon.png |
| 4 | Rust tray icon + click handler | src-tauri/src/lib.rs |
| 5 | Positioner for window below tray | src/main.tsx |
| 6 | Popover shell UI + Zustand store | src/App.tsx, src/store/useHydrationStore.ts |
| 7 | Clean up boilerplate + capabilities | index.html, capabilities/default.json |
| 8 | Full integration test | Run and verify |
