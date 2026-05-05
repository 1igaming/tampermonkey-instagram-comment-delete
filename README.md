# Instagram Comment Deleter

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Userscript](https://img.shields.io/badge/Userscript-Tampermonkey-0047AB)](https://www.tampermonkey.net/)

A **Tampermonkey** userscript for **[Instagram](https://www.instagram.com)** that automates **bulk deletion of your own comments** from the official **Your activity → Interactions → Comments** page.

Maintained by **[1igaming](https://github.com/1igaming)** · Repository: [`tampermonkey-instagram-comment-delete`](https://github.com/1igaming/tampermonkey-instagram-comment-delete)

---

## Overview

On Instagram’s comment activity URL, the script injects a **start/stop** control. When started, it repeatedly selects visible comments, confirms deletion, and dismisses common error/rate-limit dialogs until you stop it or the list is exhausted. The flow is designed for **your account only** while you are logged in on that page.

---

## Features

- **Batch automation** — selects and deletes comments in repeated cycles until stopped or cleared.
- **Resilient UI handling** — attempts to detect and dismiss Instagram **“Something went wrong”** / **“Try again later”** style modals when they appear.
- **Trusted Types** — registers a small **TrustedHTML** policy where supported so injected UI stays compatible with modern Chromium security defaults.
- **Scoped URL** — runs only on Instagram’s **your activity → comments** path (`@match` in the userscript header).

---

## Requirements

| Requirement | Notes |
|-------------|--------|
| [Tampermonkey](https://www.tampermonkey.net/) (or compatible manager) | Script uses **`@grant none`**. |
| Instagram account | You must be logged in as the user whose comment history you are cleaning. |
| Page URL | [`https://www.instagram.com/your_activity/interactions/comments`](https://www.instagram.com/your_activity/interactions/comments) (and paginated variants on the same path). |

---

## Installation

### Option A — Install from URL (recommended)

1. Open Tampermonkey → **Dashboard** → **Utilities** → **Import from URL**.
2. Paste:

   **`https://raw.githubusercontent.com/1igaming/tampermonkey-instagram-comment-delete/main/instagram_comment_deleter.user.js`**

3. Confirm installation and enable the script.

### Option B — Manual install

1. Open the script on GitHub ([**Raw**](https://github.com/1igaming/tampermonkey-instagram-comment-delete/raw/main/instagram_comment_deleter.user.js) or [**blob view**](https://github.com/1igaming/tampermonkey-instagram-comment-delete/blob/main/instagram_comment_deleter.user.js)).
2. Copy the full file contents into a **new script** in Tampermonkey and save.

---

## Usage

1. In the browser where Tampermonkey runs, open **[Instagram → Your activity → Interactions → Comments](https://www.instagram.com/your_activity/interactions/comments)** and wait for the list to load.
2. Use the injected control (**start** / **stop**) in the top-right area as labeled on your build.
3. Let the script run; click **stop** at any time to halt automation.
4. If Instagram rate-limits you, slow down, refresh, and retry later.

Large histories can take **a long time**. If the DOM or selectors change, the script may need maintenance — open an [issue](https://github.com/1igaming/tampermonkey-instagram-comment-delete/issues).

---

## Technical notes

- **Instagram changes often:** Comment rows, buttons, and dialogs are not a stable API; breakage is possible after site updates.
- **No server component:** Everything runs in your browser; nothing is sent to this repository during normal use.
- **Aggressive automation risk:** Rapid bulk actions can trigger **temporary blocks** or account warnings from Meta.

---

## Disclaimer

Deletions are **permanent** (subject to Instagram’s own retention and backups). You are solely responsible for how you use this script and for compliance with **Instagram’s Terms of Service** and applicable law. This software is provided **“as is”** without warranty; the maintainer is not liable for misuse, data loss, or enforcement actions by Meta or third parties. See [LICENSE](LICENSE).

---

## License

**MIT** — see [LICENSE](LICENSE).

Copyright © 2026 [1igaming](https://github.com/1igaming).
