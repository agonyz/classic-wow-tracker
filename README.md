# Classic WoW Tracker

A lightweight tool for tracking **World of Warcraft Classic Hardcore** characters using the **Blizzard Web API**.

The application periodically checks character profiles and reports:
- Character deaths
- Level ups

Notifications are sent to Discord via a webhook.  
It is intended to run as a long-lived process (e.g. container, VM, or cluster job).

---

## Features

- Tracks multiple Hardcore Classic characters
- Detects deaths and level changes
- Discord webhook integration
- Configurable polling interval
- Simple JSON-based character configuration

---

## How it works

- Characters are defined in a JSON file (realm + character name).
- The tracker polls the Blizzard API at a fixed interval (recommended: every 2 minutes).
- On each poll, the current character state is compared to the previously known state.
- If a character levels up or dies, a notification is sent to Discord.

The application uses the official Blizzard World of Warcraft API:  
https://community.developer.battle.net/documentation/world-of-warcraft-classic

---

## Setup

1. Create a Blizzard API application and obtain a **Client ID** and **Client Secret**.
2. Configure the characters you want to track in the JSON configuration file.
3. Set your Discord webhook URL.
4. Run the tracker as a long-running service.

Due to Blizzard API rate limits, polling too frequently is discouraged.  
An interval of **~2 minutes** is recommended.

---

## Notes

- Character level updates via the Blizzard API can be delayed by several minutes.
