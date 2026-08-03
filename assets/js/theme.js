(function () {
    'use strict';

    const THEME_KEY = 'corre-theme';
    const THEME_SELECTOR = '[data-theme]';

    function getStoredTheme() {
        return localStorage.getItem(THEME_KEY) || 'dark';
    }

    function applyTheme(theme) {
        const resolvedTheme = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', resolvedTheme);
        document.documentElement.classList.toggle('light', resolvedTheme === 'light');
        document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
        document.body?.classList.toggle('theme-light', resolvedTheme === 'light');
        localStorage.setItem(THEME_KEY, resolvedTheme);
        updateThemeButtonLabel(resolvedTheme);
    }

    function updateThemeButtonLabel(theme, button) {
        if (!button) return;
        const label = theme === 'light' ? 'Modo escuro' : 'Modo claro';
        const icon = theme === 'light' ? 'dark_mode' : 'light_mode';
        button.innerHTML = `<span class="material-symbols-outlined">${icon}</span>`;
        button.title = label;
        button.setAttribute('aria-label', label);
    }

    function createThemeToggle() {
        const theme = getStoredTheme();
        const headers = Array.from(document.querySelectorAll('header'));

        if (!headers.length) {
            if (!document.getElementById('themeToggle')) {
                const wrapper = document.createElement('div');
                wrapper.className = 'theme-toggle-wrapper';
                const button = document.createElement('button');
                button.id = 'themeToggle';
                button.type = 'button';
                button.className = 'theme-toggle-btn';
                button.addEventListener('click', () => {
                    const nextTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                    applyTheme(nextTheme);
                });
                wrapper.appendChild(button);
                document.body?.appendChild(wrapper);
                updateThemeButtonLabel(theme, button);
            }
            return;
        }

        headers.forEach((header, index) => {
            if (header.querySelector('.theme-toggle-btn')) return;

            const button = document.createElement('button');
            button.id = index === 0 ? 'themeToggle' : `themeToggle-${index}`;
            button.type = 'button';
            button.className = 'theme-toggle-btn theme-toggle-btn--header';
            button.addEventListener('click', () => {
                const nextTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                applyTheme(nextTheme);
            });

            header.appendChild(button);
            updateThemeButtonLabel(theme, button);
        });
    }

    function initPasswordVisibility() {
        document.querySelectorAll('input[type="password"]').forEach(input => {
            if (input.dataset.passwordToggle === 'true') return;

            const parent = input.parentElement;
            if (!parent) return;

            parent.classList.add('relative');
            input.dataset.passwordToggle = 'true';
            input.classList.add('pr-12');

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'password-toggle-btn';
            button.setAttribute('aria-label', 'Mostrar senha');
            button.innerHTML = '<span class="material-symbols-outlined">visibility</span>';
            button.addEventListener('click', () => {
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                button.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
                button.innerHTML = `<span class="material-symbols-outlined">${isPassword ? 'visibility_off' : 'visibility'}</span>`;
            });

            parent.appendChild(button);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const theme = getStoredTheme();
        applyTheme(theme);
        createThemeToggle();
        initPasswordVisibility();
    });
})();
