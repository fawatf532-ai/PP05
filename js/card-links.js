(() => {
    document.querySelectorAll('.product-card').forEach(card => {
        const name = card.querySelector('.product-card__title')?.textContent.trim();
        const image = card.querySelector('.product-card__image img')?.getAttribute('src');
        const price = card.querySelector('.product-card__price')?.textContent.trim() || '';
        if (!name || !image) return;
        const link = document.createElement('a');
        link.className = 'card-detail-link';
        link.href = 'product.html?' + new URLSearchParams({ card: '1', name, image, price });
        link.setAttribute('aria-label', 'Открыть товар: ' + name);
        link.style.cssText = 'position:absolute;inset:0;z-index:1;border-radius:inherit';
        card.append(link);
    });
})();
