/**
 * CORRE BRECHÓ — Avaliações e Resenhas
 * Gerencia exibição e criação de avaliações de produtos e vendedores
 */

(function (global) {
    'use strict';

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }

    function renderStars(rating, size = 'text-sm') {
        const fullStars = Math.floor(rating);
        const hasHalf = rating % 1 !== 0;
        let html = '';

        for (let i = 0; i < fullStars; i++) {
            html += `<span class="material-symbols-outlined ${size} text-secondary-container">star</span>`;
        }

        if (hasHalf) {
            html += `<span class="material-symbols-outlined ${size} text-secondary-container">star_half</span>`;
        }

        for (let i = fullStars + (hasHalf ? 1 : 0); i < 5; i++) {
            html += `<span class="material-symbols-outlined ${size} text-on-surface-variant">star_outline</span>`;
        }

        return html;
    }

    function createProductReviewCard(review) {
        return `
            <div class="bg-surface-container-low p-4 rounded-md border border-outline-variant">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex items-center gap-2">
                        <div class="flex gap-0.5">${renderStars(review.nota, 'text-xs')}</div>
                        <span class="font-label-mono text-[11px] text-on-surface-variant">${review.nota.toFixed(1)}</span>
                    </div>
                    <span class="font-label-mono text-[10px] text-on-surface-variant">${formatDate(review.data)}</span>
                </div>
                <p class="font-body-sm mb-2">${review.comentario}</p>
            </div>
        `;
    }

    function displayProductRating(containerId, productId) {
        if (!window.BrechoDB) return;

        const container = document.getElementById(containerId);
        if (!container) return;

        const rating = window.BrechoDB.getProductRating(productId);
        const reviews = rating.reviews || [];

        let html = `
            <div class="space-y-4">
                <div class="flex items-center gap-4">
                    <div>
                        <div class="flex gap-1 mb-2">${renderStars(rating.average, 'text-lg')}</div>
                        <p class="font-label-mono text-[12px] text-on-surface-variant">${rating.average.toFixed(1)} de 5 (${rating.count} avaliações)</p>
                    </div>
                </div>
        `;

        if (reviews.length > 0) {
            html += `<div class="space-y-3">`;
            reviews.slice(0, 5).forEach(review => {
                html += createProductReviewCard(review);
            });
            html += `</div>`;
        } else {
            html += `<p class="font-body-sm text-on-surface-variant italic">Nenhuma avaliação ainda.</p>`;
        }

        html += `</div>`;
        container.innerHTML = html;
    }

    function displaySellerRating(containerId, sellerId) {
        if (!window.BrechoDB) return;

        const container = document.getElementById(containerId);
        if (!container) return;

        const rating = window.BrechoDB.getSellerRating(sellerId);
        const reviews = rating.reviews || [];

        let html = `
            <div class="space-y-4">
                <div class="flex items-center gap-4">
                    <div>
                        <div class="flex gap-1 mb-2">${renderStars(rating.average, 'text-lg')}</div>
                        <p class="font-label-mono text-[12px] text-on-surface-variant">${rating.average.toFixed(1)} de 5 (${rating.count} avaliações)</p>
                    </div>
                </div>
        `;

        if (reviews.length > 0) {
            html += `<div class="space-y-3">`;
            reviews.slice(0, 5).forEach(review => {
                html += createProductReviewCard(review);
            });
            html += `</div>`;
        } else {
            html += `<p class="font-body-sm text-on-surface-variant italic">Nenhuma avaliação ainda.</p>`;
        }

        html += `</div>`;
        container.innerHTML = html;
    }

    function createReviewForm(type, targetId, onSubmit) {
        return `
            <form class="space-y-4 p-6 bg-surface-container border border-outline-variant rounded-md">
                <div>
                    <label class="font-label-mono text-[12px] uppercase mb-2 block">Sua nota</label>
                    <div class="flex gap-2" id="ratingStars">
                        ${[1, 2, 3, 4, 5].map(star => `
                            <button type="button" class="rating-star material-symbols-outlined text-2xl text-on-surface-variant hover:text-secondary-container transition-colors cursor-pointer" data-star="${star}">star_outline</button>
                        `).join('')}
                    </div>
                    <input type="hidden" id="selectedRating" value="0" required>
                </div>
                <div>
                    <label class="font-label-mono text-[12px] uppercase mb-2 block">Comentário (opcional)</label>
                    <textarea id="reviewComment" class="w-full p-3 bg-background border border-outline-variant rounded-md font-body-sm" rows="4" placeholder="Compartilhe sua experiência..."></textarea>
                </div>
                <button type="submit" class="w-full bg-primary text-background font-label-mono py-3 uppercase hover:bg-secondary-container transition-colors">
                    Enviar Avaliação
                </button>
            </form>
        `;
    }

    function setupRatingForm(formId, onSubmit) {
        const form = document.getElementById(formId);
        if (!form) return;

        const stars = form.querySelectorAll('.rating-star');
        const ratingInput = form.querySelector('#selectedRating');

        stars.forEach(star => {
            star.addEventListener('click', () => {
                const rating = parseInt(star.dataset.star);
                ratingInput.value = rating;

                stars.forEach((s, idx) => {
                    if (idx < rating) {
                        s.textContent = 'star';
                        s.classList.remove('text-on-surface-variant');
                        s.classList.add('text-secondary-container');
                    } else {
                        s.textContent = 'star_outline';
                        s.classList.remove('text-secondary-container');
                        s.classList.add('text-on-surface-variant');
                    }
                });
            });

            star.addEventListener('mouseenter', () => {
                const hoverRating = parseInt(star.dataset.star);
                stars.forEach((s, idx) => {
                    if (idx < hoverRating) {
                        s.classList.add('text-secondary-container');
                    } else {
                        s.classList.remove('text-secondary-container');
                    }
                });
            });
        });

        form.addEventListener('mouseleave', () => {
            const currentRating = parseInt(ratingInput.value);
            stars.forEach((s, idx) => {
                if (idx < currentRating) {
                    s.classList.add('text-secondary-container');
                } else {
                    s.classList.remove('text-secondary-container');
                }
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const rating = parseInt(ratingInput.value);
            const comment = form.querySelector('#reviewComment').value;

            if (rating === 0) {
                alert('Por favor, selecione uma nota.');
                return;
            }

            if (onSubmit) {
                onSubmit(rating, comment);
                form.reset();
                ratingInput.value = 0;
            }
        });
    }

    global.BrechoRatings = {
        renderStars,
        displayProductRating,
        displaySellerRating,
        createReviewForm,
        setupRatingForm
    };

})(window);
