(() => {
    const data = document.getElementById('category-data');
    if (!data)
        return;
    const groups = JSON.parse(data.textContent);
    const query = new URLSearchParams(location.search);
    if (!query.has('sub'))
        return;
    const group = groups[Number(query.get('sub'))];
    if (!group)
        return;
    const grid = document.querySelector('.category-grid');
    const detail = document.querySelector('.category-detail');
    grid.hidden = true;
    grid.style.display = 'none';
    detail.hidden = false;
    const back = document.createElement('a');
    back.href = location.pathname.split('/').pop();
    back.textContent = '← Все категории';
    detail.append(back);
    const heading = document.createElement('h2');
    heading.textContent = query.has('item') && group[Number(query.get('item')) + 1] || group[0];
    detail.append(heading);
    group.slice(1).forEach((name, index) => {
        const link = document.createElement('a');
        link.textContent = name;
        link.href = '?sub=' + query.get('sub') + '&item=' + index;
        detail.append(link);
    });
    const catalog = document.createElement('a');
    catalog.href = 'listing.html';
    catalog.textContent = 'Перейти к общему каталогу товаров';
    detail.append(catalog);
})();
