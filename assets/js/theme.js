(function () {
    'use strict';

    const THEME_KEY = 'corre-theme';

    function getStoredTheme() {
        return localStorage.getItem(THEME_KEY) || 'dark';
    }

    function updateThemeButtonLabel(theme, button) {
        if (!button) return;
        const label = theme === 'light' ? 'Modo escuro' : 'Modo claro';
        const icon = theme === 'light' ? 'dark_mode' : 'light_mode';
        button.innerHTML = `<span class="material-symbols-outlined">${icon}</span>`;
        button.title = label;
        button.setAttribute('aria-label', label);
    }

    function applyTheme(theme) {
        const resolvedTheme = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', resolvedTheme);
        document.documentElement.classList.toggle('light', resolvedTheme === 'light');
        document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
        document.body?.classList.toggle('theme-light', resolvedTheme === 'light');
        localStorage.setItem(THEME_KEY, resolvedTheme);

        const button = document.getElementById('themeToggle');
        if (button) {
            updateThemeButtonLabel(resolvedTheme, button);
        }
    }

    function toggleTheme() {
        const nextTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(nextTheme);
    }

    function createThemeToggle() {
        const theme = getStoredTheme();
        let button = document.getElementById('themeToggle');

        if (!button) {
            const headers = Array.from(document.querySelectorAll('header'));
            const targetHeader = headers[0];

            if (targetHeader) {
                button = document.createElement('button');
                button.id = 'themeToggle';
                button.type = 'button';
                button.className = 'theme-toggle-btn theme-toggle-btn--header';
                targetHeader.appendChild(button);
            } else {
                const wrapper = document.createElement('div');
                wrapper.className = 'theme-toggle-wrapper';
                button = document.createElement('button');
                button.id = 'themeToggle';
                button.type = 'button';
                button.className = 'theme-toggle-btn';
                wrapper.appendChild(button);
                document.body?.appendChild(wrapper);
            }
        }

        if (button) {
            button.addEventListener('click', toggleTheme);
            updateThemeButtonLabel(theme, button);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const theme = getStoredTheme();
        applyTheme(theme);
        createThemeToggle();
    });
})();
