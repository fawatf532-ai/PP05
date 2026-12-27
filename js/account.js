(() => {
    const read = (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const parsePrice = value => {
        const normalized = String(value || '').replace(/\s/g, '').replace(/[^\d,.-]/g, '').replace(',', '.');
        if (!normalized) return null;
        const parsed = Number(normalized);
        return Number.isFinite(parsed) ? parsed : null;
    };
    const cartKey = 'tbm-cart';
    const page = document.querySelector('#account-page');
    const cartPage = document.querySelector('#cart-page');
    const dialog = document.createElement('dialog');
    dialog.className = 'account-dialog';
    document.body.append(dialog);
    function form(target, register = false) {
        target.innerHTML = `<form class="account-form" novalidate><h2>${register ? 'Регистрация' : 'Вход'}</h2>
      ${register ? '<label>Имя<input name="name" required></label>' : ''}
      <label>Email<input name="email" type="email" required></label>
      <label>Пароль<input name="password" type="password" minlength="6" required></label>
      ${register ? '<label>Повторите пароль<input name="confirm" type="password" required></label>' : ''}
      <button class="account-submit">${register ? 'Зарегистрироваться' : 'Войти'}</button>
      <button type="button" data-switch>${register ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}</button><p role="status"></p></form>`;
        target.querySelector('[data-switch]').onclick = () => form(target, !register);
        const accountForm = target.querySelector('form');
        accountForm.onsubmit = async (e) => {
            e.preventDefault();
            if (!window.validateAccountForm(accountForm))
                return;
            const data = new FormData(e.target);
            const email = data.get('email').trim().toLowerCase();
            const users = read('tbm-users', {});
            const status = target.querySelector('[role=status]');
            if (!crypto.subtle) {
                status.textContent = 'Для входа откройте сайт через localhost или HTTPS.';
                return;
            }
            const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email + ':' + data.get('password'))))).map(x => x.toString(16).padStart(2, '0')).join('');
            if (register) {
                if (users[email]) {
                    status.textContent = 'Email уже зарегистрирован';
                    return;
                }
                users[email] = { hash, name: data.get('name') };
                save('tbm-users', users);
            }
            else if (!users[email] || users[email].hash !== hash) {
                status.textContent = 'Неверный email или пароль';
                return;
            }
            save('tbm-session', email);
            if (page)
                location.href = 'index.html';
            else {
                dialog.close();
                update();
            }
        };
    }
    function update() {
        const email = read('tbm-session', null);
        const items = read(cartKey, []);
        const admin = email === 'admin@tbm.local' && Boolean(read('tbm-users', {})[email]);
        document.querySelectorAll('[data-admin-link]').forEach(link => { link.hidden = !admin; });
        const adminPage = document.querySelector('#admin-page');
        if (adminPage) {
            adminPage.hidden = !admin;
            document.querySelector('#admin-denied').hidden = admin;
        }
        document.querySelectorAll('[data-auth]').forEach(b => {
            b.title = email ? 'Выйти' : 'Войти';
            b.onclick = () => {
                if (email) {
                    if (confirm('Выйти из аккаунта?')) {
                        save('tbm-session', null);
                        location.reload();
                    }
                    return;
                }
                if (matchMedia('(max-width: 600px)').matches) {
                    location.href = 'account.html';
                    return;
                }
                dialog.innerHTML = '<button class="account-close" aria-label="Закрыть">×</button><div></div>';
                dialog.querySelector('button').onclick = () => dialog.close();
                form(dialog.lastElementChild);
                dialog.showModal();
            };
        });
        document.querySelectorAll('[data-cart]').forEach(b => { b.querySelector('sup').textContent = items.reduce((a, x) => a + x.qty, 0); b.onclick = () => location.href = 'cart.html'; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            b.click();
        } }; });
    }
    if (page)
        form(page);
    const buy = document.querySelector('[data-buy]');
    if (buy) {
        buy.onclick = () => {
            const name = document.querySelector('.product-detail__content h1')?.textContent.trim() || document.querySelector('h1')?.textContent.trim() || 'Товар';
            const price = document.querySelector('.purchase-box__price')?.textContent.trim() || 'Цена по запросу';
            const quantityInput = document.querySelector('[data-quantity]');
            const quantity = Math.min(999, Math.max(1, Number.parseInt(quantityInput?.value || '1', 10) || 1));
            const productKey = buy.dataset.productKey || `name:${name.toLocaleLowerCase('ru-RU')}`;
            const image = document.querySelector('.product-gallery__main img')?.getAttribute('src') || '';
            const items = read(cartKey, []);
            const item = items.find(entry => entry.productKey
                ? entry.productKey === productKey
                : entry.name === name);

            if (item) {
                item.qty = Math.min(999, (Number(item.qty) || 0) + quantity);
                item.price = price;
            } else {
                items.push({
                    productKey,
                    name,
                    price,
                    qty: quantity,
                    image,
                    url: location.href
                });
            }

            save(cartKey, items);
            update();
            if (confirm(`Добавлено в корзину: ${quantity} шт. Перейти в корзину?`)) {
                location.href = 'cart.html';
            }
        };
    }
    function renderCart() {
        if (!cartPage)
            return;
        const items = read(cartKey, []);
        cartPage.replaceChildren();
        if (!items.length) {
            cartPage.textContent = 'Корзина пуста';
            return;
        }
        let total = 0;
        let hasUnknownPrice = false;
        items.forEach((item, i) => {
            const row = document.createElement('div');
            row.className = 'cart-row';
            const label = document.createElement('span');
            label.textContent = `${item.name} — ${item.price} × ${item.qty}`;
            row.append(label);
            const numericPrice = parsePrice(item.price);
            if (numericPrice !== null) {
                total += numericPrice * (Number(item.qty) || 1);
            } else {
                hasUnknownPrice = true;
            }
            for (const [text, action] of [['−', () => item.qty = Math.max(1, item.qty - 1)], ['+', () => item.qty++], ['Удалить', () => items.splice(i, 1)]]) {
                const b = document.createElement('button');
                b.textContent = text;
                b.onclick = () => { action(); save(cartKey, items); renderCart(); };
                row.append(b);
            }
            cartPage.append(row);
        });
        const sum = document.createElement('h2');
        sum.textContent = `Итого: ${new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(total)} ₽${hasUnknownPrice ? ' + товары с ценой по запросу' : ''}`;
        cartPage.append(sum);
    }
    update();
    renderCart();
})();
(() => {
    const key = 'tbm-favorites';
    const read = () => JSON.parse(localStorage.getItem(key) || '[]');
    const save = items => localStorage.setItem(key, JSON.stringify(items));
    const page = document.querySelector('#favorites-page');
    const controls = [];
    function refresh() {
        const items = read();
        document.querySelectorAll('[data-favorites] sup').forEach(el => el.textContent = items.length);
        controls.forEach(({ button, item }) => {
            const active = items.some(x => x.id === item.id);
            button.textContent = active ? '♥' : '♡';
            button.setAttribute('aria-pressed', String(active));
            button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'В избранное');
        });
        if (!page)
            return;
        page.replaceChildren();
        if (!items.length) {
            page.textContent = 'В избранном пока ничего нет.';
            return;
        }
        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'cart-row';
            const img = document.createElement('img');
            img.src = item.image;
            img.alt = '';
            img.width = 80;
            const link = document.createElement('a');
            link.href = item.url;
            link.textContent = item.name + ' — ' + item.price;
            const b = document.createElement('button');
            b.textContent = 'Удалить';
            b.onclick = () => { save(read().filter(x => x.id !== item.id)); refresh(); };
            row.append(img, link, b);
            page.append(row);
        });
    }
    document.querySelectorAll('[data-favorites]').forEach(el => {
        el.style.cursor = 'pointer';
        el.onclick = () => location.href = 'favorites.html';
        el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            el.click();
        } };
    });
    document.querySelectorAll('.listing-card, .product-card').forEach(card => {
        const title = card.querySelector('.product-card__title');
        const price = card.querySelector('.product-card__price');
        const img = card.querySelector('.product-card__image img');
        if (!title || !price || !img)
            return;
        const item = { name: title.textContent.trim(), price: price.textContent.trim(), image: img.getAttribute('src'), url: card.querySelector('.card-detail-link')?.href || card.getAttribute('href') || 'product.html' };
        item.id = item.name + '|' + item.image;
        const old = card.querySelector('.listing-card__favorite');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'favorite-toggle';
        if (old)
            old.replaceWith(button);
        else
            card.querySelector('.product-card__image').append(button);
        controls.push({ button, item });
        button.onclick = e => { e.preventDefault(); e.stopPropagation(); const items = read(); save(items.some(x => x.id === item.id) ? items.filter(x => x.id !== item.id) : [...items, item]); refresh(); };
    });
    refresh();
})();
