"use client";

import React, { createContext, useContext, useReducer, useEffect, useState, type ReactNode } from "react";
import { CartItem, CartAction, Product } from "@/types";
import { products as initialProducts } from "@/data/products";

interface CartState {
  items: CartItem[];
  products: Product[];
}

interface CartContextType {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  cartTotal: number;
  cartSubtotal: number;
  cartTax: number;
  cartItemCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | null>(null);

function loadInitialState(): CartState {
  try {
    const savedItems = localStorage.getItem('cart_items');
    const savedProducts = localStorage.getItem('cart_products');
    if (savedItems && savedProducts) {
      const parsedItems = JSON.parse(savedItems) as CartItem[];
      const parsedProducts = JSON.parse(savedProducts) as Product[];
      if (parsedProducts.length > 0) {
        return { items: parsedItems, products: parsedProducts };
      }
    }
  } catch {
    // ignore
  }
  return { items: [], products: initialProducts };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItem = state.items.find(item => item.product.id === action.product.id);
      const product = state.products.find(p => p.id === action.product.id);
      if (!product || product.currentStock <= 0) return state;

      const updatedProducts = state.products.map(p =>
        p.id === action.product.id ? { ...p, currentStock: p.currentStock - 1 } : p
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.product.id === action.product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
          products: updatedProducts,
        };
      }
      return {
        ...state,
        items: [...state.items, { product: action.product, quantity: 1 }],
        products: updatedProducts,
      };
    }
    case 'REMOVE_FROM_CART': {
      const item = state.items.find(i => i.product.id === action.productId);
      if (!item) return state;
      const updatedProducts = state.products.map(p =>
        p.id === action.productId ? { ...p, currentStock: p.currentStock + item.quantity } : p
      );
      return {
        ...state,
        items: state.items.filter(item => item.product.id !== action.productId),
        products: updatedProducts,
      };
    }
    case 'UPDATE_QUANTITY': {
      const item = state.items.find(i => i.product.id === action.productId);
      if (!item) return state;

      if (action.quantity <= 0) {
        const updatedProducts = state.products.map(p =>
          p.id === action.productId ? { ...p, currentStock: p.currentStock + item.quantity } : p
        );
        return {
          ...state,
          items: state.items.filter(i => i.product.id !== action.productId),
          products: updatedProducts,
        };
      }

      const diff = action.quantity - item.quantity;
      const product = state.products.find(p => p.id === action.productId);
      if (!product) return state;
      if (diff > 0 && product.currentStock < diff) return state;

      const updatedProducts = state.products.map(p =>
        p.id === action.productId ? { ...p, currentStock: p.currentStock - diff } : p
      );

      return {
        ...state,
        items: state.items.map(i =>
          i.product.id === action.productId ? { ...i, quantity: action.quantity } : i
        ),
        products: updatedProducts,
      };
    }
    case 'CLEAR_CART': {
      const restoredProducts = state.products.map(p => {
        const cartItem = state.items.find(i => i.product.id === p.id);
        if (cartItem) {
          return { ...p, currentStock: p.currentStock + cartItem.quantity };
        }
        return p;
      });
      return { ...state, items: [], products: restoredProducts };
    }
    case 'LOAD_CART': {
      return { ...state, items: action.items };
    }
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialState);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Save cart to localStorage on change
  useEffect(() => {
    localStorage.setItem('cart_items', JSON.stringify(state.items));
    localStorage.setItem('cart_products', JSON.stringify(state.products));
  }, [state.items, state.products]);

  const cartSubtotal = state.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const cartTax = state.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity * item.product.taxRate,
    0
  );

  const cartTotal = cartSubtotal + cartTax;

  const cartItemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        state,
        dispatch,
        cartTotal,
        cartSubtotal,
        cartTax,
        cartItemCount,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
