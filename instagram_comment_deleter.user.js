// ==UserScript==
// @name         Instagram Comment Deleter
// @namespace    https://github.com/1igaming/tampermonkey-instagram-comment-delete
// @version      0.1.1
// @description  Automatically deletes all of your comments on Instagram's "Your Activity" page.
// @author       1igaming
// @homepageURL  https://github.com/1igaming/tampermonkey-instagram-comment-delete
// @supportURL   https://github.com/1igaming/tampermonkey-instagram-comment-delete/issues
// @downloadURL  https://raw.githubusercontent.com/1igaming/tampermonkey-instagram-comment-delete/main/instagram_comment_deleter.user.js
// @updateURL    https://raw.githubusercontent.com/1igaming/tampermonkey-instagram-comment-delete/main/instagram_comment_deleter.user.js
// @match        https://www.instagram.com/your_activity/interactions/comments*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // Trusted Types Policy for modern security compliance
    let ttPolicy;
    if (window.trustedTypes && window.trustedTypes.createPolicy) {
        try {
            ttPolicy = window.trustedTypes.createPolicy('igDeleterPolicy', {
                createHTML: (string) => string,
            });
        } catch (e) {
            // Policy might already exist
            if (window.trustedTypes.getPolicies) {
                ttPolicy = window.trustedTypes.getPolicies().find(p => p.name === 'igDeleterPolicy');
            }
        }
    }

    const SELECTORS = {
        SELECT_BUTTON_TEXT: 'Select',
        SELECT_ICON_MASK: 'circle__outline__24-4x.png',
        DELETE_BUTTON_TEXT: 'Delete',
        CONFIRM_DELETE_TEXT: 'Delete', // Usually the confirmation button also says "Delete"
    };

    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    async function findElementByText(text, tag = '*') {
        const elements = document.querySelectorAll(tag);
        const match = Array.from(elements).find(el => {
            const elText = el.textContent.trim();
            return elText.toLowerCase() === text.toLowerCase();
        });
        if (!match) {
            // Try partial match if exact match fails
            return Array.from(elements).find(el => el.textContent.includes(text));
        }
        return match;
    }

    async function checkAndDismissErrorModals() {
        const errorKeywords = ['Something went wrong', 'Problem', 'Please try again later', 'Dismiss', 'Try Again', 'OK'];

        // 1. Look for typical error dialog buttons by text
        // Adding div._ap3a as per user feedback
        const buttons = Array.from(document.querySelectorAll('button, [role="button"], div[role="dialog"] div[role="button"], div._ap3a'));
        for (const btn of buttons) {
            const text = btn.textContent.trim();
            // Match common dismissal buttons
            if (['OK', 'Dismiss', 'Try Again', 'Close'].includes(text)) {
                console.log(`[IG Deleter] Found dismissal button: "${text}". Clicking...`);
                btn.click();
                await delay(2000);
                return true; // Usually one modal at a time
            }
        }

        // 2. Search for the error text itself and try to click its parent or closest button
        const allTextElements = document.querySelectorAll('div, span, h2');
        for (const el of allTextElements) {
            const text = el.textContent.trim();
            if (text.includes('Something went wrong') || text.includes('There was a problem')) {
                console.log(`[IG Deleter] Found error text: "${text}". Searching for nearby OK button...`);
                // Look for nearby buttons within the same modal container
                const modal = el.closest('div[role="dialog"]') || el.parentElement;
                const okBtn = modal.querySelector('button') || modal.querySelector('[role="button"]') || modal.querySelector('div._ap3a');
                if (okBtn) {
                    okBtn.click();
                    await delay(2000);
                    return true;
                }
            }
        }
        return false;
    }

    let isRunning = false;

    async function startDeletionProcess() {
        if (isRunning) {
            console.log('[IG Deleter] Already running. Stopping...');
            isRunning = false;
            return;
        }

        isRunning = true;
        const startBtn = document.getElementById('ig-deleter-btn');
        if (startBtn) {
            startBtn.textContent = '🛑 STOP IG COMMENT DELETE';
            startBtn.style.backgroundColor = '#333';
        }

        console.log('[IG Deleter] Starting continuous deletion process...');

        while (isRunning) {
            // Check for and dismiss any "Problem" or "Error" modals
            await checkAndDismissErrorModals();

            // 1. Reset state: If "Cancel" is visible, click it to ensure we start fresh
            const cancelBtn = await findElementByText('Cancel', '[data-bloks-name]');
            if (cancelBtn) {
                console.log('[IG Deleter] "Cancel" button visible. Resetting state to find "Select"...');
                cancelBtn.click();
                await delay(2000);
            }

            // 2. Click "Select" 
            let selectBtnFound = false;
            let selectRetries = 5;
            while (selectRetries > 0 && !selectBtnFound) {
                let selectBtn = await findElementByText(SELECTORS.SELECT_BUTTON_TEXT, '[data-bloks-name*="Text"]');
                if (!selectBtn) selectBtn = await findElementByText(SELECTORS.SELECT_BUTTON_TEXT);

                if (selectBtn) {
                    console.log('[IG Deleter] Found "Select" button. Clicking...');
                    selectBtn.click();
                    await delay(3000); // Wait for icons
                    selectBtnFound = true;
                } else {
                    console.log(`[IG Deleter] Waiting for "Select" button (${selectRetries} retries left)...`);
                    window.scrollTo(0, 0); // Scroll to top to see button
                    await delay(3000);
                    selectRetries--;
                    await checkAndDismissErrorModals();
                }
            }

            // 3. Find and click selection icons
            let icons = [];
            let iconRetries = 5;
            while (iconRetries > 0) {
                icons = Array.from(document.querySelectorAll('div[data-bloks-name="ig.components.Icon"]'))
                    .filter(el => {
                        const style = window.getComputedStyle(el);
                        const mask = style.maskImage || style.webkitMaskImage || el.style.maskImage;
                        return mask && (mask.includes(SELECTORS.SELECT_ICON_MASK) || mask.includes('circle'));
                    });

                if (icons.length > 0) break;

                console.log(`[IG Deleter] Selection mode active, waiting for icons (${iconRetries} retries left)...`);
                await delay(2000);
                await checkAndDismissErrorModals(); // Dismiss any blocking modals
                iconRetries--;
            }

            if (icons.length === 0) {
                console.log('[IG Deleter] No icons found after "Select" was clicked. Scrolling to load more...');
                window.scrollTo(0, document.body.scrollHeight);
                await delay(4000);

                // Final check to see if scrolling helped
                const finalIcons = document.querySelectorAll('div[data-bloks-name="ig.components.Icon"]').length;
                if (finalIcons === 0) {
                    console.log('[IG Deleter] Truly no more comments found. Finishing.');
                    isRunning = false;
                    break;
                }
                continue; // Found something, try another batch
            }

            console.log(`[IG Deleter] Selecting ${icons.length} comments...`);
            for (const icon of icons) {
                if (!isRunning) break;
                icon.click();
                await delay(200);
                // Check for errors every few selections just in case
                if (icons.indexOf(icon) % 5 === 0) {
                    await checkAndDismissErrorModals();
                }
            }

            if (!isRunning) break;

            // 3. Click "Delete"
            await delay(1000);
            let deleteBtn = await findElementByText(SELECTORS.DELETE_BUTTON_TEXT, 'span[data-bloks-name="bk.components.TextSpan"]');
            if (!deleteBtn) deleteBtn = await findElementByText(SELECTORS.DELETE_BUTTON_TEXT, 'div[role="button"]');

            if (deleteBtn) {
                console.log('[IG Deleter] Clicking "Delete" button...');
                deleteBtn.click();
                await delay(2000);

                // 4. Confirm Delete in dialog
                let confirmBtn = await findElementByText(SELECTORS.CONFIRM_DELETE_TEXT, 'button') ||
                    Array.from(document.querySelectorAll('div._ap3a'))
                        .find(el => el.textContent.trim() === SELECTORS.CONFIRM_DELETE_TEXT);

                if (confirmBtn) {
                    console.log('[IG Deleter] Deleting batch...');
                    confirmBtn.click(); // ACTIVE DELETION ENABLED

                    await delay(8000); // Wait for deletion to process and modal to close
                }
            } else {
                console.log('[IG Deleter] Delete button not found. Checking for errors...');
            }

            await checkAndDismissErrorModals();
            await delay(3000); // Wait between batches
        }

        console.log('[IG Deleter] Process ended.');
        if (startBtn) {
            startBtn.textContent = '🚀 START IG COMMENT DELETE';
            startBtn.style.backgroundColor = '#fa3e3e';
        }
    }

    // Add a UI button to the top of the page to trigger the script
    function addTriggerButton() {
        if (document.getElementById('ig-deleter-btn')) return;

        const btn = document.createElement('button');
        btn.id = 'ig-deleter-btn';
        btn.textContent = '🚀 START IG COMMENT DELETE';
        btn.style.position = 'fixed';
        btn.style.top = '60px';
        btn.style.right = '20px';
        btn.style.zIndex = '9999';
        btn.style.padding = '10px 20px';
        btn.style.backgroundColor = '#fa3e3e';
        btn.style.color = 'white';
        btn.style.border = 'none';
        btn.style.borderRadius = '5px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';

        btn.onclick = startDeletionProcess;
        document.body.appendChild(btn);
    }

    // Wait for page load
    setTimeout(addTriggerButton, 3000);

})();
