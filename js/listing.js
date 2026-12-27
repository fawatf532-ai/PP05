(() => {
    const params = new URLSearchParams(location.search);
    const category = document.getElementById('listing-category');
    const sub = document.getElementById('listing-sub');
    const sort = document.getElementById('listing-sort');
    const grid = document.getElementById('listing-grid');
    const title = document.getElementById('listing-title');
    const crumb = document.getElementById('listing-crumb');

    if (!category || !sub || !sort || !grid || !title || !crumb) return;

    const names = [
        'Оконные комплектующие',
        'Мебельные комплектующие',
        'Дверные комплектующие',
        'Лакокрасочные материалы',
        'Дизайнерские решения',
        'Бытовая техника',
        'Распродажа'
    ];
    const searchTerm = normalize(params.get('q') || '');

    function normalize(value) {
        return String(value || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
    }

    Object.keys(listingData).forEach(id => {
        category.add(new Option(names[Number(id) - 1], id));
    });

    category.value = listingData[params.get('cat')] ? params.get('cat') : Object.keys(listingData)[0];

    function fillSub() {
        sub.replaceChildren();
        listingData[category.value].groups.forEach((group, index) => {
            sub.add(new Option(group[0], index));
        });
    }

    function createCard(item) {
        const card = document.createElement('a');
        card.href = item.href || `product.html?${new URLSearchParams({
            cat: item.categoryId,
            sub: item.groupIndex,
            name: item.name
        })}`;
        card.className = 'listing-card';
        card.setAttribute('aria-label', `Открыть товар: ${item.name}`);

        const image = document.createElement('div');
        image.className = 'product-card__image';
        const img = document.createElement('img');
        img.src = item.image || 'assets/Mask group.png';
        img.alt = item.name;
        image.append(img);

        const label = document.createElement('div');
        label.className = 'product-card__title';
        label.textContent = item.name;
        card.append(image, label);
        return card;
    }

    function renderSearchResults() {
        const results = [];
        const query = searchTerm;

        Object.entries(listingData).forEach(([categoryId, data]) => {
            const categoryName = names[Number(categoryId) - 1] || '';
            const categoryMatches = normalize(categoryName).includes(query);

            data.groups.forEach((group, groupIndex) => {
                const groupMatches = normalize(group[0]).includes(query);
                const leaves = group.slice(1);
                const matchedLeaves = leaves.filter(name => normalize(name).includes(query));
                const itemsToShow = categoryMatches || groupMatches
                    ? (leaves.length ? leaves : [group[0]])
                    : matchedLeaves;

                itemsToShow.forEach(name => {
                    results.push({
                        name,
                        categoryId,
                        groupIndex,
                        image: data.images[groupIndex] || 'assets/Mask group.png'
                    });
                });
            });
        });

        // Also search the demo product cards and products maintained in the local catalog.
        const featuredProducts = [{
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

        const seenProducts = new Set();
        [...featuredProducts, ...storedProducts].forEach(product => {
            if (!product || !product.name || !normalize(product.name).includes(query)) return;
            const key = normalize(product.name);
            if (seenProducts.has(key)) return;
            seenProducts.add(key);
            const image = product.image || 'assets/Mask group.png';
            const productParams = new URLSearchParams({
                card: '1',
                name: product.name,
                image,
                price: product.price || ''
            });
            results.push({
                name: product.name,
                image,
                href: `product.html?${storedProducts.includes(product) ? new URLSearchParams({ id: product.id }) : productParams}`
            });
        });

        if (sort.value === 'asc') {
            results.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        } else if (sort.value === 'desc') {
            results.sort((a, b) => b.name.localeCompare(a.name, 'ru'));
        }

        title.textContent = `Результаты поиска: ${params.get('q')}`;
        crumb.replaceChildren();
        const home = document.createElement('a');
        home.href = 'index.html';
        home.textContent = 'Главная';
        crumb.append(home, document.createTextNode(' › Результаты поиска'));
        category.disabled = true;
        sub.disabled = true;
        grid.replaceChildren();

        if (!results.length) {
            const empty = document.createElement('p');
            empty.className = 'listing-empty';
            empty.textContent = `По запросу «${params.get('q')}» ничего не найдено. Попробуйте изменить запрос.`;
            grid.append(empty);
            return;
        }

        results.forEach(item => grid.append(createCard(item)));
    }

    function renderCategory() {
        const data = listingData[category.value];
        const group = data.groups[Number(sub.value)] || data.groups[0];
        title.textContent = group[0];
        crumb.replaceChildren();

        const back = document.createElement('a');
        back.href = `category-${category.value}.html`;
        back.textContent = names[Number(category.value) - 1];
        crumb.append(back, ` › ${group[0]}`);

        let items = group.slice(1);
        if (!items.length) items = [group[0]];
        if (sort.value !== 'default') {
            items = [...items].sort((a, b) => a.localeCompare(b, 'ru') * (sort.value === 'asc' ? 1 : -1));
        }

        grid.replaceChildren();
        items.forEach(name => {
            grid.append(createCard({
                name,
                categoryId: category.value,
                groupIndex: Number(sub.value),
                image: data.images[Number(sub.value)] || 'assets/Mask group.png'
            }));
        });
        let saved = [];
        try {
            saved = JSON.parse(localStorage.getItem('tbm-products-v1') || '[]');
        } catch { saved = []; }
        if (Array.isArray(saved)) {
            saved.filter(item => String(item.categoryId || '') === category.value || item.category === names[Number(category.value) - 1])
                .sort((a, b) => sort.value === 'default' ? 0 : a.name.localeCompare(b.name, 'ru') * (sort.value === 'asc' ? 1 : -1))
                .forEach(item => grid.append(createCard({
                    name: item.name,
                    image: item.image,
                    href: `product.html?${new URLSearchParams({ id: item.id })}`
                })));
        }
    }

    function render() {
        if (searchTerm) {
            renderSearchResults();
        } else {
            renderCategory();
            const url = new URL(location.href);
            url.search = new URLSearchParams({ cat: category.value, sub: sub.value }).toString();
            history.replaceState(null, '', url);
        }
    }

    fillSub();
    if (sub.options[Number(params.get('sub'))]) {
        sub.value = params.get('sub') || '0';
    }

    if (searchTerm) {
        category.disabled = true;
        sub.disabled = true;
    }

    category.addEventListener('change', () => {
        fillSub();
        render();
    });
    sub.addEventListener('change', render);
    sort.addEventListener('change', render);
    document.getElementById('listing-reset').addEventListener('click', () => {
        if (searchTerm) {
            location.href = 'listing.html';
            return;
        }
        sub.value = '0';
        sort.value = 'default';
        render();
    });

    render();
})();
