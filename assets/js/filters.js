/**
 * CORRE BRECHÓ — Filtros Avançados
 * Permite filtrar produtos por múltiplos critérios
 */

(function (global) {
    'use strict';

    function getUniqueValues(products, field) {
        const values = new Set();
        products.forEach(p => {
            const value = p[field];
            if (value) {
                if (Array.isArray(value)) {
                    value.forEach(v => values.add(v));
                } else {
                    values.add(value);
                }
            }
        });
        return Array.from(values).sort();
    }

    function filterProducts(products, filters) {
        let filtered = [...products];

        // Filtro de busca
        if (filters.search) {
            const search = filters.search.toLowerCase();
            filtered = filtered.filter(p =>
                (p.name || '').toLowerCase().includes(search) ||
                (p.description || '').toLowerCase().includes(search)
            );
        }

        // Filtro de categoria
        if (filters.categoryId) {
            filtered = filtered.filter(p => p.categoryId === filters.categoryId);
        }

        // Filtro de preço
        if (filters.priceMin !== undefined) {
            filtered = filtered.filter(p => p.price >= filters.priceMin);
        }
        if (filters.priceMax !== undefined) {
            filtered = filtered.filter(p => p.price <= filters.priceMax);
        }

        // Filtro de tamanho
        if (filters.size) {
            filtered = filtered.filter(p => p.size === filters.size);
        }

        // Filtro de variante
        if (filters.variant) {
            filtered = filtered.filter(p => p.variant === filters.variant);
        }

        // Filtro de rating mínimo
        if (filters.minRating) {
            filtered = filtered.filter(p => {
                if (!window.BrechoDB) return true;
                const rating = window.BrechoDB.getProductRating(p.ID_produto).average;
                return rating >= filters.minRating;
            });
        }

        // Filtro de disponibilidade
        if (filters.inStock) {
            filtered = filtered.filter(p => p.stock > 0);
        }

        // Ordenação
        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'price-asc':
                    filtered.sort((a, b) => a.price - b.price);
                    break;
                case 'price-desc':
                    filtered.sort((a, b) => b.price - a.price);
                    break;
                case 'rating':
                    if (window.BrechoDB) {
                        filtered.sort((a, b) => {
                            const ratingA = window.BrechoDB.getProductRating(a.ID_produto).average;
                            const ratingB = window.BrechoDB.getProductRating(b.ID_produto).average;
                            return ratingB - ratingA;
                        });
                    }
                    break;
                case 'newest':
                    filtered.sort((a, b) => b.ID_produto - a.ID_produto);
                    break;
            }
        }

        return filtered;
    }

    function createFilterPanel(products) {
        const categories = window.BrechoDB?.getCategories() || [];
        const sizes = getUniqueValues(products, 'size').filter(s => s);
        const variants = getUniqueValues(products, 'variant').filter(v => v);
        const maxPrice = Math.max(...products.map(p => p.price), 0);

        return `
            <div class="space-y-6 bg-surface-container p-6 rounded-md border border-outline-variant">
                <!-- Faixa de Preço -->
                <div>
                    <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-3">Faixa de Preço</h3>
                    <div class="space-y-2">
                        <input type="range" id="priceRangeInput" min="0" max="${maxPrice}" value="${maxPrice}" class="w-full" style="accent-color: #abd600;">
                        <div class="flex justify-between text-[12px]">
                            <span id="priceMin">R$ 0</span>
                            <span id="priceMax">R$ ${maxPrice.toFixed(2).replace('.', ',')}</span>
                        </div>
                    </div>
                </div>

                <!-- Categorias -->
                ${categories.length > 0 ? `
                    <div>
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-3">Categorias</h3>
                        <div class="space-y-2">
                            ${categories.map(cat => `
                                <label class="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
                                    <input type="checkbox" class="category-filter" value="${cat.id}" style="accent-color: #abd600;">
                                    <span class="font-body-sm">${cat.name}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Tamanhos -->
                ${sizes.length > 0 ? `
                    <div>
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-3">Tamanho</h3>
                        <div class="flex flex-wrap gap-2">
                            ${sizes.map(size => `
                                <button class="size-filter px-3 py-2 border border-outline-variant rounded text-[12px] font-label-mono uppercase hover:border-primary hover:text-primary transition-colors" value="${size}">
                                    ${size}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Variantes -->
                ${variants.length > 0 ? `
                    <div>
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-3">Variante</h3>
                        <div class="space-y-2">
                            ${variants.map(variant => `
                                <label class="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
                                    <input type="checkbox" class="variant-filter" value="${variant}" style="accent-color: #abd600;">
                                    <span class="font-body-sm">${variant}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Rating Mínimo -->
                <div>
                    <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-3">Avaliação Mínima</h3>
                    <div class="space-y-2">
                        ${[4, 3, 2, 1].map(rating => `
                            <label class="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
                                <input type="radio" name="minRating" class="min-rating-filter" value="${rating}" style="accent-color: #abd600;">
                                <div class="flex gap-1">
                                    ${[...Array(5)].map((_, i) => `
                                        <span class="material-symbols-outlined text-xs ${i < rating ? 'text-secondary-container' : 'text-on-surface-variant'}">star</span>
                                    `).join('')}
                                </div>
                            </label>
                        `).join('')}
                    </div>
                </div>

                <!-- Disponibilidade -->
                <div>
                    <label class="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
                        <input type="checkbox" id="inStockFilter" style="accent-color: #abd600;">
                        <span class="font-body-sm">Apenas em estoque</span>
                    </label>
                </div>

                <!-- Limpar Filtros -->
                <button id="clearFiltersBtn" class="w-full border border-outline-variant py-2 font-label-mono text-[12px] uppercase hover:border-primary hover:text-primary transition-colors rounded">
                    Limpar Filtros
                </button>
            </div>
        `;
    }

    function setupFilters(filterPanelId, onFilterChange) {
        const panel = document.getElementById(filterPanelId);
        if (!panel) return;

        const priceInput = panel.querySelector('#priceRangeInput');
        const priceMax = panel.querySelector('#priceMax');
        const categoryFilters = panel.querySelectorAll('.category-filter');
        const sizeFilters = panel.querySelectorAll('.size-filter');
        const variantFilters = panel.querySelectorAll('.variant-filter');
        const minRatingFilters = panel.querySelectorAll('.min-rating-filter');
        const inStockFilter = panel.querySelector('#inStockFilter');
        const clearBtn = panel.querySelector('#clearFiltersBtn');

        function collectFilters() {
            const filters = {
                priceMax: parseFloat(priceInput?.value || Number.MAX_VALUE),
                categoryId: Array.from(categoryFilters)
                    .find(f => f.checked)?.value,
                size: Array.from(sizeFilters)
                    .find(f => f.classList.contains('border-primary'))?.value,
                variant: Array.from(variantFilters)
                    .find(f => f.checked)?.value,
                minRating: parseFloat(Array.from(minRatingFilters).find(f => f.checked)?.value || 0),
                inStock: inStockFilter?.checked
            };
            return filters;
        }

        function updateListeners() {
            if (priceInput) {
                priceInput.addEventListener('input', () => {
                    if (priceMax) {
                        priceMax.textContent = `R$ ${parseFloat(priceInput.value).toFixed(2).replace('.', ',')}`;
                    }
                    if (onFilterChange) onFilterChange(collectFilters());
                });
            }

            categoryFilters.forEach(f => {
                f.addEventListener('change', () => onFilterChange(collectFilters()));
            });

            sizeFilters.forEach(f => {
                f.addEventListener('click', () => {
                    sizeFilters.forEach(s => s.classList.remove('border-primary', 'text-primary'));
                    if (f.classList.contains('border-primary')) {
                        f.classList.remove('border-primary', 'text-primary');
                    } else {
                        f.classList.add('border-primary', 'text-primary');
                    }
                    if (onFilterChange) onFilterChange(collectFilters());
                });
            });

            variantFilters.forEach(f => {
                f.addEventListener('change', () => onFilterChange(collectFilters()));
            });

            minRatingFilters.forEach(f => {
                f.addEventListener('change', () => onFilterChange(collectFilters()));
            });

            if (inStockFilter) {
                inStockFilter.addEventListener('change', () => onFilterChange(collectFilters()));
            }

            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    priceInput.value = priceInput.max;
                    if (priceMax) priceMax.textContent = `R$ ${parseFloat(priceInput.max).toFixed(2).replace('.', ',')}`;
                    categoryFilters.forEach(f => f.checked = false);
                    sizeFilters.forEach(f => f.classList.remove('border-primary', 'text-primary'));
                    variantFilters.forEach(f => f.checked = false);
                    minRatingFilters.forEach(f => f.checked = false);
                    if (inStockFilter) inStockFilter.checked = false;
                    if (onFilterChange) onFilterChange(collectFilters());
                });
            }
        }

        updateListeners();
    }

    global.BrechoFilters = {
        filterProducts,
        createFilterPanel,
        setupFilters,
        getUniqueValues
    };

})(window);
