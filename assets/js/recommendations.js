/**
 * CORRE BRECHÓ — Recomendações de Produtos
 * Algoritmo simples de recomendação baseado em categoria, rating e histórico
 */

(function (global) {
    'use strict';

    function getRecommendations(productId, options = {}) {
        if (!window.BrechoDB) return [];

        const product = window.BrechoDB.getProductById(productId);
        if (!product) return [];

        const allProducts = window.BrechoDB.getProducts();
        const limit = options.limit || 6;
        const minRating = options.minRating || 0;

        // Filtrar produtos similares por categoria
        let similar = allProducts.filter(p => 
            p.ID_produto !== product.ID_produto &&
            p.categoryId === product.categoryId &&
            window.BrechoDB.getProductRating(p.ID_produto).average >= minRating
        );

        // Se há poucos similares, adicionar de outras categorias com bom rating
        if (similar.length < limit) {
            const others = allProducts.filter(p =>
                p.ID_produto !== product.ID_produto &&
                !similar.find(s => s.ID_produto === p.ID_produto) &&
                window.BrechoDB.getProductRating(p.ID_produto).average >= minRating
            );
            similar = similar.concat(others);
        }

        // Ordernar por rating e retornar limite
        return similar
            .sort((a, b) => {
                const ratingA = window.BrechoDB.getProductRating(a.ID_produto).average;
                const ratingB = window.BrechoDB.getProductRating(b.ID_produto).average;
                return ratingB - ratingA;
            })
            .slice(0, limit);
    }

    function getTrendingProducts(limit = 6) {
        if (!window.BrechoDB) return [];

        const products = window.BrechoDB.getProducts();
        
        return products
            .map(p => ({
                ...p,
                rating: window.BrechoDB.getProductRating(p.ID_produto).average
            }))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);
    }

    function getRelatedByCategory(categoryId, limit = 6) {
        if (!window.BrechoDB) return [];

        return window.BrechoDB.getProducts()
            .filter(p => p.categoryId === categoryId)
            .slice(0, limit);
    }

    function createRecommendationCard(product) {
        if (!window.BrechoDB) return '';

        const rating = window.BrechoDB.getProductRating(product.ID_produto) || { average: 0, count: 0 };
        const starsHtml = window.BrechoRatings?.renderStars(rating.average, 'text-xs') || '';

        return `
            <div class="bg-surface-container rounded-md overflow-hidden border border-outline-variant hover:border-primary transition-colors group">
                <div class="relative overflow-hidden bg-background aspect-square">
                    <img src="${product.image}" alt="${product.alt}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                </div>
                <div class="p-4">
                    <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-2">${product.variant || 'Produto'}</h3>
                    <h2 class="font-headline-lg text-title-sm uppercase mb-2 line-clamp-2">${product.name}</h2>
                    <div class="flex items-center gap-2 mb-3">
                        <div class="flex gap-0.5">${starsHtml}</div>
                        <span class="font-label-mono text-[10px] text-on-surface-variant">(${rating.count})</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="font-headline-lg text-title-sm text-primary">R$ ${product.price?.toFixed(2).replace('.', ',') || '0,00'}</span>
                        <button class="add-to-cart bg-primary text-background p-2 rounded hover:bg-secondary-container transition-colors" data-product-id="${product.ID_produto}" title="Adicionar ao carrinho">
                            <span class="material-symbols-outlined text-sm">add_shopping_cart</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function displayRecommendations(containerId, productId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const recommendations = getRecommendations(productId, options);

        if (recommendations.length === 0) {
            container.innerHTML = `<p class="font-body-sm text-on-surface-variant col-span-full text-center py-8">Nenhuma recomendação disponível.</p>`;
            return;
        }

        let html = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`;
        recommendations.forEach(product => {
            html += createRecommendationCard(product);
        });
        html += `</div>`;

        container.innerHTML = html;
    }

    function displayTrending(containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const products = getTrendingProducts(options.limit || 6);

        if (products.length === 0) {
            container.innerHTML = `<p class="font-body-sm text-on-surface-variant col-span-full text-center py-8">Nenhum produto em destaque.</p>`;
            return;
        }

        let html = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`;
        products.forEach(product => {
            html += createRecommendationCard(product);
        });
        html += `</div>`;

        container.innerHTML = html;
    }

    global.BrechoRecommendations = {
        getRecommendations,
        getTrendingProducts,
        getRelatedByCategory,
        createRecommendationCard,
        displayRecommendations,
        displayTrending
    };

})(window);
