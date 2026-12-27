(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    let product = null;

    if (id) {
        try {
            const products = JSON.parse(localStorage.getItem('tbm-products-v1') || '[]');
            product = Array.isArray(products) ? products.find(item => item.id === id) : null;
        } catch {
            product = null;
        }

        if (!product) {
            document.querySelector('.product-detail__content h1').textContent = 'Товар не найден';
            document.querySelector('.purchase-box').hidden = true;
            document.querySelector('.product-tabs').hidden = true;
            return;
        }
    }

    if (!product && params.get('card') !== '1') return;

    const name = product?.name || params.get('name');
    const image = product?.image || params.get('image') || 'assets/Mask group.png';
    if (!name) return;

    document.title = `${name} — ТБМ`;
    document.querySelector('.product-detail__content h1').textContent = name;

    document.querySelectorAll('.product-gallery img').forEach(item => {
        item.src = image;
        item.alt = name;
    });

    const article = document.querySelector('.product-detail__article');
    article.textContent = product?.category || 'Товар каталога';

    const price = document.querySelector('.purchase-box__price');
    const unit = document.querySelector('.purchase-box__unit');
    const buyButton = document.querySelector('[data-buy]');
    price.textContent = product?.price || params.get('price') || 'Цена по запросу';
    unit.textContent = price.textContent === 'Цена по запросу'
        ? 'Стоимость уточняется у менеджера.'
        : 'Цена указана за 1 шт.';
    buyButton.dataset.productKey = product?.id
        ? `admin:${product.id}`
        : `featured:${name.toLocaleLowerCase('ru-RU')}`;

    const characteristics = product?.characteristics || {};
    const labels = [
        ['article', 'Артикул'],
        ['brand', 'Бренд'],
        ['material', 'Материал'],
        ['productType', 'Тип товара'],
        ['dimensions', 'Размеры'],
        ['density', 'Плотность'],
        ['weight', 'Вес'],
        ['coating', 'Покрытие'],
        ['color', 'Цвет'],
        ['purpose', 'Назначение'],
        ['description', 'Описание']
    ];
    const values = labels
        .map(([key, label]) => ({ label, value: String(characteristics[key] || '').trim() }))
        .filter(item => item.value);

    function renderCharacteristics(container, headingText, includeHeading) {
        if (!container) return;
        container.replaceChildren();

        if (includeHeading) {
            const heading = document.createElement('h3');
            heading.textContent = headingText;
            container.append(heading);
        }

        if (!values.length) {
            const empty = document.createElement('p');
            empty.textContent = 'Характеристики пока не заполнены.';
            container.append(empty);
            return;
        }

        values.forEach(item => {
            const row = document.createElement('p');
            const label = document.createElement('span');
            const value = document.createElement('b');
            label.textContent = item.label;
            value.textContent = item.value;
            row.append(label, value);
            container.append(row);
        });
    }

    renderCharacteristics(document.querySelector('.product-specifications'), 'Характеристики:', true);

    const tabs = document.querySelector('.product-tabs');
    tabs.hidden = false;
    const oldHeading = tabs.querySelector('h4');
    oldHeading?.remove();
    tabs.querySelectorAll('p').forEach(item => item.remove());

    const tabsHeading = document.createElement('h4');
    tabsHeading.textContent = 'Характеристики товара';
    tabs.append(tabsHeading);
    values.forEach(item => {
        const row = document.createElement('p');
        const label = document.createElement('span');
        const value = document.createElement('b');
        label.textContent = item.label;
        value.textContent = item.value;
        row.append(label, value);
        tabs.append(row);
    });
    if (!values.length) {
        const empty = document.createElement('p');
        empty.textContent = 'Характеристики пока не заполнены.';
        tabs.append(empty);
    }

    const breadcrumb = document.createElement('a');
    breadcrumb.href = product?.categoryId
        ? `listing.html?${new URLSearchParams({ cat: product.categoryId })}`
        : 'index.html';
    breadcrumb.textContent = `Каталог › ${product?.category || 'Товар'} › ${name}`;
    document.querySelector('.breadcrumbs--detail').replaceChildren(breadcrumb);
})();
