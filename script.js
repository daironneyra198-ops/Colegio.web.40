// Inicializa animaciones AOS y maneja el comportamiento de acordeón en preguntas frecuentes.
// - AOS.init(): activa animaciones al hacer scroll.
// - Cada .faq-pregunta puede abrir/cerrar su respuesta asociada.
// - Se asegura de que solo una respuesta esté abierta al mismo tiempo.

document.addEventListener('DOMContentLoaded', function() {
    AOS.init({
        once: true,
        duration: 800,
        easing: 'ease-out-cubic'    });

    document.querySelectorAll('.faq-pregunta').forEach(function(button) {
        button.addEventListener('click', function() {
            const answer = this.nextElementSibling;
            const isOpen = this.classList.contains('active');

            document.querySelectorAll('.faq-pregunta').forEach(function(item) {
                item.classList.remove('active');
                item.nextElementSibling.style.maxHeight = null;
            });

            if (!isOpen) {
                this.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // Resaltar el enlace del menú correspondiente a la sección visible
    const navLinks = document.querySelectorAll('.navbar .nav-link');
    function getSection(link) {
        try { return document.querySelector(link.getAttribute('href')); } catch (e) { return null; }
    }

    function activateNav() {
        const fromTop = window.scrollY + 96; // offset por header
        navLinks.forEach(link => {
            const section = getSection(link);
            if (!section) return;
            const top = section.offsetTop;
            const bottom = top + section.offsetHeight;
            if (top <= fromTop && bottom > fromTop) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    }

    activateNav();
    window.addEventListener('scroll', activateNav, { passive: true });

    // Cerrar el menú colapsado en móviles cuando se selecciona un enlace
    const menuCollapse = document.getElementById('menuPrincipal');
    if (menuCollapse) {
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                const toggler = document.querySelector('.navbar-toggler');
                if (toggler && window.getComputedStyle(toggler).display !== 'none') {
                    // usa la API de bootstrap para cerrar el collapse
                    if (window.bootstrap && typeof window.bootstrap.Collapse === 'function') {
                        const bsCollapse = new bootstrap.Collapse(menuCollapse, { toggle: false });
                        bsCollapse.hide();
                    }
                }
            });
        });
    }

    // Validación personalizada del formulario de contacto (solo JS)
    function showFieldError(id, message) {
        const el = document.getElementById('error-' + id);
        if (el) el.textContent = message || '';
    }

    function clearAllFieldErrors() {
        ['nombre','correo','telefono','asunto','mensaje'].forEach(id => showFieldError(id, ''));
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            clearAllFieldErrors();
            let hasError = false;

            const nombre = (document.getElementById('nombre') || {}).value || '';
            const correo = (document.getElementById('correo') || {}).value || '';
            const telefono = (document.getElementById('telefono') || {}).value || '';
            const asunto = (document.getElementById('asunto') || {}).value || '';
            const mensaje = (document.getElementById('mensaje') || {}).value || '';

            if (nombre.trim().length < 3) {
                showFieldError('nombre', 'Ingresa tu nombre completo (mínimo 3 caracteres).');
                hasError = true;
            }

            if (!validateEmail(correo.trim())) {
                showFieldError('correo', 'Ingresa un correo válido que contenga @ y un dominio.');
                hasError = true;
            }

            if (!/^\d{9}$/.test(telefono.trim())) {
                showFieldError('telefono', 'Ingresa un teléfono de 9 dígitos (solo números).');
                hasError = true;
            }

            if (!asunto) {
                showFieldError('asunto', 'Selecciona un asunto.');
                hasError = true;
            }

            if (mensaje.trim().length < 6) {
                showFieldError('mensaje', 'Escribe un mensaje más detallado (mínimo 6 caracteres).');
                hasError = true;
            }

            if (hasError) {
                e.preventDefault();
                const firstError = document.querySelector('.field-error:not(:empty)');
                if (firstError) {
                    const inputId = firstError.id.replace('error-','');
                    const field = document.getElementById(inputId);
                    if (field) field.focus();
                }
            }
        });
    }

    // Limitar el campo teléfono a 9 dígitos y permitir solo números
    const telefonoEl = document.getElementById('telefono');
    if (telefonoEl) {
        // Al ingresar: eliminar caracteres no numéricos y recortar a 9
        telefonoEl.addEventListener('input', function() {
            const cleaned = this.value.replace(/\D/g, '').slice(0, 9);
            if (this.value !== cleaned) this.value = cleaned;
        });

        // Evitar pegar texto inválido
        telefonoEl.addEventListener('paste', function(e) {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text') || '';
            const cleaned = paste.replace(/\D/g, '').slice(0, 9);
            this.value = (this.value + cleaned).replace(/\D/g, '').slice(0,9);
        });

        // Evitar teclas no numéricas (permite navegación y control)
        telefonoEl.addEventListener('keydown', function(e) {
            const allowed = ['Backspace','ArrowLeft','ArrowRight','Delete','Tab'];
            if (allowed.indexOf(e.key) !== -1) return;
            if (/^\d$/.test(e.key) && this.value.length < 9) return;
            e.preventDefault();
        });
    }
});
