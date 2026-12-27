(() => {
    const $ = id => document.getElementById(id);
    const n = id => Math.max(0, Number($(id).value) || 0);
    function calculate() {
        const volume = n('length') * n('width') * n('height') / 1000000;
        const cost = Number($('zone').value) + n('weight') * 10 + (volume >= 0.5 ? 500 : 0);
        $('delivery-result').textContent = `Примерная стоимость: ${cost.toLocaleString('ru-RU')} ₽`;
        const face = n('block-l') * n('block-h') / 10000;
        $('blocks-result').textContent = face ? `Потребуется: ${Math.ceil(n('area') / face * (1 + n('reserve') / 100))} шт.` : 'Укажите размеры блока больше нуля.';
    }
    document.querySelectorAll('input, select').forEach(input => input.addEventListener('input', calculate));
    calculate();
    let reviews = [];
    try { reviews = JSON.parse(localStorage.getItem('tbm-reviews') || '[]'); } catch {}
    function render() {
        $('reviews').replaceChildren();
        reviews.forEach(text => { const p = document.createElement('p'); p.textContent = text; $('reviews').append(p); });
    }
    $('review').addEventListener('submit', event => {
        event.preventDefault();
        const text = $('review-text').value.trim();
        if (!text) return;
        reviews.push(text); localStorage.setItem('tbm-reviews', JSON.stringify(reviews));
        $('review').reset(); render();
    });
    render();
})();
