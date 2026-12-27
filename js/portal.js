(() => {
    const names = ['Оконные комплектующие', 'Мебельные комплектующие', 'Дверные комплектующие', 'Лакокрасочные материалы', 'Дизайнерские решения', 'Бытовая техника', 'Распродажа'];
    const direction = document.querySelector('#portal-direction');
    const system = document.querySelector('#portal-system');
    const search = document.querySelector('#portal-search');
    const results = document.querySelector('#portal-results');
    const form = document.querySelector('#portal-request');
    const history = document.querySelector('#portal-history');
    const status = document.querySelector('#portal-status');
    direction.add(new Option('Все направления', ''));
    Object.keys(listingData).forEach(id => direction.add(new Option(names[id - 1], id)));
    function systems() {
        system.replaceChildren(new Option('Все группы', ''));
        if (direction.value) {
            listingData[direction.value].groups.forEach((g, i) => system.add(new Option(g[0], i)));
        }
        system.disabled = !direction.value;
    }
    function render() {
        results.replaceChildren();
        Object.entries(listingData).forEach(([id, data]) => {
            if (direction.value && direction.value !== id) return;
            data.groups.forEach((group, i) => {
                if (system.value !== '' && Number(system.value) !== i) return;
                const matches = group.slice(1).filter(name => `${group[0]} ${name}`.toLowerCase().includes(search.value.trim().toLowerCase()));
                matches.forEach(name => {
                    const link = document.createElement('a');
                    link.className = 'portal__tile';
                    link.href = `product.html?${new URLSearchParams({ cat: id, sub: i, name })}`;
                    const img = document.createElement('img');
                    img.src = data.images[i];
                    img.alt = '';
                    const title = document.createElement('strong');
                    title.textContent = name;
                    const meta = document.createElement('span');
                    meta.textContent = `${names[id - 1]} · ${group[0]}`;
                    link.append(img, title, meta);
                    results.append(link);
                });
            });
        });
        if (!results.children.length) results.textContent = 'Ничего не найдено.';
    }
    direction.onchange = () => { systems(); render(); };
    system.onchange = render;
    search.oninput = render;
    function read() {
        try { return JSON.parse(localStorage.getItem('tbm-portal-requests') || '[]'); }
        catch { return []; }
    }
    function showHistory() {
        history.replaceChildren();
        const requests = read();
        if (!requests.length) history.textContent = 'Заявок пока нет.';
        requests.forEach(r => {
            const p = document.createElement('p');
            p.textContent = `${r.date} · ${r.company} · ${r.items} · Сохранена локально`;
            history.append(p);
        });
    }
    form.elements.items.value = new URLSearchParams(location.search).get('item') || '';
    form.elements.email.value = JSON.parse(localStorage.getItem('tbm-session') || 'null') || '';
    form.onsubmit = e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        const requests = read();
        requests.unshift({ ...data, date: new Date().toLocaleString('ru-RU') });
        try {
            localStorage.setItem('tbm-portal-requests', JSON.stringify(requests));
            status.textContent = 'Заявка сохранена на этом устройстве. В CRM не отправлена.';
            showHistory();
        } catch { status.textContent = 'Не удалось сохранить заявку.'; }
    };
    systems();
    render();
    showHistory();
})();
