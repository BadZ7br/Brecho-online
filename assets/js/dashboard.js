/**
 * CORRE BRECHÓ — Dashboard do Vendedor
 * Estatísticas, gráficos e análise de vendas
 */

(function (global) {
    'use strict';

    function formatBRL(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    function getSellerStats(sellerId) {
        if (!window.BrechoDB) return null;

        const products = window.BrechoDB.getSellerProducts(sellerId);
        const orders = window.BrechoDB.getSellerOrders(sellerId);
        const reviews = window.BrechoDB.getSellerReviews(sellerId);

        const revenue = orders.reduce((sum, o) => sum + o.valor_total, 0);
        const avgRating = reviews.length > 0 
            ? (reviews.reduce((sum, r) => sum + r.nota, 0) / reviews.length).toFixed(1)
            : 0;

        const ordersByStatus = {
            'Aguardando Pagamento': orders.filter(o => o.status === 'Aguardando Pagamento').length,
            'Pagamento Confirmado': orders.filter(o => o.status === 'Pagamento Confirmado').length,
            'Enviado': orders.filter(o => o.status === 'Enviado').length,
            'Entregue': orders.filter(o => o.status === 'Entregue').length
        };

        const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
        const outOfStock = products.filter(p => p.stock === 0).length;

        return {
            totalProducts: products.length,
            totalOrders: orders.length,
            totalRevenue: revenue,
            averageRating: avgRating,
            reviewCount: reviews.length,
            ordersByStatus,
            totalStock,
            outOfStock,
            lowStockProducts: products.filter(p => p.stock > 0 && p.stock <= 3)
        };
    }

    function createStatsCard(title, value, icon, color = 'text-primary', subtitle = '') {
        return `
            <article class="bg-surface-container border border-outline-variant p-6 rounded-md">
                <div class="flex items-start justify-between">
                    <div>
                        <p class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-1">${title}</p>
                        <p class="font-headline-lg text-title-md ${color}">${value}</p>
                        ${subtitle ? `<p class="font-body-sm text-on-surface-variant text-[12px] mt-1">${subtitle}</p>` : ''}
                    </div>
                    <span class="material-symbols-outlined text-3xl ${color} opacity-30">${icon}</span>
                </div>
            </article>
        `;
    }

    function createSimpleChart(title, data) {
        const maxValue = Math.max(...data.map(d => d.value));
        const colors = ['text-primary', 'text-secondary-container', 'text-on-surface-variant'];

        return `
            <div class="bg-surface-container border border-outline-variant p-6 rounded-md">
                <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-4">${title}</h3>
                <div class="space-y-4">
                    ${data.map((item, idx) => `
                        <div>
                            <div class="flex justify-between mb-1">
                                <span class="font-body-sm">${item.label}</span>
                                <span class="font-label-mono text-[12px] text-on-surface-variant">${item.value}</span>
                            </div>
                            <div class="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                                <div class="h-full ${colors[idx % colors.length]} bg-opacity-70" style="width: ${(item.value / maxValue) * 100}%; background-color: rgba(171, 214, 0, ${(item.value / maxValue)})"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function createOrdersStatusChart(statuses) {
        const total = Object.values(statuses).reduce((a, b) => a + b, 0);
        const colors = {
            'Aguardando Pagamento': '#666666',
            'Pagamento Confirmado': '#abd600',
            'Enviado': '#4a9eff',
            'Entregue': '#6ec34d'
        };

        return `
            <div class="bg-surface-container border border-outline-variant p-6 rounded-md">
                <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-4">Status dos Pedidos</h3>
                <div class="space-y-3">
                    ${Object.entries(statuses).map(([status, count]) => `
                        <div>
                            <div class="flex justify-between mb-1">
                                <span class="font-body-sm">${status}</span>
                                <span class="font-label-mono text-[12px] font-bold">${count} (${total > 0 ? Math.round(count/total * 100) : 0}%)</span>
                            </div>
                            <div class="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                                <div class="h-full" style="width: ${total > 0 ? (count/total * 100) : 0}%; background-color: ${colors[status] || '#999'}"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function displaySellerDashboard(containerId, sellerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const stats = getSellerStats(sellerId);
        if (!stats) {
            container.innerHTML = `<p class="font-body-sm text-on-surface-variant">Erro ao carregar estatísticas.</p>`;
            return;
        }

        const html = `
            <div class="space-y-8">
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    ${createStatsCard('Produtos', stats.totalProducts, 'shopping_bag', 'text-primary')}
                    ${createStatsCard('Pedidos', stats.totalOrders, 'receipt', 'text-secondary-container', stats.totalOrders + ' total')}
                    ${createStatsCard('Receita', formatBRL(stats.totalRevenue), 'trending_up', 'text-primary')}
                    ${createStatsCard('Avaliação', '⭐ ' + stats.averageRating + '/5', 'star', 'text-secondary-container', stats.reviewCount + ' avaliações')}
                </div>

                <!-- Charts Row -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    ${createOrdersStatusChart(stats.ordersByStatus)}
                    ${createSimpleChart('Estoque', [
                        { label: 'Total em Estoque', value: stats.totalStock },
                        { label: 'Produtos Fora de Estoque', value: stats.outOfStock }
                    ])}
                </div>

                <!-- Low Stock Alert -->
                ${stats.lowStockProducts.length > 0 ? `
                    <div class="bg-surface-container-highest border-l-4 border-secondary-container p-6 rounded-md">
                        <div class="flex items-start gap-3">
                            <span class="material-symbols-outlined text-secondary-container text-2xl flex-shrink-0">warning</span>
                            <div>
                                <h4 class="font-label-mono text-[12px] uppercase text-secondary-container mb-2">Produtos com Estoque Baixo</h4>
                                <div class="space-y-1">
                                    ${stats.lowStockProducts.map(p => `
                                        <p class="font-body-sm text-[12px]">${p.name} (${p.stock} unidades)</p>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <!-- Top Products -->
                <div class="bg-surface-container border border-outline-variant p-6 rounded-md">
                    <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-4">Performance dos Produtos</h3>
                    <div class="space-y-3 max-h-64 overflow-y-auto">
                        ${(() => {
                            if (!window.BrechoDB) return '';
                            const products = window.BrechoDB.getSellerProducts(sellerId);
                            return products
                                .map(p => {
                                    const rating = window.BrechoDB.getProductRating(p.ID_produto);
                                    const stock = p.stock;
                                    return `
                                        <div class="flex items-center justify-between p-3 bg-surface-container-low rounded">
                                            <div class="flex-1">
                                                <p class="font-body-sm mb-1">${p.name}</p>
                                                <div class="flex items-center gap-2">
                                                    <div class="flex gap-0.5">${window.BrechoRatings?.renderStars(rating.average, 'text-xs') || ''}</div>
                                                    <span class="font-label-mono text-[10px] text-on-surface-variant">${rating.count} reviews</span>
                                                </div>
                                            </div>
                                            <div class="text-right">
                                                <p class="font-label-mono text-[12px] text-primary mb-1">${formatBRL(p.price)}</p>
                                                <p class="font-label-mono text-[10px] ${stock > 5 ? 'text-primary' : stock > 0 ? 'text-secondary-container' : 'text-on-surface-variant'}">${stock} em estoque</p>
                                            </div>
                                        </div>
                                    `;
                                })
                                .join('');
                        })()}
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    global.BrechoDashboard = {
        getSellerStats,
        createStatsCard,
        createSimpleChart,
        displaySellerDashboard,
        formatBRL
    };

})(window);
