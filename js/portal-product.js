(() => {
    const title = document.querySelector('.product-detail__content h1');
    if (!title) return;
    const link = document.createElement('a');
    link.textContent = 'Запросить оптовую цену';
    link.href = `portal.html?${new URLSearchParams({ item: title.textContent.trim() })}#requests`;
    link.style.cssText = 'display:inline-block;margin:12px 0;color:#007f80;text-decoration:underline';
    title.after(link);
})();
