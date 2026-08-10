/**
 * CORRE BRECHO — Autenticação (localStorage)
 * Gerencia cadastro, login e sessão via BrechoDB.
 */

function showToast(message, type) {
    const existing = document.getElementById('brecho-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'brecho-toast';
    toast.className = 'fixed top-6 right-6 z-[300] max-w-sm px-6 py-4 font-label-mono text-[12px] uppercase tracking-wider border-2 border-black brutal-shadow transition-all duration-300 translate-x-[120%]';

    if (type === 'error') {
        toast.classList.add('bg-secondary-container', 'text-white');
    } else {
        toast.classList.add('bg-primary', 'text-background');
    }

    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.remove('translate-x-[120%]');
        toast.classList.add('translate-x-0');
    });

    setTimeout(() => {
        toast.classList.remove('translate-x-0');
        toast.classList.add('translate-x-[120%]');
        setTimeout(() => toast.remove(), 350);
    }, 3000);
}

function buildRegisterData() {
    const storeFields = document.getElementById('register-store-fields');
    const activeStore = storeFields ? !storeFields.classList.contains('hidden') : false;
    const formData = {
        email: document.getElementById('register-email')?.value || '',
        senha: document.getElementById('register-password')?.value || '',
        confirmPassword: document.getElementById('register-confirm-password')?.value || ''
    };

    if (activeStore) {
        formData.nome_fantasia = document.getElementById('register-store-name')?.value || '';
        formData.cnpj = document.getElementById('register-store-cnpj')?.value || '';
        formData.whatsapp = document.getElementById('register-store-whatsapp')?.value || '';
        formData.localizacao = document.getElementById('register-store-location')?.value || '';
        formData.descricao = document.getElementById('register-store-description')?.value || '';
    } else {
        formData.nome = document.getElementById('register-user-name')?.value || '';
        formData.nick = document.getElementById('register-user-nick')?.value || '';
    }

    return { formData, isStore: activeStore };
}

function setSubmitButtonState(submitButton, isLoading, originalText) {
    if (!submitButton) return;
    submitButton.disabled = isLoading;
    submitButton.innerHTML = isLoading
        ? '<span class="material-symbols-outlined animate-spin">refresh</span>'
        : originalText;
}

async function handleLoginSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form?.querySelector('button[type="submit"]');
    const originalText = submitButton?.innerHTML || '';
    setSubmitButtonState(submitButton, true, originalText);

    const email = document.getElementById('login-email')?.value || '';
    const password = document.getElementById('login-password')?.value || '';

    try {
        const result = BrechoDB.login(email, password);
        if (result.success) {
            showToast(`Login bem-sucedido como ${result.type === 'usuario' ? 'comprador' : 'vendedor'}.`);
            form?.reset();
            setTimeout(() => {
                window.location.href = result.type === 'brecho' ? 'vendedor.html' : 'index.html';
            }, 800);
        } else {
            showToast(result.message || 'Usuário ou senha inválidos.', 'error');
        }
    } catch (err) {
        showToast(err.message || 'Usuário ou senha inválidos.', 'error');
    } finally {
        setSubmitButtonState(submitButton, false, originalText);
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form?.querySelector('button[type="submit"]');
    const originalText = submitButton?.innerHTML || '';
    setSubmitButtonState(submitButton, true, originalText);

    const { formData, isStore } = buildRegisterData();

    try {
        const result = isStore ? BrechoDB.registerStore(formData) : BrechoDB.registerUser(formData);
        if (result.success) {
            showToast(result.message);
            form?.reset();
            const loginTab = document.getElementById('tab-login');
            if (loginTab) loginTab.click();
            if (typeof toggleRegisterType === 'function') toggleRegisterType('user');
        } else {
            showToast(result.message || 'Erro ao realizar cadastro.', 'error');
        }
    } catch (err) {
        showToast(err.message || 'Erro ao realizar cadastro.', 'error');
    } finally {
        setSubmitButtonState(submitButton, false, originalText);
    }
}

function initAuth() {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }
    setupPasswordToggles();
}

function setupPasswordToggles() {
    const toggles = [
        { inputId: 'login-password', btnId: 'login-password-toggle' },
        { inputId: 'register-password', btnId: 'register-password-toggle' },
        { inputId: 'register-confirm-password', btnId: 'register-confirm-password-toggle' }
    ];

    toggles.forEach(({ inputId, btnId }) => {
        const input = document.getElementById(inputId);
        const btn = document.getElementById(btnId);
        if (!input || !btn) return;

        const icon = btn.querySelector('.material-symbols-outlined');

        btn.addEventListener('click', () => {
            if (input.type === 'password') {
                input.type = 'text';
                btn.setAttribute('aria-label', 'Esconder senha');
                if (icon) icon.textContent = 'visibility_off';
            } else {
                input.type = 'password';
                btn.setAttribute('aria-label', 'Mostrar senha');
                if (icon) icon.textContent = 'visibility';
            }
            input.focus();
        });
    });
}

window.BrechoAuth = { showToast };
window.addEventListener('DOMContentLoaded', initAuth);
