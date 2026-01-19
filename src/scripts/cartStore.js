// src/scripts/cartStore.js

const CART_KEY = 'loading_cart';

export const cartStore = {
  getCart() {
    try {
      const stored = localStorage.getItem(CART_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error parsing cart from localStorage', e);
      return [];
    }
  },

  saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      // Dispatch event so components can react
      window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }));
    } catch (e) {
      console.error('Error saving cart to localStorage', e);
    }
  },

  /**
   * Add a product to the cart.
   * We use 'title' as a unique identifier since the current data doesn't have IDs.
   * @param {Object} product - { title, category, image, ... }
   */
  addItem(product) {
    const cart = this.getCart();
    const existingItem = cart.find((item) => item.title === product.title);

    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 1) + 1;
      this.dispatchEvent('toast-message', { message: `Cantidad actualizada: ${product.title}`, type: 'success' });
    } else {
      cart.push({ ...product, quantity: 1 });
      this.dispatchEvent('toast-message', { message: `${product.title} añadido al carrito`, type: 'success' });
    }

    this.saveCart(cart);
  },

  removeItem(title) {
    const cart = this.getCart();
    const newCart = cart.filter((item) => item.title !== title);
    this.saveCart(newCart);
    this.dispatchEvent('toast-message', { message: 'Producto eliminado del carrito', type: 'info' });
  },

  updateQuantity(title, delta) {
    const cart = this.getCart();
    const item = cart.find((i) => i.title === title);

    if (item) {
      item.quantity = (item.quantity || 1) + delta;
      
      if (item.quantity <= 0) {
        this.removeItem(title);
        return; // removeItem saves the cart
      }
    }
    
    this.saveCart(cart);
  },

  dispatchEvent(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  },

  clearCart() {
    this.saveCart([]);
  },
  
  // Helper to get total count
  getCount() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }
};
