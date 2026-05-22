"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { CheckoutData } from "@/types";
import { generateReceiptPDF } from "@/utils/generatePDF";
import Modal from "@/components/Modal";

export default function CheckoutModal() {
  const {
    state,
    dispatch,
    cartSubtotal,
    cartTax,
    cartTotal,
    isCheckoutOpen,
    setIsCheckoutOpen,
    setIsCartOpen,
  } = useCart();

  const [formData, setFormData] = useState<CheckoutData>({
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    notes: '',
  });

  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CheckoutData, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido';
    if (!formData.phone.trim()) newErrors.phone = 'El teléfono es requerido';
    if (!formData.email.trim()) newErrors.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.street.trim()) newErrors.street = 'La dirección es requerida';
    if (!formData.city.trim()) newErrors.city = 'La ciudad es requerida';
    if (!formData.state.trim()) newErrors.state = 'El estado es requerido';
    if (!formData.postalCode.trim()) newErrors.postalCode = 'El código postal es requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Generate PDF receipt
    generateReceiptPDF(state.items, cartSubtotal, cartTax, cartTotal, formData);

    // Clear cart
    dispatch({ type: 'CLEAR_CART' });
    setSuccess(true);

    // Reset after a moment
    setTimeout(() => {
      setSuccess(false);
      setIsCheckoutOpen(false);
      setFormData({
        name: '',
        phone: '',
        email: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        notes: '',
      });
    }, 3000);
  };

  const handleBack = () => {
    setIsCheckoutOpen(false);
    setIsCartOpen(true);
  };

  const handleChange = (field: keyof CheckoutData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const inputClass = (field: keyof CheckoutData) =>
    `w-full px-4 py-2.5 border rounded-xl text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
      errors[field] ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
    }`;

  if (success) {
    return (
      <Modal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Compra Realizada"
        size="md"
      >
        <div className="py-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
            <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">¡Compra exitosa!</h3>
          <p className="text-slate-500">Tu recibo PDF se ha abierto en una nueva pestaña.</p>
          <p className="text-slate-400 text-sm mt-2">Esta ventana se cerrará automáticamente...</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isCheckoutOpen}
      onClose={() => setIsCheckoutOpen(false)}
      title="Checkout - Datos de Envío"
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">{state.items.length} producto(s)</p>
              <p className="text-lg font-bold text-blue-600">
                Total: ${cartTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <button
              type="button"
              onClick={handleBack}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Volver al carrito
            </button>
          </div>
        </div>

        {/* Personal Info */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
            Información Personal
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Nombre completo *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={inputClass('name')}
                placeholder="Juan Pérez"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Teléfono *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className={inputClass('phone')}
                placeholder="+58 123 456 7890"
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={inputClass('email')}
                placeholder="correo@ejemplo.com"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
          </div>
        </div>

        {/* Address */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
            Dirección de Envío
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Calle y número *</label>
              <input
                type="text"
                value={formData.street}
                onChange={(e) => handleChange('street', e.target.value)}
                className={inputClass('street')}
                placeholder="Av. Ejemplo Sur 123"
              />
              {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Ciudad *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={inputClass('city')}
                placeholder="Barquisimeto"
              />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Estado *</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className={inputClass('state')}
                placeholder="Lara"
              />
              {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Código Postal *</label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
                className={inputClass('postalCode')}
                placeholder="06600"
              />
              {errors.postalCode && <p className="text-xs text-red-500 mt-1">{errors.postalCode}</p>}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
            Notas adicionales
          </h3>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white hover:border-slate-300"
            rows={3}
            placeholder="Instrucciones especiales de entrega..."
          />
        </div>

        {/* Submit */}
        <div className="pt-2 pb-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold text-base hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Confirmar compra y generar recibo
          </button>
        </div>
      </form>
    </Modal>
  );
}
