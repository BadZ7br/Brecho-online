/**
 * CORRE BRECHÓ — Wishlist / Favoritos
 * Gerencia favoritos e lista de desejos do usuário
 */

(function (global) {
    'use strict';

    function toggleWishlist(productId, userId) {
        if (!window.BrechoDB || !userId) return false;

        const isInWishlist = window.BrechoDB.isInWishlist(userId, productId);

        if (isInWishlist) {
            window.BrechoDB.removeFromWishlist(userId, productId);
            return false;
        } else {
            window.BrechoDB.addToWishlist(userId, productId);
            return true;
        }
    }

    function isProductInWishlist(productId, userId) {
        if (!window.BrechoDB || !userId) return false;
        return window.BrechoDB.isInWishlist(userId, productId);
    }

    function getUserWishlist(userId) {
        if (!window.BrechoDB || !userId) return [];
        return window.BrechoDB.getUserWishlist(userId);
    }

    function createWishlistButton(productId, userId, options = {}) {
        const isInWishlist = isProductInWishlist(productId, userId);
        const className = options.className || 'material-symbols-outlined text-primary hover:text-secondary-container transition-colors cursor-pointer';
        
        return `
            <button 
                type="button" 
                class="wishlist-toggle ${className}" 
                data-product-id="${productId}"
                data-user-id="${userId}"
                title="${isInWishlist ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}"
                aria-label="${isInWishlist ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
                ${isInWishlist ? 'favorite' : 'favorite_outline'}
            </button>
        `;
    }

    function initWishlistButtons() {
        const user = window.BrechoDB?.getCurrentUser();
        if (!user || user.type !== 'usuario') return;

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('wishlist-toggle')) {
                e.preventDefault();
                e.stopPropagation();

                const productId = parseInt(e.target.dataset.productId);
                const userId = user.id;

                const isAdded = toggleWishlist(productId, userId);
                e.target.textContent = isAdded ? 'favorite' : 'favorite_outline';
                e.target.title = isAdded ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
                e.target.setAttribute('aria-label', isAdded ? 'Remover dos favoritos' : 'Adicionar aos favoritos');

                // Dispatch custom event para atualizar UI
                window.dispatchEvent(new CustomEvent('wishlistChanged', {
                    detail: { productId, isAdded }
                }));
            }
        });
    }

    function displayWishlist(containerId, userId) {
        if (!window.BrechoDB || !userId) return;

        const container = document.getElementById(containerId);
        if (!container) return;

        const wishlist = getUserWishlist(userId);

        if (wishlist.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <span class="material-symbols-outlined text-6xl text-on-surface-variant mb-4 opacity-50">favorite_outline</span>
                    <h3 class="font-headline-lg text-title-md uppercase mb-2">Sua Lista está vazia</h3>
                    <p class="font-body-sm text-on-surface-variant mb-6">Adicione produtos aos favoritos para acompanhá-los.</p>
                    <a href="../../index.html" class="bg-primary text-background font-label-mono px-6 py-3 inline-block uppercase hover:bg-secondary-container transition-colors">Voltar ao Catálogo</a>
                </div>
            `;
            return;
        }

        let html = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`;

        wishlist.forEach(product => {
            const rating = window.BrechoDB?.getProductRating(product.ID_produto) || { average: 0, count: 0 };
            html += `
                <div class="bg-surface-container rounded-md overflow-hidden border border-outline-variant hover:border-primary transition-colors group">
                    <div class="relative overflow-hidden bg-background aspect-square">
                        <img src="${product.image}" alt="${product.alt}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                        <button type="button" class="wishlist-toggle absolute top-3 right-3 material-symbols-outlined text-2xl bg-surface-container rounded-full p-2 text-secondary-container hover:bg-primary hover:text-background transition-all" data-product-id="${product.ID_produto}" data-user-id="${userId}">favorite</button>
                    </div>
                    <div class="p-4">
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-2">${product.variant || 'Produto'}</h3>
                        <h2 class="font-headline-lg text-title-sm uppercase mb-2 line-clamp-2">${product.name}</h2>
                        <div class="flex items-center gap-2 mb-3">
                            <div class="flex gap-0.5">${window.BrechoRatings?.renderStars(rating.average, 'text-xs') || ''}</div>
                            <span class="font-label-mono text-[10px] text-on-surface-variant">(${rating.count})</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="font-headline-lg text-title-sm text-primary">R$ ${product.price?.toFixed(2).replace('.', ',') || '0,00'}</span>
                            <a href="index.html#produto-${product.id}" class="bg-primary text-background px-3 py-2 rounded text-xs font-label-mono uppercase hover:bg-secondary-container transition-colors">Ver</a>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        container.innerHTML = html;

        // Reinicializar handlers de wishlist
        initWishlistButtons();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWishlistButtons);
    } else {
        initWishlistButtons();
    }

    global.BrechoWishlist = {
        toggleWishlist,
        isProductInWishlist,
        getUserWishlist,
        createWishlistButton,
        displayWishlist,
        initWishlistButtons
    };

})(window);
