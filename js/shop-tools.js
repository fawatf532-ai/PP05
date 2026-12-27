(() => {
    const el = (tag, text) => {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        return node;
    };
    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
        catch { return fallback; }
    };
    const wholesale = () => {
        const email = read('tbm-session', '');
        return Boolean(email && read('tbm-users', {})[email]?.wholesale === true);
    };
    const panel = title => {
        const section = el('section');
        section.className = 'shop-tools';
        section.append(el('h2', title));
        return section;
    };
    const field = (parent, title, type, value) => {
        const label = el('label', title);
        const input = el('input');
        input.type = type;
        input.value = value;
        if (type === 'number') { input.min = '0'; input.step = 'any'; }
        label.append(input);
        parent.append(label);
        return input;
    };
    const grid = document.querySelector('#listing-grid');
    if (grid) {
        const section = panel('Подбор товара');
        const fields = el('div'); fields.className = 'shop-tools__fields';
        const search = field(fields, 'Тип / название', 'search', '');
        const size = field(fields, 'Размер, мм (демо)', 'number', '');
        const max = field(fields, 'Цена до, ₽', 'number', '');
        const purpose = field(fields, 'Назначение', 'text', '');
        const reset = el('button', 'Сбросить'); reset.type = 'button'; fields.append(reset);
        const status = el('p'); status.setAttribute('role', 'status');
        section.append(fields, status, el('p', 'Размеры и цены в подборе демонстрационные.'));
        grid.before(section);
        const apply = () => {
            let count = 0;
            const group = document.querySelector('#listing-sub')?.selectedOptions[0]?.textContent || '';
            [...grid.children].forEach((card, i) => {
                const name = card.textContent.toLowerCase();
                const data = listingData[document.querySelector('#listing-category').value];
                const groupData = data.groups[Number(document.querySelector('#listing-sub').value)];
                const originalIndex = Math.max(0, groupData.slice(1).indexOf(card.querySelector('.product-card__title').textContent));
                const price = (1000 + originalIndex * 250) * (wholesale() ? 0.9 : 1);
                const dimension = 100 + originalIndex * 50;
                const match = name.includes(search.value.toLowerCase()) &&
                    (!size.value || dimension === Number(size.value)) &&
                    (!max.value || price <= Number(max.value)) &&
                    group.toLowerCase().includes(purpose.value.toLowerCase());
                card.hidden = !match;
                card.style.display = match ? '' : 'none';
                if (match) count++;
                let meta = card.querySelector('.shop-meta');
                if (!meta) { meta = el('small'); meta.className = 'shop-meta'; card.append(meta); }
                meta.textContent = `${price.toLocaleString('ru-RU')} ₽ · ${dimension} мм`;
            });
            status.textContent = `Найдено: ${count}`;
        };
        fields.addEventListener('input', apply);
        reset.onclick = () => { [search, size, max, purpose].forEach(x => x.value = ''); apply(); };
        new MutationObserver(apply).observe(grid, { childList: true });
        apply();
    }
    const product = document.querySelector('.product-detail');
    if (product) {
        const title = product.querySelector('h1')?.textContent.trim();
        const params = new URLSearchParams(location.search);
        const group = typeof listingData !== 'undefined' && listingData[params.get('cat')]?.groups[Number(params.get('sub'))];
        const dynamic = Boolean(group && params.get('name'));
        const index = dynamic ? Math.max(0, group.slice(1).indexOf(title)) : 0;
        const price = dynamic ? (1000 + index * 250) * (wholesale() ? 0.9 : 1) : Number((product.querySelector('.purchase-box__price')?.textContent || params.get('price') || '0').replace(/[^0-9.,]/g, '').replace(',', '.'));
        const section = panel('Технический паспорт');
        const table = el('table');
        const rows = [['Товар', title], ['Тип', group?.[0] || 'Комплектующие'], ['Размер', dynamic ? `${100 + index * 50} мм (пример)` : 'Не указан'], ['Плотность', 'Не указана'], ['Вес', 'Не указан']];
        rows.forEach(([key, value]) => { const tr = el('tr'); tr.append(el('th', key), el('td', value)); table.append(tr); });
        section.append(table);
        const download = el('button', 'Скачать паспорт (TXT)');
        download.onclick = () => {
            const blob = new Blob(['Демонстрационный паспорт\n' + rows.map(r => r.join(': ')).join('\n')], {type: 'text/plain;charset=utf-8'});
            const url = URL.createObjectURL(blob); const a = el('a'); a.href = url; a.download = 'passport.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
        section.append(download);
        if (dynamic && price > 0) {
            section.append(el('p', `Демонстрационная цена: ${price} ₽`));
            const buy = el('button', 'В корзину'); const status = el('p');
            buy.onclick = () => {
                const cart = read('tbm-cart', []); const item = cart.find(x => x.name === title);
                if (item) item.qty++; else cart.push({name: title, price: `${price} ₽`, qty: 1});
                localStorage.setItem('tbm-cart', JSON.stringify(cart)); status.textContent = 'Добавлено в корзину';
            };
            section.append(buy, status);
        }
        product.after(section);
    }
})();
