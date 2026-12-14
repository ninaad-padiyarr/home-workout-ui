# Groundwork

Groundwork is an editable, mobile-first home workout UI. The screens follow the main flows identifiable from the reference APK. The interface, copy, sample workouts, and brand mark are original.

## Run the preview

Open `index.html` in Chrome, Edge, or Firefox. The preview also works from any static web server. It needs no build step, package installation, network connection, or account.

## Edit the UI

| File | What to change |
| --- | --- |
| `index.html` | App shell, tab title, and script order |
| `styles.css` | Palette, typography, spacing, and shared components |
| `app.js` | Screen markup, navigation, and demo interactions |
| `workouts.js` | Sample routines, exercise names, durations, and movement cues |
| `mark.svg` | Brand mark and browser icon |

Start on **Training** to open a workout and inspect its exercises. A session supports timed and rep-based exercises, rest, pause, replacement, exit confirmation, and results. **Explore** filters the workout list by body area. **Plans** creates and edits custom routines. **Reports** shows completed workouts and history. **Settings** controls rest duration, auto-advance, and optional speech cues. The reminder field previews the UI for setting a time.

## Collaborate and integrate

Invite your friend through **Settings → Collaborators** in the GitHub repository. They can clone it, make changes on a branch, preview `index.html`, and open a pull request for review.

This repo contains the UI and its demo state. Plans, settings, and history reset on refresh. There is no backend, account system, device notification scheduling, or APK dependency. If you gain access to the Android source, the screens can serve as a reference for native implementation or be embedded as local assets in a configured WebView. Wire the demo data and callbacks to the host application's state at integration time.

