/**
 * CORRE BRECHÓ — Gestão de Pedidos
 * Gerencia criação, exibição e acompanhamento de pedidos
 */

(function (global) {
    'use strict';

    const ORDER_STATUSES = {
        'Aguardando Pagamento': { color: 'text-on-surface-variant', icon: 'schedule' },
        'Pagamento Confirmado': { color: 'text-secondary-container', icon: 'check_circle' },
        'Preparando Envio': { color: 'text-secondary-container', icon: 'inventory_2' },
        'Enviado': { color: 'text-primary', icon: 'local_shipping' },
        'Entregue': { color: 'text-primary', icon: 'check_circle' },
        'Devolvido': { color: 'text-on-surface-variant', icon: 'loop' },
        'Cancelado': { color: 'text-secondary-container', icon: 'close' }
    };

    function getStatusInfo(status) {
        return ORDER_STATUSES[status] || { color: 'text-on-surface-variant', icon: 'help' };
    }

    function formatBRL(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    function formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function createOrderCard(order) {
        const statusInfo = getStatusInfo(order.status);
        const orderDate = new Date(order.data_pedido).toLocaleDateString('pt-BR');

        return `
            <div class="bg-surface-container border border-outline-variant rounded-md p-6">
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <p class="font-label-mono text-[12px] text-on-surface-variant uppercase">Pedido #${order.ID_pedido}</p>
                        <p class="font-body-sm text-on-surface-variant">${orderDate}</p>
                    </div>
                    <div class="flex items-center gap-2 ${statusInfo.color}">
                        <span class="material-symbols-outlined text-sm">${statusInfo.icon}</span>
                        <span class="font-label-mono text-[12px] uppercase">${order.status}</span>
                    </div>
                </div>

                <div class="space-y-3 mb-4 pb-4 border-b border-outline-variant">
                    ${order.produtos.map(item => `
                        <div class="flex justify-between items-start">
                            <div>
                                <p class="font-body-sm">${item.nome}</p>
                                <p class="font-label-mono text-[11px] text-on-surface-variant">Qtd: ${item.quantidade}</p>
                            </div>
                            <span class="font-label-mono text-body-sm text-primary">${formatBRL(item.preco * item.quantidade)}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="flex justify-between items-center mb-4">
                    <span class="font-label-mono uppercase text-on-surface-variant">Total</span>
                    <span class="font-headline-lg text-title-sm text-primary">${formatBRL(order.valor_total)}</span>
                </div>

                <div class="space-y-2 mb-4 p-3 bg-surface-container-low rounded-md">
                    <p class="font-label-mono text-[11px] uppercase text-on-surface-variant">Endereço de Entrega</p>
                    <p class="font-body-sm">${order.endereco_entrega}</p>
                    ${order.rastreamento ? `
                        <p class="font-label-mono text-[11px] uppercase text-on-surface-variant mt-2">Rastreamento</p>
                        <p class="font-body-sm text-primary">${order.rastreamento}</p>
                    ` : ''}
                </div>

                <div class="flex gap-2">
                    <button class="flex-1 bg-primary text-background font-label-mono py-2 uppercase text-sm hover:bg-secondary-container transition-colors rounded" onclick="window.location.href='pedido-detalhes.html?id=${order.ID_pedido}'">
                        Ver Detalhes
                    </button>
                </div>
            </div>
        `;
    }

    function displayUserOrders(containerId, userId) {
        if (!window.BrechoDB || !userId) return;

        const container = document.getElementById(containerId);
        if (!container) return;

        const orders = window.BrechoDB.getUserOrders(userId);

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <span class="material-symbols-outlined text-6xl text-on-surface-variant mb-4 opacity-50">shopping_bag</span>
                    <h3 class="font-headline-lg text-title-md uppercase mb-2">Nenhum Pedido</h3>
                    <p class="font-body-sm text-on-surface-variant mb-6">Você ainda não fez nenhuma compra.</p>
                    <a href="../../index.html" class="bg-primary text-background font-label-mono px-6 py-3 inline-block uppercase hover:bg-secondary-container transition-colors">Começar Compras</a>
                </div>
            `;
            return;
        }

        let html = `<div class="space-y-4">`;
        orders.reverse().forEach(order => {
            html += createOrderCard(order);
        });
        html += `</div>`;

        container.innerHTML = html;
    }

    function displayOrderDetails(containerId, orderId) {
        if (!window.BrechoDB || !orderId) return;

        const container = document.getElementById(containerId);
        if (!container) return;

        const order = window.BrechoDB.getOrderById(orderId);
        if (!order) {
            container.innerHTML = `<p class="font-body-sm text-on-surface-variant">Pedido não encontrado.</p>`;
            return;
        }

        const payment = window.BrechoDB.getOrderPayment(orderId);
        const statusInfo = getStatusInfo(order.status);
        const seller = window.BrechoDB.getSellerProducts(order.ID_vendedor)[0]?.sellerId;

        let html = `
            <div class="max-w-2xl mx-auto space-y-6">
                <div class="bg-surface-container border border-outline-variant rounded-md p-6">
                    <div class="flex justify-between items-start mb-6">
                        <div>
                            <p class="font-label-mono text-[12px] text-on-surface-variant uppercase mb-1">Pedido #${order.ID_pedido}</p>
                            <p class="font-headline-lg text-title-md uppercase">${order.status}</p>
                        </div>
                        <div class="text-right">
                            <p class="font-label-mono text-[12px] text-on-surface-variant uppercase mb-1">${new Date(order.data_pedido).toLocaleDateString('pt-BR')}</p>
                            <div class="flex items-center gap-2 justify-end ${statusInfo.color}">
                                <span class="material-symbols-outlined">${statusInfo.icon}</span>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-4 mb-6 pb-6 border-b border-outline-variant">
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant">Itens do Pedido</h3>
                        ${order.produtos.map(item => `
                            <div class="flex justify-between items-center">
                                <div>
                                    <p class="font-body-sm font-semibold">${item.nome}</p>
                                    <p class="font-label-mono text-[11px] text-on-surface-variant">Quantidade: ${item.quantidade}</p>
                                </div>
                                <div class="text-right">
                                    <p class="font-label-mono text-[12px]">${formatBRL(item.preco)}</p>
                                    <p class="font-body-sm text-primary">${formatBRL(item.preco * item.quantidade)}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="space-y-2 mb-6 pb-6 border-b border-outline-variant">
                        <div class="flex justify-between">
                            <span class="font-label-mono text-[12px] uppercase">Subtotal</span>
                            <span class="font-body-sm">${formatBRL(order.valor_total * 0.95)}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="font-label-mono text-[12px] uppercase">Frete</span>
                            <span class="font-body-sm">${formatBRL(order.valor_total * 0.05)}</span>
                        </div>
                    </div>

                    <div class="flex justify-between items-center mb-6">
                        <span class="font-label-mono uppercase font-bold">Total</span>
                        <span class="font-headline-lg text-title-sm text-primary">${formatBRL(order.valor_total)}</span>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-surface-container border border-outline-variant rounded-md p-6">
                        <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-4">Endereço de Entrega</h3>
                        <p class="font-body-sm mb-2">${order.endereco_entrega}</p>
                        ${order.rastreamento ? `
                            <div class="mt-4 pt-4 border-t border-outline-variant">
                                <p class="font-label-mono text-[11px] uppercase text-on-surface-variant mb-2">Código de Rastreamento</p>
                                <p class="font-headline-lg text-title-sm text-primary">${order.rastreamento}</p>
                                <a href="#" target="_blank" class="font-label-mono text-[11px] uppercase text-secondary-container hover:text-primary transition-colors mt-2 inline-block">Rastrear Entrega →</a>
                            </div>
                        ` : ''}
                    </div>

                    ${payment ? `
                        <div class="bg-surface-container border border-outline-variant rounded-md p-6">
                            <h3 class="font-label-mono text-[12px] uppercase text-on-surface-variant mb-4">Pagamento</h3>
                            <div class="space-y-2 mb-4">
                                <div class="flex justify-between">
                                    <span class="font-body-sm">Método</span>
                                    <span class="font-label-mono uppercase text-[12px]">${payment.metodo}</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="font-body-sm">Status</span>
                                    <span class="font-label-mono uppercase text-[12px] text-primary">${payment.status}</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="font-body-sm">Valor</span>
                                    <span class="font-headline-lg text-title-sm text-primary">${formatBRL(payment.valor)}</span>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    global.BrechoOrders = {
        createOrderCard,
        displayUserOrders,
        displayOrderDetails,
        getStatusInfo,
        formatDate,
        formatBRL
    };

})(window);
