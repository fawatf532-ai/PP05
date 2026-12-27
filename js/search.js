(() => {
    const form = document.querySelector('.site-search');
    if (!form) return;

    const input = form.querySelector('input[name="q"]');
    const panel = form.querySelector('.site-search__suggestions');
    const categoryNames = [
        'Оконные комплектующие',
        'Мебельные комплектующие',
        'Дверные комплектующие',
        'Лакокрасочные материалы',
        'Дизайнерские решения',
        'Бытовая техника',
        'Распродажа'
    ];

    const normalize = value => String(value || '')
        .toLocaleLowerCase('ru-RU')
        .replace(/ё/g, 'е')
        .replace(/\s+/g, ' ')
        .trim();

    const makeIndex = () => {
        const entries = [];

        if (typeof listingData !== 'undefined') {
            Object.entries(listingData).forEach(([categoryId, data]) => {
                const categoryName = categoryNames[Number(categoryId) - 1] || `Категория ${categoryId}`;
                entries.push({
                    label: categoryName,
                    type: 'Категория',
                    detail: 'Перейти в каталог категории',
                    href: `category-${categoryId}.html`
                });

                data.groups.forEach((group, groupIndex) => {
                    const groupName = group[0];
                    entries.push({
                        label: groupName,
                        type: 'Раздел каталога',
                        detail: categoryName,
                        href: `listing.html?${new URLSearchParams({ cat: categoryId, sub: groupIndex })}`
                    });

                    group.slice(1).forEach(itemName => {
                        entries.push({
                            label: itemName,
                            type: 'Подкатегория',
                            detail: `${categoryName} · ${groupName}`,
                            href: `product.html?${new URLSearchParams({ cat: categoryId, sub: groupIndex, name: itemName })}`
                        });
                    });
                });
            });
        }

        // The demo homepage contains these featured catalog cards.
        const featured = [{
            name: 'Петля Maxbar',
            price: '1 839 ₽',
            image: 'assets/Mask group.png'
        }, {
            name: 'Ручка оконная COMFORT с блокиратором, бел. RAL9010',
            price: '1 567.80 ₽',
            image: 'assets/Mask group-9.png'
        }];

        let storedProducts = [];
        try {
            const parsed = JSON.parse(localStorage.getItem('tbm-products-v1') || '[]');
            if (Array.isArray(parsed)) storedProducts = parsed;
        } catch (error) {
            storedProducts = [];
        }

        [...featured, ...storedProducts].forEach(product => {
            if (!product || !product.name) return;
            const image = product.image || 'assets/Mask group.png';
            const params = new URLSearchParams({
                card: '1',
                name: product.name,
                image,
                price: product.price || ''
            });
            entries.push({
                label: product.name,
                type: 'Товар',
                detail: product.category || 'Каталог товаров',
                href: `product.html?${storedProducts.includes(product) ? new URLSearchParams({ id: product.id }) : params}`
            });
        });

        return entries;
    };

    const index = makeIndex();
    let activeIndex = -1;
    let visibleItems = [];

    const setExpanded = expanded => {
        input.setAttribute('aria-expanded', String(expanded));
        panel.hidden = !expanded;
    };

    const close = () => {
        activeIndex = -1;
        visibleItems = [];
        panel.replaceChildren();
        setExpanded(false);
    };

    const getRank = (label, query) => {
        const text = normalize(label);
        if (text === query) return 0;
        if (text.startsWith(query)) return 1;
        if (text.split(' ').some(word => word.startsWith(query))) return 2;
        if (text.includes(query)) return 3;
        return 99;
    };

    const highlight = (container, label, query) => {
        const original = String(label);
        const lower = normalize(original);
        const normalizedQuery = normalize(query);
        const start = lower.indexOf(normalizedQuery);

        if (start < 0) {
            container.textContent = original;
            return;
        }

        container.append(document.createTextNode(original.slice(0, start)));
        const mark = document.createElement('mark');
        mark.textContent = original.slice(start, start + normalizedQuery.length);
        container.append(mark, document.createTextNode(original.slice(start + normalizedQuery.length)));
    };

    const choose = item => {
        if (!item) return;
        window.location.href = item.href;
    };

    const render = () => {
        const query = normalize(input.value);
        activeIndex = -1;
        panel.replaceChildren();
        visibleItems = [];

        if (query.length < 1) {
            close();
            return;
        }

        const ranked = index
            .map((item, order) => ({ item, order, rank: getRank(item.label, query) }))
            .filter(result => result.rank < 99)
            .sort((a, b) => a.rank - b.rank || a.order - b.order);

        const seen = new Set();
        visibleItems = ranked.filter(result => {
            const key = result.item.type === 'Товар'
                ? `${normalize(result.item.label)}|${result.item.type}`
                : `${normalize(result.item.label)}|${result.item.href}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        }).slice(0, 8).map(result => result.item);

        if (!visibleItems.length) {
            const empty = document.createElement('div');
            empty.className = 'site-search__empty';
            empty.textContent = `Ничего не найдено. Нажмите Enter, чтобы искать «${input.value.trim()}».`;
            panel.append(empty);
            setExpanded(true);
            return;
        }

        visibleItems.forEach((item, itemIndex) => {
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'site-search__option';
            option.setAttribute('role', 'option');
            option.dataset.index = String(itemIndex);
            option.setAttribute('aria-selected', 'false');

            const text = document.createElement('span');
            text.className = 'site-search__option-text';
            const label = document.createElement('span');
            label.className = 'site-search__option-label';
            highlight(label, item.label, input.value);
            const detail = document.createElement('small');
            detail.className = 'site-search__option-detail';
            detail.textContent = item.detail;
            text.append(label, detail);

            const type = document.createElement('span');
            type.className = 'site-search__option-type';
            type.textContent = item.type;
            option.append(text, type);
            option.addEventListener('click', () => choose(item));
            panel.append(option);
        });

        setExpanded(true);
    };

    const setActive = nextIndex => {
        if (!visibleItems.length) return;
        activeIndex = (nextIndex + visibleItems.length) % visibleItems.length;
        panel.querySelectorAll('.site-search__option').forEach((option, index) => {
            const active = index === activeIndex;
            option.classList.toggle('is-active', active);
            option.setAttribute('aria-selected', String(active));
        });
    };

    input.addEventListener('input', render);
    input.addEventListener('focus', () => {
        if (input.value.trim()) render();
    });

    input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
            if (panel.hidden) render();
            setActive(activeIndex + 1);
            event.preventDefault();
        } else if (event.key === 'ArrowUp') {
            setActive(activeIndex < 0 ? visibleItems.length - 1 : activeIndex - 1);
            event.preventDefault();
        } else if (event.key === 'Escape') {
            close();
        } else if (event.key === 'Enter' && input.value.trim()) {
            event.preventDefault();
            if (activeIndex >= 0 && visibleItems[activeIndex]) {
                choose(visibleItems[activeIndex]);
            } else {
                window.location.href = `listing.html?${new URLSearchParams({ q: input.value.trim() })}`;
            }
        }
    });

    form.addEventListener('submit', event => {
        event.preventDefault();
        const query = input.value.trim();
        if (!query) return;
        if (activeIndex >= 0 && visibleItems[activeIndex]) {
            choose(visibleItems[activeIndex]);
            return;
        }
        window.location.href = `listing.html?${new URLSearchParams({ q: query })}`;
    });

    document.addEventListener('pointerdown', event => {
        if (!form.contains(event.target)) close();
    });

    const initialQuery = new URLSearchParams(window.location.search).get('q');
    if (initialQuery) input.value = initialQuery;
})();
