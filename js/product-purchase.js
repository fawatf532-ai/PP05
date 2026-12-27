(() => {
    const panel = document.querySelector('.purchase-box');
    if (!panel) return;

    const input = panel.querySelector('[data-quantity]');
    const decrement = panel.querySelector('[data-quantity-decrement]');
    const increment = panel.querySelector('[data-quantity-increment]');
    const priceElement = panel.querySelector('.purchase-box__price');
    const totalElement = panel.querySelector('[data-selected-total]');

    function parsePrice(value) {
        const normalized = String(value || '')
            .replace(/\s/g, '')
            .replace(/[^\d,.-]/g, '')
            .replace(',', '.');
        if (!normalized) return null;
        const valueAsNumber = Number(normalized);
        return Number.isFinite(valueAsNumber) ? valueAsNumber : null;
    }

    function getQuantity() {
        const value = Number.parseInt(input.value, 10);
        return Math.min(999, Math.max(1, Number.isFinite(value) ? value : 1));
    }

    function updateSummary() {
        const quantity = getQuantity();
        input.value = String(quantity);
        const price = parsePrice(priceElement.textContent);

        if (price === null) {
            totalElement.textContent = 'Цена по запросу';
            return;
        }

        const total = price * quantity;
        totalElement.textContent = `${new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(total)} ₽`;
    }

    decrement.addEventListener('click', () => {
        input.value = String(Math.max(1, getQuantity() - 1));
        updateSummary();
    });

    increment.addEventListener('click', () => {
        input.value = String(Math.min(999, getQuantity() + 1));
        updateSummary();
    });

    input.addEventListener('input', updateSummary);
    input.addEventListener('change', updateSummary);
    updateSummary();
})();
