// Wishlist functionality
export class WishlistManager {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('wishlist') || '[]');
  }

  addItem(product) {
    const existingItem = this.items.find(item => item.id === product.id);
    
    if (!existingItem) {
      this.items.push({
        ...product,
        addedAt: new Date().toISOString()
      });
      this.saveWishlist();
      this.dispatchUpdate();
    }
    
    return this.items;
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveWishlist();
    this.dispatchUpdate();
    return this.items;
  }

  isInWishlist(productId) {
    return this.items.some(item => item.id === productId);
  }

  clearWishlist() {
    this.items = [];
    this.saveWishlist();
    this.dispatchUpdate();
    return this.items;
  }

  getItemCount() {
    return this.items.length;
  }

  saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(this.items));
  }

  dispatchUpdate() {
    // Dispatch custom event for wishlist updates
    window.dispatchEvent(new CustomEvent('wishlistUpdated'));
  }
}

export const wishlistManager = new WishlistManager();