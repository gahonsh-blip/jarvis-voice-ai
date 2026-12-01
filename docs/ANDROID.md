# JARVIS on Android — how the mobile app works

## What runs offline (no internet, no server)

The app is a PWA that precaches its own shell, so it opens with the network off
and does real work on the phone:

- files: list, create, read, rename, delete (IndexedDB)
- notes: save and list
- clock: date and time in IST
- delete confirmation: the agent says which file it found, reads the content
  back, asks "delete this?", and only deletes after you say yes

Voice in uses the browser's speech recognition when the phone provides it; voice
out uses the device's own speech synthesis, which works offline.

## What needs the network

Anything that touches the outside world: web search, HTTP APIs, git, server
shell. The app says so plainly instead of failing silently.

## Install on a phone

1. Open https://jarvis-super-agent.vercel.app/mobile.html in Chrome on Android
2. Menu -> "Add to Home screen" (or the Install button in the header)
3. It opens full screen like a normal app and keeps working offline

## Real APK

`.github/workflows/android.yml` wraps the same web build with Capacitor and
uploads `app-debug.apk` as a build artifact on every push to main. Download it
from the Actions run, copy to the phone, install (allow "unknown sources" once).

## What an APK adds over the PWA

Cross-app control (tapping, scrolling and typing inside other apps) needs
Android's AccessibilityService. That is a native capability the browser cannot
reach, and it is the next honest step after the APK: a small Kotlin service that
receives commands from the agent and performs gestures, with the same
confirmation gate before anything destructive.
