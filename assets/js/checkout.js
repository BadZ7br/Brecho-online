/**
 * CORRE BRECHÓ — Checkout e Pagamento
 * Gerencia fluxo de pagamento e criação de pedidos
 */

(function (global) {
    'use strict';

    function formatBRL(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    const PAYMENT_METHODS = [
        { id: 'pix', name: 'Pix (Transferência Instantânea)', icon: 'qr_code_2' },
        { id: 'cartao', name: 'Cartão de Crédito', icon: 'credit_card' },
        { id: 'boleto', name: 'Boleto Bancário', icon: 'description' }
    ];

    function createCheckoutSummary(cart, shipping = 0, discount = 0) {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = subtotal + shipping - discount;

        return `
            <div class="space-y-4">
                <h3 class="font-headline-lg text-title-md uppercase mb-6">Resumo do Pedido</h3>

                <div class="space-y-2 pb-4 border-b border-outline-variant">
                    ${cart.map(item => `
                        <div class="flex justify-between">
                            <span class="font-body-sm">${item.name} (x${item.quantity})</span>
                            <span class="font-label-mono text-[12px]">${formatBRL(item.price * item.quantity)}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="space-y-2 mb-4">
                    <div class="flex justify-between">
                        <span class="font-label-mono text-[12px] uppercase">Subtotal</span>
                        <span class="font-body-sm">${formatBRL(subtotal)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="font-label-mono text-[12px] uppercase">Frete</span>
                        <span class="font-body-sm">${formatBRL(shipping)}</span>
                    </div>
                    ${discount > 0 ? `
                        <div class="flex justify-between text-secondary-container">
                            <span class="font-label-mono text-[12px] uppercase">Desconto</span>
                            <span class="font-body-sm">-${formatBRL(discount)}</span>
                        </div>
                    ` : ''}
                </div>

                <div class="flex justify-between pt-4 border-t-2 border-primary">
                    <span class="font-label-mono uppercase font-bold">Total</span>
                    <span class="font-headline-lg text-title-sm text-primary">${formatBRL(total)}</span>
                </div>
            </div>
        `;
    }

    function createPaymentForm(orderId, total) {
        return `
            <form id="paymentForm" class="space-y-6">
                <div>
                    <h3 class="font-headline-lg text-title-md uppercase mb-4">Escolha o Método de Pagamento</h3>
                    <div class="space-y-3" id="paymentMethods">
                        ${PAYMENT_METHODS.map(method => `
                            <label class="flex items-start p-4 border-2 border-outline-variant rounded-md cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-surface-container-high">
                                <input type="radio" name="paymentMethod" value="${method.id}" class="mt-1 mr-3" required>
                                <div class="flex-1">
                                    <div class="flex items-center gap-2 mb-1">
                                        <span class="material-symbols-outlined text-primary">${method.icon}</span>
                                        <span class="font-label-mono uppercase font-bold text-[12px]">${method.name}</span>
                                    </div>
                                    <p class="font-body-sm text-on-surface-variant text-[12px]">
                                        ${method.id === 'pix' ? 'Transferência instantânea. Você receberá um código QR para escanear.' : 
                                          method.id === 'cartao' ? 'Parcelamento em até 12x sem juros.' :
                                          'Boleto disponível para download após confirmação.'}
                                    </p>
                                </div>
                            </label>
                        `).join('')}
                    </div>
                </div>

                <div id="pixSection" class="hidden p-4 bg-surface-container border border-outline-variant rounded-md">
                    <h4 class="font-label-mono text-[12px] uppercase mb-3">Código QR Pix</h4>
                    <div class="bg-white p-4 rounded-md mb-3 flex justify-center">
                        <div class="w-32 h-32 bg-gray-200 rounded flex items-center justify-center text-gray-400 font-body-sm">
                            [QR Code]
                        </div>
                    </div>
                    <p class="font-body-sm text-on-surface-variant text-[12px]">Escaneie o código QR com seu app bancário para confirmar o pagamento.</p>
                </div>

                <div id="cardSection" class="hidden space-y-4 p-4 bg-surface-container border border-outline-variant rounded-md">
                    <h4 class="font-label-mono text-[12px] uppercase">Dados do Cartão</h4>
                    <input type="text" placeholder="Número do Cartão" maxlength="19" class="w-full p-3 bg-background border border-outline-variant rounded-md font-body-sm" required>
                    <div class="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="MM/YY" maxlength="5" class="p-3 bg-background border border-outline-variant rounded-md font-body-sm" required>
                        <input type="text" placeholder="CVV" maxlength="3" class="p-3 bg-background border border-outline-variant rounded-md font-body-sm" required>
                    </div>
                </div>

                <div class="p-4 bg-surface-container-low border border-outline-variant rounded-md">
                    <p class="font-body-sm text-on-surface-variant text-[12px] mb-2">💳 <strong>Informações Seguras</strong></p>
                    <p class="font-body-sm text-on-surface-variant text-[11px]">Seus dados de pagamento são criptografados e nunca são armazenados em nossos servidores. Este é um ambiente de demonstração.</p>
                </div>

                <button type="submit" class="w-full bg-primary text-background font-headline-lg py-4 uppercase hover:bg-secondary-container transition-colors rounded">
                    Confirmar Pagamento - ${total}
                </button>
            </form>
        `;
    }

    function setupPaymentForm(formId, orderId, onPaymentSuccess) {
        const form = document.getElementById(formId);
        if (!form) return;

        const pixSection = document.getElementById('pixSection');
        const cardSection = document.getElementById('cardSection');
        const methodInputs = form.querySelectorAll('input[name="paymentMethod"]');

        methodInputs.forEach(input => {
            input.addEventListener('change', () => {
                pixSection.classList.toggle('hidden', input.value !== 'pix');
                cardSection.classList.toggle('hidden', input.value !== 'cartao');
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const selectedMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value;
            if (!selectedMethod) {
                alert('Selecione um método de pagamento.');
                return;
            }

            if (!window.BrechoDB || !orderId) {
                alert('Erro ao processar pagamento.');
                return;
            }

            const order = window.BrechoDB.getOrderById(orderId);
            if (!order) {
                alert('Pedido não encontrado.');
                return;
            }

            // Simular pagamento
            const payment = window.BrechoDB.addPayment(orderId, selectedMethod, order.valor_total);
            
            // Simular confirmação automática após 2 segundos
            setTimeout(() => {
                window.BrechoDB.updatePaymentStatus(payment.ID_pagamento, 'Confirmado');
                
                if (onPaymentSuccess) {
                    onPaymentSuccess(orderId, payment);
                }

                // Redirecionar para página de sucesso
                alert(`✅ Pagamento de ${selectedMethod.toUpperCase()} confirmado com sucesso!\nSeu pedido #${orderId} foi recebido.`);
                window.location.href = `pedido-detalhes.html?id=${orderId}`;
            }, 2000);

            // Desabilitar botão enquanto processa
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span class="material-symbols-outlined animate-spin">refresh</span> Processando...`;
        });
    }

    function processCheckout(cart, endereco) {
        if (!window.BrechoDB || cart.length === 0) return null;

        const user = window.BrechoDB.getCurrentUser();
        if (!user || user.type !== 'usuario') {
            alert('Você deve estar logado para fazer uma compra.');
            window.location.href = 'login.html';
            return null;
        }

        // Agrupar produtos por vendedor
        const ordersByVendor = {};
        cart.forEach(item => {
            const vendorId = item.sellerId || 1;
            if (!ordersByVendor[vendorId]) {
                ordersByVendor[vendorId] = [];
            }
            ordersByVendor[vendorId].push(item);
        });

        // Criar pedidos (um por vendedor)
        const orders = Object.entries(ordersByVendor).map(([vendorId, produtos]) => {
            const total = produtos.reduce((sum, p) => sum + (p.price * p.quantity), 0);
            
            const order = window.BrechoDB.createOrder(
                user.id,
                parseInt(vendorId),
                produtos.map(p => ({
                    ID_produto: p.ID_produto,
                    nome: p.name,
                    quantidade: p.quantity,
                    preco: p.price
                })),
                endereco,
                total
            );

            return order;
        });

        return orders;
    }

    global.BrechoCheckout = {
        createCheckoutSummary,
        createPaymentForm,
        setupPaymentForm,
        processCheckout,
        formatBRL,
        PAYMENT_METHODS
    };

})(window);
