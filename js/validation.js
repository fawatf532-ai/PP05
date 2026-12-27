// Проверка полей форм входа и регистрации.
window.validateAccountForm = function (form) {
    const fields = form.querySelectorAll('input');
    let firstInvalid = null;
    fields.forEach(function (input) {
        let error = input.nextElementSibling;
        if (!error || !error.classList.contains('account-form__error')) {
            error = document.createElement('span');
            error.className = 'account-form__error';
            error.setAttribute('aria-live', 'polite');
            input.after(error);
            input.addEventListener('input', function () {
                error.textContent = '';
                input.removeAttribute('aria-invalid');
            });
        }
        let message = '';
        if (!input.value.trim())
            message = 'Заполните поле';
        else if (input.name === 'email' && input.validity.typeMismatch)
            message = 'Введите корректный email';
        else if (input.name === 'password' && input.value.length < 6)
            message = 'Минимум 6 символов';
        else if (input.name === 'confirm' && input.value !== form.elements.password.value)
            message = 'Пароли не совпадают';
        error.textContent = message;
        if (message) {
            input.setAttribute('aria-invalid', 'true');
            if (!firstInvalid)
                firstInvalid = input;
        }
        else
            input.removeAttribute('aria-invalid');
    });
    if (firstInvalid)
        firstInvalid.focus();
    return !firstInvalid;
};
