/*
 * Accessible two-state color-scheme toggle (System default + explicit override)
 * and responsive accessible table enhancement.
 */

(function () {
  const STORAGE_KEY = 'color-scheme';
  const meta = document.querySelector('meta[name="color-scheme"]');
  const switchBtn = document.getElementById('darkModeSwitch');
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredScheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function getSystemScheme() {
    return darkQuery.matches ? 'dark' : 'light';
  }

  function getRenderedScheme() {
    return getStoredScheme() || getSystemScheme();
  }

  function applyScheme(storedValue) {
    if (meta) {
      meta.content = storedValue || 'light dark';
    }
    if (switchBtn) {
      const isDark = (storedValue || getSystemScheme()) === 'dark';
      switchBtn.setAttribute('aria-checked', String(isDark));
    }
  }

  function toggleScheme() {
    const currentRendered = getRenderedScheme();
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
        applyScheme(null);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        applyScheme(target);
      }
    } catch (e) {
      applyScheme(target);
    }
  }

  applyScheme(getStoredScheme());

  if (switchBtn) {
    switchBtn.addEventListener('click', toggleScheme);
  }

  darkQuery.addEventListener('change', function () {
    applyScheme(getStoredScheme());
  });

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY) {
      applyScheme(getStoredScheme());
    }
  });

  // Enhance Markdown tables with responsive scroll containers and explicit column header scopes
  document.querySelectorAll('.prose-content table').forEach(function (table) {
    table.querySelectorAll('thead th').forEach(function (th) {
      if (!th.hasAttribute('scope')) {
        th.setAttribute('scope', 'col');
      }
    });

    if (!table.parentElement.classList.contains('table-wrap')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-wrap';
      wrapper.setAttribute('tabindex', '0');
      wrapper.setAttribute('role', 'region');
      const heading = table.previousElementSibling;
      if (heading && /^H[1-6]$/.test(heading.tagName) && heading.textContent.trim()) {
        wrapper.setAttribute('aria-label', heading.textContent.trim() + ' table');
      } else {
        wrapper.setAttribute('aria-label', 'Scrollable data table');
      }
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  });
  // Clear first-load animation class after initial entrance completes so view transitions snapshot cleanly
  if (document.documentElement.classList.contains('first-load')) {
    window.setTimeout(function () {
      document.documentElement.classList.remove('first-load');
    }, 800);
  }
})();