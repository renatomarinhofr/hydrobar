# HydroBar

Water tracking app that lives in your macOS menu bar. Built with Tauri 2, React 19, and TypeScript.

![macOS](https://img.shields.io/badge/platform-macOS-lightgrey)
![Tauri 2](https://img.shields.io/badge/tauri-2-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

- **Menu bar icon** with real-time hydration percentage
- **Circular progress ring** showing daily goal progress
- **Quick logging** — preset buttons (150/200/300/500ml) or custom input
- **ml / cups toggle** with configurable cup size
- **Persistent data** — entries and settings survive restarts
- **Reminder notifications** at configurable intervals during active hours
- **Pause reminders** from the tray context menu (15min to 2h)
- **History view** — today's timeline, 7-day and 30-day bar charts
- **Streak tracking** — consecutive days with water logged
- **Settings** — daily goal, portion size, reminder interval, active hours, autostart
- **Right-click tray menu** — quick drink, pause, settings, quit
- **Dark theme** designed for macOS

## Install

### From source (recommended)

**Prerequisites:**
- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://rustup.rs/) >= 1.77
- Xcode Command Line Tools (`xcode-select --install`)

```bash
# Clone
git clone https://github.com/renatomarinhofr/hydrobar.git
cd hydrobar

# Install dependencies
npm install

# Build the .app bundle
npm run tauri build
```

The built app will be at:
```
src-tauri/target/release/bundle/macos/hydrobar.app
```

Move it to `/Applications`:
```bash
cp -r src-tauri/target/release/bundle/macos/hydrobar.app /Applications/
```

Then open it from Applications or Spotlight.

### Development

```bash
npm run tauri dev
```

## Usage

1. **Click the tray icon** (droplet + percentage) to open the popover
2. **Tap a preset** or type a custom amount, then press **"Bebi água"**
3. The popover closes automatically and the tray updates
4. **Right-click** the tray icon for quick actions
5. Open **Settings** (gear icon) to customize goal, reminders, and units
6. Check **History** (link in recent logs) to see your trends

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Rust + Tauri 2 |
| Frontend | React 19 + TypeScript 5.8 |
| State | Zustand 5 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts |
| Persistence | @tauri-apps/plugin-store |
| Notifications | @tauri-apps/plugin-notification |
| Autostart | @tauri-apps/plugin-autostart |

## Project Structure

```
src/
├── components/
│   ├── Popover/        # ProgressSection, QuickLog, RecentLogs, NextReminder
│   ├── Settings/       # SettingsView
│   └── History/        # HistoryView, DayTimeline, WeeklyChart
├── hooks/              # usePersistence, useReminder, useHistory
├── store/              # useHydrationStore, useSettingsStore
├── utils/              # hydration helpers, date helpers
└── App.tsx

src-tauri/src/
├── lib.rs              # App setup, tray icon, context menu
├── state.rs            # Shared AppState (Mutex fields)
├── commands.rs         # Tauri commands (tray, sync, reminders)
└── main.rs             # Entry point
```

## License

MIT
