import React, { useState } from 'react';
import { ShoppingCart, Printer, Trash, Plus, Minus, Shirt, Package, X } from 'lucide-react';

const DEFAULT_INVENTORY = [
  { id: '1', name: 'Premium Cotton T-Shirt', price: 999, size: 'M', stock: 45 },
  { id: '2', name: 'Slim Fit Denim Jeans', price: 2499, size: '32', stock: 15 },
  { id: '3', name: 'Oversized Hoodie', price: 1899, size: 'L', stock: 20 },
  { id: '4', name: 'Classic Leather Jacket', price: 5499, size: 'L', stock: 5 },
  { id: '5', name: 'Summer Linen Shirt', price: 1299, size: 'S', stock: 30 },
  { id: '6', name: 'Athletic Joggers', price: 1499, size: 'M', stock: 25 },
];

const formatINR = (amount) => {
  return amount.toLocaleString('en-IN', { 
    style: 'currency', 
    currency: 'INR', 
    minimumFractionDigits: 0,
    maximumFractionDigits: 2 
  });
};

export default function App() {
  const [inventory, setInventory] = useState(DEFAULT_INVENTORY);
  const [cart, setCart] = useState([]);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '', size: '', stock: '' });
  const [printSize, setPrintSize] = useState('3inch');
  
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const clearCart = () => setCart([]);

  const handlePrint = () => {
    window.print();
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price) return;
    
    setInventory(prev => [...prev, {
      id: Date.now().toString(),
      name: newItem.name,
      price: parseFloat(newItem.price),
      size: newItem.size || 'M',
      stock: parseInt(newItem.stock || '0')
    }]);
    setNewItem({ name: '', price: '', size: '', stock: '' });
  };

  const removeInventoryItem = (id) => {
    setInventory(prev => prev.filter(item => item.id !== id));
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = subtotal * 0.05; // 5% GST for apparel
  const total = subtotal + tax;

  return (
    <>
      <div className="app-container">
        {/* Inventory Section */}
        <div className="inventory-section">
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Shirt size={28} color="var(--accent)" />
              <h1>Lumina Clothing POS</h1>
            </div>
            <button className="primary" onClick={() => setIsInventoryOpen(true)}><Package size={18} /> Manage Inventory</button>
          </div>
          
          <div className="product-grid">
            {inventory.map(item => (
              <div key={item.id} className="glass-panel product-card" onClick={() => addToCart(item)}>
                <h3>{item.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>Size: {item.size}</span>
                  <span>Stock: {item.stock}</span>
                </div>
                <div className="price">{formatINR(item.price)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="cart-section glass-panel">
          <div style={{ padding: '20px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
            <h2><ShoppingCart size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/> Current Order</h2>
            {cart.length > 0 && <button className="icon-btn danger" onClick={clearCart}><Trash size={16}/></button>}
          </div>
          
          <div className="cart-items">
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>Cart is empty</div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{item.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{formatINR(item.price)}</div>
                  </div>
                  <div className="qty-controls">
                    <button className="icon-btn" onClick={(e) => { e.stopPropagation(); updateQty(item.id, -1); }}><Minus size={14}/></button>
                    <span style={{ width: '20px', textAlign: 'center' }}>{item.qty}</span>
                    <button className="icon-btn" onClick={(e) => { e.stopPropagation(); updateQty(item.id, 1); }}><Plus size={14}/></button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="checkout-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>GST (5%)</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Print Format</label>
              <select 
                value={printSize} 
                onChange={e => setPrintSize(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.2)', 
                  border: '1px solid var(--glass-border)', 
                  color: 'white', 
                  padding: '8px', 
                  borderRadius: '8px',
                  outline: 'none'
                }}
              >
                <option value="2inch" style={{ color: 'black' }}>2 Inch (Thermal Receipt)</option>
                <option value="3inch" style={{ color: 'black' }}>3 Inch (Thermal Receipt)</option>
                <option value="a4" style={{ color: 'black' }}>A4 (Standard Invoice)</option>
                <option value="a3" style={{ color: 'black' }}>A3 (Large Invoice)</option>
              </select>
            </div>
            <button 
              className="success" 
              style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px', marginTop: '12px' }}
              onClick={handlePrint}
              disabled={cart.length === 0}
            >
              <Printer size={20} /> Checkout & Print
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Management Modal */}
      {isInventoryOpen && (
        <div className="modal-overlay" onClick={() => setIsInventoryOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Manage Inventory</h2>
              <button className="icon-btn" onClick={() => setIsInventoryOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3>Add New Product</h3>
                <div className="form-group">
                  <label>Product Name</label>
                  <input type="text" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required placeholder="e.g. Graphic Tee" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input type="number" min="0" step="1" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required placeholder="999" />
                  </div>
                  <div className="form-group">
                    <label>Size</label>
                    <input type="text" value={newItem.size} onChange={e => setNewItem({...newItem, size: e.target.value})} placeholder="M" />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input type="number" min="0" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: e.target.value})} placeholder="10" />
                  </div>
                </div>
                <button type="submit" className="primary" style={{ alignSelf: 'flex-start' }}><Plus size={18} /> Add Product</button>
              </form>
              
              <div style={{ marginTop: '10px' }}>
                <h3>Current Stock</h3>
                <div className="inventory-list" style={{ marginTop: '16px' }}>
                  {inventory.map(item => (
                    <div key={item.id} className="inventory-list-item">
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.name}</div>
                        <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{formatINR(item.price)} • Size: {item.size} • Stock: {item.stock}</div>
                      </div>
                      <button className="icon-btn danger" onClick={() => removeInventoryItem(item.id)}><Trash size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print-only Receipt layout */}
      <div className={`receipt-wrapper size-${printSize}`}>
        <div className="receipt-header">
          <h2>Lumina Clothing</h2>
          <p>Sector 18, Noida</p>
          <p>{new Date().toLocaleString('en-IN')}</p>
          <p>--------------------------------</p>
        </div>
        
        {cart.map(item => (
          <div key={item.id} className="receipt-item">
            <span>{item.qty}x {item.name}</span>
            <span>{formatINR(item.price * item.qty)}</span>
          </div>
        ))}
        
        <div className="receipt-total" style={{ marginTop: '20px' }}>
          <div className="receipt-item">
            <span>Subtotal:</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="receipt-item">
            <span>GST (5%):</span>
            <span>{formatINR(tax)}</span>
          </div>
          <div className="receipt-item" style={{ fontSize: '18px', borderTop: '2px solid black', paddingTop: '8px', marginTop: '8px' }}>
            <span>TOTAL:</span>
            <span>{formatINR(total)}</span>
          </div>
        </div>
        
        <div className="receipt-header" style={{ marginTop: '30px' }}>
          <p>Thank you for shopping with us!</p>
          <p>Returns accepted within 15 days.</p>
        </div>
      </div>
    </>
  );
}
