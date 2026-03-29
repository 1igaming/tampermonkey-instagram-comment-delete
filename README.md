# Instagram Comment Deleter

A Tampermonkey userscript that automates the process of deleting all of your comments on Instagram's "Your Activity" page.

## Features
- **Fully Automated:** Continuously selects and deletes comments batch by batch until none are left.
- **Error Handling:** Automatically detects and dismisses Instagram's "Something went wrong" or "Try again later" rate-limiting modals.
- **TrustedTypes Compatible:** Complies with modern browser security policies (TrustedHTML) so it runs smoothly without breaking the DOM.

## Installation

1. Install a userscript manager extension such as [Tampermonkey](https://www.tampermonkey.net/) for your browser.
2. Click on the raw version of the `instagram_comment_deleter.user.js` file in this repository, or try [clicking this link](https://raw.githubusercontent.com/1igaming/tampermonkey-instagram-comment-delete/main/instagram_comment_deleter.user.js) to install it directly.
3. Tampermonkey will prompt you to install the script. Click **Install**.

## Usage
1. Go to your [Instagram Comment Activity Page](https://www.instagram.com/your_activity/interactions/comments).
2. Wait for the page to load. You should see a red button in the top right corner saying **🚀 START IG COMMENT DELETE**.
3. Click the button.
4. Sit back and watch. The script will automatically select comments, click delete, confirm the deletion, and repeat the process.
5. To stop the process at any time, simply click the button again (it will say **🛑 STOP IG COMMENT DELETE**).

## Disclaimer
This script is provided for educational purposes only. Use it at your own risk. Automating actions on Instagram can lead to temporary action blocks or account limitations if done too aggressively.
