(() => {
    const params = new URLSearchParams(location.search);
    const categoryId = params.get('cat');
    const groupIndex = Number(params.get('sub'));
    const name = params.get('name');
    const data = listingData?.[categoryId];
    const group = data?.groups[groupIndex];

    if (!name || !group || !group.slice(1).includes(name)) return;

    const title = document.querySelector('.product-detail__content h1');
    const article = document.querySelector('.product-detail__article');
    const galleryImages = document.querySelectorAll('.product-gallery img');
    const specifications = document.querySelector('.product-specifications');
    const tabs = document.querySelector('.product-tabs');
    const price = document.querySelector('.purchase-box__price');
    const unit = document.querySelector('.purchase-box__unit');
    const buyButton = document.querySelector('[data-buy]');

    document.title = `${name} — ТБМ`;
    title.textContent = name;

    const image = data.images[groupIndex] || 'assets/Mask group.png';
    galleryImages.forEach(item => {
        item.src = image;
        item.alt = name;
    });

    const back = document.createElement('a');
    back.href = `listing.html?${new URLSearchParams({ cat: categoryId, sub: String(groupIndex) })}`;
    back.textContent = `Каталог › ${group[0]} › ${name}`;
    document.querySelector('.breadcrumbs--detail').replaceChildren(back);

    article.textContent = group[0];

    // В справочнике категорий нет достоверных цен и технических параметров.
    // Поэтому вместо выдуманных значений выводится «Цена по запросу».
    price.textContent = params.get('price') || 'Цена по запросу';
    unit.textContent = 'Стоимость уточняется у менеджера.';
    buyButton.dataset.productKey = `catalog:${categoryId}:${groupIndex}:${name}`;

    specifications.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = 'Характеристики:';
    const note = document.createElement('p');
    note.className = 'product-specifications__empty';
    note.textContent = 'Технические характеристики для этой позиции пока не заполнены.';
    specifications.append(heading, note);

    const oldHeading = tabs.querySelector('h4');
    oldHeading?.remove();
    tabs.querySelectorAll('p').forEach(item => item.remove());
    const tabsHeading = document.createElement('h4');
    tabsHeading.textContent = 'Характеристики товара';
    const tabsNote = document.createElement('p');
    tabsNote.textContent = 'Точные характеристики будут добавлены после уточнения данных поставщика.';
    tabs.append(tabsHeading, tabsNote);
    tabs.hidden = false;
})();
