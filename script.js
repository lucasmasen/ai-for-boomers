/**
 * AI for Boomers — Classic Mac UI interactions
 */

(function () {
  'use strict';

  // ========== Clock ==========
  function updateClock() {
    const clock = document.getElementById('clock');
    if (!clock) return;
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    clock.textContent = `${hours}:${minutes} ${ampm}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  // ========== Window Management ==========
  let zIndexCounter = 100;

  function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    win.classList.remove('hidden');
    zIndexCounter++;
    win.style.zIndex = zIndexCounter;
    win.classList.add('bring-front');

    // Re-trigger appear animation
    win.style.animation = 'none';
    win.offsetHeight; // reflow
    win.style.animation = '';

    // Highlight matching desktop icon
    document.querySelectorAll('.desktop-icon').forEach((icon) => {
      icon.classList.toggle('selected', icon.dataset.open === id);
    });

    // Scroll window into view on mobile
    if (window.innerWidth <= 768) {
      win.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function closeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.add('hidden');
    win.classList.remove('bring-front');

    document.querySelectorAll('.desktop-icon').forEach((icon) => {
      if (icon.dataset.open === id) icon.classList.remove('selected');
    });
  }

  // Open window buttons
  document.querySelectorAll('[data-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const id = el.dataset.open;
      openWindow(id);

      // Button press effect
      if (el.classList.contains('mac-button')) {
        el.classList.add('pressed');
        setTimeout(() => el.classList.remove('pressed'), 150);
      }
    });
  });

  // Close buttons
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeWindow(btn.dataset.close);
    });
  });

  // Bring window to front on title bar click
  document.querySelectorAll('.window-titlebar').forEach((bar) => {
    bar.addEventListener('mousedown', () => {
      const win = bar.closest('.mac-window');
      if (win && !win.classList.contains('hidden')) {
        zIndexCounter++;
        win.style.zIndex = zIndexCounter;
      }
    });
  });

  // Simple drag for windows (desktop only)
  if (window.innerWidth > 768) {
    document.querySelectorAll('.mac-window').forEach((win) => {
      const titlebar = win.querySelector('.window-titlebar');
      if (!titlebar) return;

      let isDragging = false;
      let startX, startY, startLeft, startTop;

      titlebar.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('close-box')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = win.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;
        win.style.transform = 'none';
        zIndexCounter++;
        win.style.zIndex = zIndexCounter;
        e.preventDefault();
      });

      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        win.style.left = `${startLeft + dx}px`;
        win.style.top = `${startTop + dy}px`;
      });

      document.addEventListener('mouseup', () => {
        isDragging = false;
      });
    });
  }

  // ========== Menu Bar ==========
  function setupDropdown(menuId, btnSelector) {
    const menu = document.getElementById(menuId);
    const btn = document.querySelector(btnSelector);
    if (!btn || !menu) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Close other menus
      document.querySelectorAll('.dropdown-menu').forEach((m) => {
        if (m !== menu) m.classList.add('hidden');
      });
      document.querySelectorAll('.menu-item.active').forEach((b) => {
        if (b !== btn) b.classList.remove('active');
      });
      menu.classList.toggle('hidden');
      btn.classList.toggle('active');
    });

    menu.querySelectorAll('button').forEach((item) => {
      item.addEventListener('click', () => {
        menu.classList.add('hidden');
        btn.classList.remove('active');
      });
    });
  }

  setupDropdown('help-menu', '[data-menu="help"]');
  setupDropdown('topics-menu', '[data-menu="topics"]');
  setupDropdown('file-menu', '[data-menu="file"]');

  document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu').forEach((m) => m.classList.add('hidden'));
    document.querySelectorAll('.menu-item.active').forEach((b) => b.classList.remove('active'));
  });

  // Topic cards get press effect
  document.querySelectorAll('.topic-card').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.add('pressed');
      setTimeout(() => card.classList.remove('pressed'), 150);
    });
  });

  // ========== Print cheat sheet ==========
  function printCheatSheet() {
    openWindow('cheat-sheet');
    setTimeout(() => window.print(), 400);
  }

  const printBtn = document.getElementById('print-btn');
  const filePrintBtn = document.getElementById('file-print-btn');
  if (printBtn) printBtn.addEventListener('click', printCheatSheet);
  if (filePrintBtn) {
    filePrintBtn.addEventListener('click', () => {
      document.getElementById('file-menu')?.classList.add('hidden');
      document.querySelector('[data-menu="file"]')?.classList.remove('active');
      printCheatSheet();
    });
  }

  // ========== Practice Area (removed old menu code) ==========
  const practiceBtn = document.getElementById('practice-btn');
  const practiceInput = document.getElementById('practice-input');
  const practiceResponse = document.getElementById('practice-response');

  const exampleResponses = [
    "Here's a sample weekly menu for two:\n\n• Monday: Baked chicken, roasted vegetables\n• Tuesday: Pasta with marinara and salad\n• Wednesday: Soup and sandwiches\n• Thursday: Stir-fry with rice\n• Friday: Fish with lemon and asparagus\n\nWould you like me to add a grocery list?",
    "Great question! Here's a simple thank-you note:\n\n'Dear [Name], Thank you so much for [specific thing]. Your kindness meant a lot to us. With gratitude, [Your name]'\n\nFeel free to personalize it!",
    "I'd be happy to help! Based on what you asked, here are 3 simple steps:\n\n1. Start with the basics\n2. Take it one step at a time\n3. Don't hesitate to ask follow-up questions\n\nWhat would you like to explore next?",
    "That's a wonderful use of AI! Here's a friendly, clear answer tailored to your question. Remember: you can always ask me to make it shorter, longer, or explain it differently."
  ];

  if (practiceBtn && practiceInput && practiceResponse) {
    practiceBtn.addEventListener('click', () => {
      practiceBtn.classList.add('pressed');
      setTimeout(() => practiceBtn.classList.remove('pressed'), 150);

      const text = practiceInput.value.trim();
      if (!text) {
        practiceResponse.textContent = "Type a question above first — even something simple like 'Help me write a thank-you note!'";
        practiceResponse.classList.remove('hidden');
        return;
      }

      // Pick a contextual-ish response or random example
      let response;
      const lower = text.toLowerCase();
      if (lower.includes('menu') || lower.includes('meal') || lower.includes('recipe') || lower.includes('food')) {
        response = exampleResponses[0];
      } else if (lower.includes('thank') || lower.includes('note') || lower.includes('letter') || lower.includes('write')) {
        response = exampleResponses[1];
      } else if (lower.includes('help') || lower.includes('how') || lower.includes('start')) {
        response = exampleResponses[2];
      } else {
        response = exampleResponses[3];
      }

      practiceResponse.innerHTML = `<strong>Example AI response:</strong><br><br>${response.replace(/\n/g, '<br>')}<br><br><em>(This is a demo — real AI tools give personalized answers!)</em>`;
      practiceResponse.classList.remove('hidden');
    });
  }

  // ========== Button click sounds (optional subtle feedback) ==========
  document.querySelectorAll('.mac-button, .desktop-icon').forEach((btn) => {
    btn.addEventListener('mousedown', () => btn.classList.add('pressed'));
    btn.addEventListener('mouseup', () => btn.classList.remove('pressed'));
    btn.addEventListener('mouseleave', () => btn.classList.remove('pressed'));
  });

  // ========== Startup chime feel — welcome bounce ==========
  window.addEventListener('load', () => {
    const welcome = document.getElementById('welcome-window');
    if (welcome) {
      welcome.style.animation = 'windowAppear 0.5s ease-out';
    }
  });
})();
