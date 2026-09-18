// ==UserScript==
// @name         Instagram Comment Deleter (Optimized)
// @namespace    http://tampermonkey.net/
// @version      0.5
// @description  Streamlined, optimized Instagram comment deleter.
// @author       Antigravity
// @match        https://www.instagram.com/your_activity/interactions/comments*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const delay = ms => new Promise(r => setTimeout(r, ms));
    const findText = (t, q = '*') => {
        const els = Array.from(document.querySelectorAll(q));
        return els.find(e => e.textContent.trim().toLowerCase() === t.toLowerCase()) || 
               els.find(e => e.textContent.includes(t) && e.children.length === 0);
    };
    const clickEl = async (el, ms = 2500) => { if (el) { el.click(); await delay(ms); return true; } return false; };
    
    // Finds elements that might be the delete/confirm button
    const findDeleteBtn = (selector, isConfirm) => {
        return Array.from(document.querySelectorAll(selector)).filter(el => {
            if (window.getComputedStyle(el).pointerEvents === 'none' || el.closest('a')) return false;
            const t = el.textContent.trim().toLowerCase(), a = (el.getAttribute('aria-label') || '').toLowerCase();
            const match = isConfirm ? (t.includes('delete') && t.length < 20) || a.includes('delete') : (t === 'delete' || /^delete \(\d+\)$/.test(t) || a === 'delete' || /^delete \(\d+\)$/.test(a));
            return match;
        }).sort((a, b) => a.tagName === 'BUTTON' ? -1 : 1)[0];
    };

    async function checkError() {
        const btns = document.querySelectorAll('button, [role="button"], div._ap3a');
        for (let b of btns) if (['OK', 'Dismiss', 'Try Again', 'Close'].includes(b.textContent.trim())) return await clickEl(b, 3000);
        return false;
    }

    let isRunning = false;
    async function run() {
        if (isRunning) return (isRunning = false);
        isRunning = true;
        const btn = document.getElementById('ig-del-btn');
        if (btn) { btn.innerHTML = '🛑 STOP'; btn.style.backgroundColor = '#333'; }

        while (isRunning) {
            await checkError();
            
            // 1. Recover Select button if missing
            if (!findText('Select', '[data-bloks-name*="Text"]') && !findText('Select')) {
                await clickEl(findText('Cancel'));
            }
            
            // 2. Click Select
            let sel = null;
            for (let i = 0; i < 5 && !sel; i++) {
                sel = findText('Select', '[data-bloks-name*="Text"]') || findText('Select');
                if (sel) {
                    await clickEl(sel, 3000);
                } else { 
                    window.scrollTo(0, 0); 
                    await delay(3000); 
                    await checkError(); 
                }
            }
            if (!sel) return location.reload();

            // 3. Find checkboxes
            let icons = [];
            for (let i = 0; i < 5 && !icons.length; i++) {
                const c = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
                icons = Array.from(c.querySelectorAll('div[data-bloks-name="ig.components.Icon"], input[type="checkbox"], [role="checkbox"], [aria-checked], [class*="bulk_action_checkbox"], [aria-label*="checkbox" i], div, span'))
                    .filter(el => {
                        if (el.textContent.includes('Select') || el.id === 'ig-del-btn' || el.closest('a') || el.getBoundingClientRect().width === 0) return false;
                        const s = window.getComputedStyle(el), r = el.getBoundingClientRect();
                        const m = s.maskImage || s.webkitMaskImage || '';
                        return m.includes('circle__outline') || m.includes('circle') || el.matches('input, [role="checkbox"], [aria-checked], [class*="bulk_action"]') || el.matches('[aria-label*="checkbox" i]') || (s.borderRadius === '50%' && s.borderStyle !== 'none' && r.width >= 20 && r.height >= 20);
                    });
                icons = [...new Set(icons)];
                if (!icons.length) { await delay(2000); await checkError(); }
            }
            
            if (!icons.length) { window.scrollTo(0, document.body.scrollHeight); await delay(4000); continue; }

            // Click checkboxes
            for (let i = 0; i < icons.length && isRunning; i++) {
                if (icons[i].type !== 'checkbox' || !icons[i].checked) { icons[i].click(); await delay(200); }
                if (i % 5 === 0) await checkError();
            }
            if (!isRunning) break;

            // 4. Delete & Confirm
            await delay(1000);
            if (await clickEl(findDeleteBtn('button, [role="button"]', false), 2500)) {
                await clickEl(findDeleteBtn('div[role="dialog"] [aria-label*="delete" i], button, div._ap3a', true), 12000);
            }
            await checkError(); await delay(3000);
        }
        if (btn) { btn.innerHTML = '🚀 START'; btn.style.backgroundColor = '#fa3e3e'; }
    }

    setTimeout(() => {
        if (document.getElementById('ig-del-btn')) return;
        const b = document.createElement('button');
        b.id = 'ig-del-btn'; b.innerHTML = '🚀 START'; b.onclick = run;
        Object.assign(b.style, { position: 'fixed', top: '60px', right: '20px', zIndex: '9999', padding: '10px 20px', backgroundColor: '#fa3e3e', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' });
        document.body.appendChild(b);
    }, 3000);
})();
