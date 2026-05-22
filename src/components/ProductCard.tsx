"use client";

import { Product } from "@/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { dispatch, state } = useCart();
  
  // Get current stock from the global products state
  const currentProduct = state.products.find(p => p.id === product.id);
  const currentStock = currentProduct?.currentStock ?? product.currentStock;
  const originalStock = product.originalStock;
  
  const isOutOfStock = currentStock <= 0;
  const isLowStock = currentStock > 0 && (
    currentStock <= Math.floor(originalStock * 0.25) || 
    (originalStock <= 8 && currentStock <= 2)
  );

  const cartItem = state.items.find(item => item.product.id === product.id);
  const quantityInCart = cartItem?.quantity ?? 0;

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      dispatch({ type: 'ADD_TO_CART', product });
    }
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-1 flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Category badge */}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
          {product.category}
        </span>

        {/* Stock badges */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white font-bold px-6 py-2 rounded-full text-sm">
              Agotado
            </span>
          </div>
        )}
        {isLowStock && !isOutOfStock && (
          <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse shadow-lg">
            Pocas unidades ({currentStock})
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Price & Tax */}
        <div className="mb-4">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-blue-600">
              ${product.price.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <span className="text-xs text-slate-400">
            + IVA {(product.taxRate * 100).toFixed(0)}% (${(product.price * product.taxRate).toLocaleString('es-MX', { minimumFractionDigits: 2 })})
          </span>
        </div>

        {/* Stock info */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-slate-400">
            Disponibles: {currentStock} de {originalStock}
          </span>
          {quantityInCart > 0 && (
            <span className="text-xs bg-blue-50 text-blue-600 font-semibold px-2 py-1 rounded-full">
              {quantityInCart} en carrito
            </span>
          )}
        </div>

        {/* Add to cart button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`
            w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2
            ${isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/25 active:scale-95 hover:scale-[1.02]'
            }
          `}
        >
          {isOutOfStock ? (
            <>Sin stock</>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Agregar al carrito
            </>
          )}
        </button>
      </div>
    </div>
  );
}
