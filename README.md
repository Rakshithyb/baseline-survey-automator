# Baseline Survey Automator (Chrome Extension MV3)

A Manifest V3 Google Chrome Extension using the **Side Panel API** that reads a list of numbers from a `.csv` file, `.txt` file, or pasted text and automates a multi-step web workflow one number at a time.

## Automated Workflow (Per Number)

1. **`GOTO_BASELINE`**: Finds and clicks **"Baseline Survey"** (case-insensitive match across links, buttons, tabs, and menu items).
2. **`GOTO_DETAILS`**: Waits for the page/section to load, then finds and clicks **"Number Details"**.
3. **`ENTER_NUMBER`**: Locates the number input (matching `number`, `mobile`, `id`, or the first visible text/number input), focuses it, sets the value using the native `HTMLInputElement.prototype` setter (compatible with React, Angular, and Vue), and dispatches `input`, `change`, and `Enter` key events.
4. **`FINAL_SUBMIT`**: Waits up to 10 seconds (via `MutationObserver` + polling) for the lookup results/form to appear, then clicks **"Final Submit"** (or **"Submit"**).
5. Marks the number as completed, waits for reload/confirmation, and automatically advances to the next number.

## Architecture

- **Persistent State Machine**: `numbers`, `currentIndex`, `isRunning`, `currentStep`, `stepDelay`, `results`, and `logs` are stored in `chrome.storage.local`.
- **Reload Recovery**: `background.js` listens to `chrome.tabs.onUpdated` (`status === "complete"`) to automatically resume from `currentStep` after full page reloads, while also handling SPA transitions.
- **Side Panel Controls**: Upload `.csv`/`.txt` or paste numbers, configure step delay (default `2` seconds), **Start Automation**, **Pause / Stop**, **Skip Number**, **Reset**, and **Export Results** to CSV.

## Installation

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this folder (`web automationn`).
4. Click the **Baseline Survey Automator** icon in the toolbar to open the Side Panel.
