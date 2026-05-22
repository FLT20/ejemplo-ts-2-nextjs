"use client";

import { useCart } from "@/context/CartContext";
import Modal from "@/components/Modal";

export default function CartModal() {
  const {
    state,
    dispatch,
    cartSubtotal,
    cartTax,
    cartTotal,
    cartItemCount,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
  } = useCart();

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <Modal
      isOpen={isCartOpen}
      onClose={() => setIsCartOpen(false)}
      title={`Carrito de Compras (${cartItemCount})`}
      size="xl"
    >
      {state.items.length === 0 ? (
        <div className="py-16 text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-600 mb-2">Tu carrito está vacío</h3>
          <p className="text-slate-400 text-sm">Agrega productos desde el catálogo</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Cart Items */}
          {state.items.map((item) => {
            const itemSubtotal = item.product.price * item.quantity;
            const itemTax = itemSubtotal * item.product.taxRate;
            const itemTotal = itemSubtotal + itemTax;
            const currentProduct = state.products.find(p => p.id === item.product.id);
            const maxQty = (currentProduct?.currentStock ?? 0) + item.quantity;

            return (
              <div
                key={item.product.id}
                className="flex gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors duration-200"
              >
                {/* Image */}
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded-lg shrink-0"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-800 text-sm truncate">
                    {item.product.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    ${item.product.price.toLocaleString('es-MX', { minimumFractionDigits: 2 })} c/u
                  </p>
                  <p className="text-xs text-slate-400">
                    IVA: ${itemTax.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </p>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-white">
                      <button
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_QUANTITY',
                            productId: item.product.id,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="px-3 py-1.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-l-lg transition-colors text-sm font-bold"
                      >
                        −
                      </button>
                      <span className="px-3 py-1.5 text-sm font-semibold text-slate-700 min-w-[2rem] text-center border-x border-slate-200">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_QUANTITY',
                            productId: item.product.id,
                            quantity: item.quantity + 1,
                          })
                        }
                        disabled={item.quantity >= maxQty}
                        className="px-3 py-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-r-lg transition-colors text-sm font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        dispatch({ type: 'REMOVE_FROM_CART', productId: item.product.id })
                      }
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Eliminar"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Item total */}
                <div className="text-right shrink-0">
                  <p className="font-bold text-blue-600 text-sm">
                    ${itemTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Totals */}
          <div className="border-t border-slate-200 pt-4 mt-4 space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>${cartSubtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>IVA (16%)</span>
              <span>${cartTax.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-slate-200">
              <span>Total</span>
              <span className="text-blue-600">
                ${cartTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 pb-2">
            <button
              onClick={() => dispatch({ type: 'CLEAR_CART' })}
              className="flex-1 py-3 border border-red-200 text-red-500 rounded-xl font-medium hover:bg-red-50 transition-all duration-200 text-sm"
            >
              Vaciar carrito
            </button>
            <button
              onClick={handleCheckout}
              className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 active:scale-95 text-sm flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              Proceder al checkout
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
