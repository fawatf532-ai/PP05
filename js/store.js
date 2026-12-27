(() => {
    const storageKey = 'tbm-products-v1';
    const categoryNames = [
        'Оконные комплектующие',
        'Мебельные комплектующие',
        'Дверные комплектующие',
        'Лакокрасочные материалы',
        'Дизайнерские решения',
        'Бытовая техника',
        'Распродажа'
    ];

    const seedProducts = [
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group.png', id: 'p1', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-1.png', id: 'p2', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-2.png', id: 'p3', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-1.png', id: 'p4', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-3.png', id: 'p5', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-4.png', id: 'p6', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-5.png', id: 'p7', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-6.png', id: 'p8', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Rectangle 30.png', id: 'p9', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-7.png', id: 'p10', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-8.png', id: 'p11', category: 'Комплектующие' },
        { name: 'Петля Maxbar', price: '1 839 ₽ / шт.', image: 'assets/Mask group-2.png', id: 'p12', category: 'Комплектующие' }
    ];

    function readJSON(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value === null ? fallback : value;
        } catch {
            return fallback;
        }
    }

    function readProducts() {
        const products = readJSON(storageKey, seedProducts);
        return Array.isArray(products) ? products : seedProducts;
    }

    function saveProducts(products) {
        localStorage.setItem(storageKey, JSON.stringify(products));
    }

    const root = document.querySelector('#store');
    if (!root) return;

    const users = readJSON('tbm-users', {});
    const currentSession = readJSON('tbm-session', null);
    const isAdmin = currentSession === 'admin@tbm.local' && Boolean(users['admin@tbm.local']);

    if (!isAdmin) {
        root.innerHTML = '<p role="alert">Доступ запрещён. Войдите под учётной записью администратора.</p>';
        return;
    }

    if (!localStorage.getItem(storageKey)) saveProducts(seedProducts);

    const characteristicFields = [
        ['article', 'Артикул'],
        ['brand', 'Бренд'],
        ['material', 'Материал'],
        ['productType', 'Тип товара'],
        ['dimensions', 'Размеры (Д × Ш × В)'],
        ['density', 'Плотность'],
        ['weight', 'Вес'],
        ['coating', 'Покрытие'],
        ['color', 'Цвет'],
        ['purpose', 'Назначение']
    ];

    const categoryOptions = Object.keys(listingData || {}).map(id => ({
        id,
        name: categoryNames[Number(id) - 1] || `Категория ${id}`
    }));

    function notify(message) {
        $('#notice').textContent = message;
    }

    function loadPhoto(file) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith('image/')) {
                reject(new Error('Выберите файл изображения.'));
                return;
            }

            const objectUrl = URL.createObjectURL(file);
            const image = new Image();

            image.onload = () => {
                const scale = Math.min(1, 800 / Math.max(image.width, image.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));
                canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                URL.revokeObjectURL(objectUrl);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };

            image.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('Не удалось прочитать изображение.'));
            };

            image.src = objectUrl;
        });
    }

    root.innerHTML = `
        <p id="notice" role="status" aria-live="polite"></p>
        <div class="store-tools">
            <input id="query" type="search" placeholder="Поиск товара" aria-label="Поиск товара">
            <select id="sort" aria-label="Сортировка">
                <option value="name">По названию</option>
                <option value="price">По цене</option>
            </select>
            <select id="category" aria-label="Фильтр по категории">
                <option value="">Все категории</option>
            </select>
        </div>
        <div id="results"></div>
        <section id="editor" aria-label="Форма товара"></section>
    `;

    const $ = selector => root.querySelector(selector);
    const money = value => Number(String(value || '').replace(/[^0-9.,]/g, '').replace(',', '.')) || 0;

    function renderUsers() {
        const accountUsers = readJSON('tbm-users', {});
        const box = document.createElement('section');
        box.className = 'shop-tools';

        const heading = document.createElement('h2');
        heading.textContent = 'Оптовые цены (демо)';
        box.append(heading);

        Object.entries(accountUsers).forEach(([email, user]) => {
            const label = document.createElement('label');
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.checked = user.wholesale === true;
            input.addEventListener('change', () => {
                user.wholesale = input.checked;
                localStorage.setItem('tbm-users', JSON.stringify(accountUsers));
            });
            label.append(input, document.createTextNode(` ${email}`));
            box.append(label);
        });

        root.before(box);
    }

    function render() {
        const allProducts = readProducts();
        const selectedCategory = $('#category').value;
        const currentCategory = $('#category');

        currentCategory.replaceChildren(
            new Option('Все категории', ''),
            ...[...new Set(allProducts.map(product => product.category).filter(Boolean))]
                .map(category => new Option(category, category))
        );
        currentCategory.value = selectedCategory;

        const query = $('#query').value.toLocaleLowerCase('ru-RU').trim();
        const filtered = allProducts
            .filter(product => String(product.name || '').toLocaleLowerCase('ru-RU').includes(query))
            .filter(product => !selectedCategory || product.category === selectedCategory)
            .sort((a, b) => $('#sort').value === 'price'
                ? money(a.price) - money(b.price)
                : String(a.name || '').localeCompare(String(b.name || ''), 'ru'));

        const results = $('#results');
        results.replaceChildren();

        const summary = document.createElement('p');
        summary.textContent = `Найдено: ${filtered.length}. Всего товаров: ${allProducts.length}.`;
        results.append(summary);

        filtered.forEach(product => {
            const row = document.createElement('div');
            row.className = 'cart-row';

            if (product.image) {
                const image = document.createElement('img');
                image.src = product.image;
                image.alt = product.name || 'Фото товара';
                image.style.cssText = 'width:64px;height:64px;object-fit:contain';
                row.append(image);
            }

            const label = document.createElement('span');
            const filledCharacteristics = Object.values(product.characteristics || {}).filter(Boolean).length;
            label.textContent = `${product.name} — ${product.price} · ${product.category} · характеристик заполнено: ${filledCharacteristics}`;
            row.append(label);

            const addButton = (text, callback) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = text;
                button.addEventListener('click', callback);
                row.append(button);
            };

            addButton('Открыть', () => {
                location.href = `product.html?${new URLSearchParams({ id: product.id })}`;
            });
            addButton('В корзину', () => {
                const cart = readJSON('tbm-cart', []);
                const item = cart.find(entry => entry.id === product.id);
                if (item) {
                    item.qty = (Number(item.qty) || 0) + 1;
                } else {
                    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
                }
                localStorage.setItem('tbm-cart', JSON.stringify(cart));
                notify('Товар добавлен в корзину.');
            });
            addButton('Изменить', () => editProduct(product));
            addButton('Удалить', () => {
                if (!confirm(`Удалить товар «${product.name}»?`)) return;
                saveProducts(readProducts().filter(item => item.id !== product.id));
                notify('Товар удалён.');
                render();
            });

            results.append(row);
        });
    }

    function createLabeledField(form, name, labelText, value = '', type = 'text', required = false) {
        const label = document.createElement('label');
        label.textContent = labelText;

        const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
        if (type !== 'textarea') input.type = type;
        input.name = name;
        input.value = value || '';
        input.required = required;
        if (type === 'number') {
            input.min = '0';
            input.step = 'any';
        }

        label.append(input);
        form.append(label);
        return input;
    }

    function editProduct(product = null) {
        const editingId = product?.id || null;
        const existingCharacteristics = product?.characteristics || {};
        const form = document.createElement('form');
        form.className = 'account-form store-product-form';

        const heading = document.createElement('h2');
        heading.textContent = product ? 'Изменение товара' : 'Добавление товара';
        form.append(heading);

        createLabeledField(form, 'name', 'Название товара', product?.name || '', 'text', true);
        createLabeledField(form, 'price', 'Цена, ₽', money(product?.price), 'number', true);

        const categoryLabel = document.createElement('label');
        categoryLabel.textContent = 'Категория';
        const category = document.createElement('select');
        category.name = 'category';
        category.required = true;
        category.add(new Option('Выберите категорию', ''));
        categoryOptions.forEach(option => category.add(new Option(option.name, option.id)));

        const savedCategoryId = product?.categoryId || categoryOptions.find(option => option.name === product?.category)?.id;
        category.value = savedCategoryId || (product ? '1' : '');
        categoryLabel.append(category);
        form.append(categoryLabel);

        const photoLabel = document.createElement('label');
        photoLabel.textContent = 'Фото товара (JPG, PNG, WebP)';
        const photoInput = document.createElement('input');
        photoInput.type = 'file';
        photoInput.name = 'photo';
        photoInput.accept = 'image/jpeg,image/png,image/webp';
        photoInput.required = !product;
        photoLabel.append(photoInput);
        form.append(photoLabel);

        const preview = document.createElement('img');
        preview.className = 'store-product-form__preview';
        preview.alt = product ? `Текущее фото товара ${product.name}` : 'Предпросмотр фото товара';
        preview.hidden = !product?.image;
        if (product?.image) preview.src = product.image;
        form.append(preview);

        photoInput.addEventListener('change', () => {
            const file = photoInput.files[0];
            if (!file) {
                preview.src = product?.image || '';
                preview.hidden = !product?.image;
                return;
            }
            const temporaryUrl = URL.createObjectURL(file);
            preview.src = temporaryUrl;
            preview.hidden = false;
            preview.onload = () => URL.revokeObjectURL(temporaryUrl);
        });

        const fieldset = document.createElement('fieldset');
        fieldset.className = 'store-product-form__characteristics';
        const legend = document.createElement('legend');
        legend.textContent = 'Характеристики товара';
        fieldset.append(legend);

        characteristicFields.forEach(([key, labelText]) => {
            const label = document.createElement('label');
            label.textContent = labelText;
            const input = document.createElement('input');
            input.type = 'text';
            input.name = `characteristic_${key}`;
            input.value = existingCharacteristics[key] || '';
            input.placeholder = `Укажите ${labelText.toLocaleLowerCase('ru-RU')}`;
            label.append(input);
            fieldset.append(label);
        });

        const descriptionLabel = document.createElement('label');
        descriptionLabel.textContent = 'Описание товара';
        const description = document.createElement('textarea');
        description.name = 'characteristic_description';
        description.rows = 4;
        description.value = existingCharacteristics.description || '';
        descriptionLabel.append(description);
        fieldset.append(descriptionLabel);
        form.append(fieldset);

        const actions = document.createElement('div');
        actions.className = 'store-product-form__actions';

        const saveButton = document.createElement('button');
        saveButton.type = 'submit';
        saveButton.textContent = 'Сохранить товар';

        const cancelButton = document.createElement('button');
        cancelButton.type = 'button';
        cancelButton.textContent = 'Отмена';
        cancelButton.addEventListener('click', () => $('#editor').replaceChildren());

        actions.append(saveButton, cancelButton);
        form.append(actions);

        form.addEventListener('submit', async event => {
            event.preventDefault();
            saveButton.disabled = true;

            try {
                const formData = new FormData(form);
                const allProducts = readProducts();
                const selectedCategory = categoryOptions.find(option => option.id === formData.get('category'));
                const image = photoInput.files[0]
                    ? await loadPhoto(photoInput.files[0])
                    : product?.image || '';

                const characteristics = {};
                characteristicFields.forEach(([key]) => {
                    characteristics[key] = String(formData.get(`characteristic_${key}`) || '').trim();
                });
                characteristics.description = String(formData.get('characteristic_description') || '').trim();

                if (!selectedCategory) throw new Error('Выберите категорию из списка.');

                const updatedProduct = {
                    ...product,
                    id: editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
                    name: String(formData.get('name') || '').trim(),
                    price: `${formData.get('price')} ₽`,
                    categoryId: selectedCategory.id,
                    category: selectedCategory.name,
                    image,
                    characteristics
                };

                if (!updatedProduct.name) throw new Error('Введите название товара.');
                if (!image) throw new Error('Добавьте фотографию товара.');

                const existingIndex = allProducts.findIndex(item => item.id === editingId);
                if (existingIndex === -1) {
                    allProducts.push(updatedProduct);
                } else {
                    allProducts[existingIndex] = updatedProduct;
                }

                saveProducts(allProducts);
                $('#editor').replaceChildren();
                render();
                notify('Товар и его характеристики сохранены.');
            } catch (error) {
                notify(`Не удалось сохранить товар: ${error.message}`);
            } finally {
                saveButton.disabled = false;
            }
        });

        $('#editor').replaceChildren(form);
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.textContent = 'Добавить товар';
    addButton.addEventListener('click', () => editProduct());
    root.prepend(addButton);

    $('#query').addEventListener('input', render);
    $('#sort').addEventListener('change', render);
    $('#category').addEventListener('change', render);

    renderUsers();
    render();
})();
