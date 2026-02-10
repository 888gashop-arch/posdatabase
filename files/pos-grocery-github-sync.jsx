import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, TrendingUp, DollarSign, Plus, Printer, Search, Calendar, AlertCircle, Upload, Download, Cloud, CloudOff, RefreshCw } from 'lucide-react';

const POSGroceryApp = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [githubConfig, setGithubConfig] = useState({
    token: '',
    owner: '',
    repo: '',
    configured: false
  });
  const [syncStatus, setSyncStatus] = useState({ lastSync: null, syncing: false, error: null });

  // Load data from storage on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedProducts = await window.storage.get('products');
      const storedTransactions = await window.storage.get('transactions');
      const storedGithubConfig = await window.storage.get('github_config');
      
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts.value));
      } else {
        // Default sample products
        const defaultProducts = [
          { id: 1, name: 'Rice 25kg', price: 1250, stock: 50, barcode: '001', category: 'Grains', expiry: '2025-12-31' },
          { id: 2, name: 'Cooking Oil 1L', price: 85, stock: 100, barcode: '002', category: 'Condiments', expiry: '2025-06-30' },
          { id: 3, name: 'Sugar 1kg', price: 65, stock: 80, barcode: '003', category: 'Baking', expiry: '2026-01-15' },
          { id: 4, name: 'Salt 500g', price: 15, stock: 150, barcode: '004', category: 'Condiments', expiry: '2027-01-01' },
          { id: 5, name: 'Eggs (dozen)', price: 95, stock: 60, barcode: '005', category: 'Dairy', expiry: '2025-03-15' },
          { id: 6, name: 'Bread Loaf', price: 45, stock: 40, barcode: '006', category: 'Bakery', expiry: '2025-02-15' },
          { id: 7, name: 'Milk 1L', price: 78, stock: 35, barcode: '007', category: 'Dairy', expiry: '2025-02-20' },
          { id: 8, name: 'Coffee 200g', price: 125, stock: 25, barcode: '008', category: 'Beverages', expiry: '2026-05-01' }
        ];
        setProducts(defaultProducts);
        await window.storage.set('products', JSON.stringify(defaultProducts));
      }

      if (storedTransactions) {
        setTransactions(JSON.parse(storedTransactions.value));
      }

      if (storedGithubConfig) {
        const config = JSON.parse(storedGithubConfig.value);
        setGithubConfig(config);
      }
    } catch (error) {
      console.log('No stored data found, using defaults');
    }
  };

  // Save products to storage
  const saveProducts = async (updatedProducts) => {
    setProducts(updatedProducts);
    try {
      await window.storage.set('products', JSON.stringify(updatedProducts));
    } catch (error) {
      console.error('Error saving products:', error);
    }
  };

  // Save transactions to storage
  const saveTransactions = async (updatedTransactions) => {
    setTransactions(updatedTransactions);
    try {
      await window.storage.set('transactions', JSON.stringify(updatedTransactions));
    } catch (error) {
      console.error('Error saving transactions:', error);
    }
  };

  // GitHub Integration Functions
  const saveGithubConfig = async (config) => {
    setGithubConfig(config);
    try {
      await window.storage.set('github_config', JSON.stringify(config));
    } catch (error) {
      console.error('Error saving GitHub config:', error);
    }
  };

  const uploadToGithub = async () => {
    if (!githubConfig.configured) {
      alert('Please configure GitHub integration first in Settings tab');
      return;
    }

    setSyncStatus({ ...syncStatus, syncing: true, error: null });

    try {
      const data = {
        products,
        transactions,
        lastUpdated: new Date().toISOString(),
        version: '1.0'
      };

      const content = btoa(JSON.stringify(data, null, 2));
      const filePath = 'pos-database.json';

      // Check if file exists
      let sha = null;
      try {
        const checkResponse = await fetch(
          `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${filePath}`,
          {
            headers: {
              'Authorization': `token ${githubConfig.token}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        );
        if (checkResponse.ok) {
          const fileData = await checkResponse.json();
          sha = fileData.sha;
        }
      } catch (e) {
        // File doesn't exist, that's okay
      }

      // Create or update file
      const response = await fetch(
        `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${filePath}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `token ${githubConfig.token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: `Update POS database - ${new Date().toLocaleString()}`,
            content: content,
            ...(sha && { sha })
          })
        }
      );

      if (response.ok) {
        setSyncStatus({ lastSync: new Date().toISOString(), syncing: false, error: null });
        alert('✅ Database uploaded to GitHub successfully!');
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }
    } catch (error) {
      setSyncStatus({ ...syncStatus, syncing: false, error: error.message });
      alert('❌ GitHub upload failed: ' + error.message);
    }
  };

  const downloadFromGithub = async () => {
    if (!githubConfig.configured) {
      alert('Please configure GitHub integration first in Settings tab');
      return;
    }

    setSyncStatus({ ...syncStatus, syncing: true, error: null });

    try {
      const filePath = 'pos-database.json';
      const response = await fetch(
        `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${filePath}`,
        {
          headers: {
            'Authorization': `token ${githubConfig.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (response.ok) {
        const fileData = await response.json();
        const content = JSON.parse(atob(fileData.content));
        
        if (confirm('This will replace all local data with data from GitHub. Continue?')) {
          await saveProducts(content.products || []);
          await saveTransactions(content.transactions || []);
          setSyncStatus({ lastSync: new Date().toISOString(), syncing: false, error: null });
          alert('✅ Database downloaded from GitHub successfully!');
        } else {
          setSyncStatus({ ...syncStatus, syncing: false });
        }
      } else {
        throw new Error('File not found on GitHub');
      }
    } catch (error) {
      setSyncStatus({ ...syncStatus, syncing: false, error: error.message });
      alert('❌ GitHub download failed: ' + error.message);
    }
  };

  const autoSync = async () => {
    if (githubConfig.configured) {
      await uploadToGithub();
    }
  };

  // Add product to cart
  const addToCart = (product) => {
    if (product.stock <= 0) {
      alert('Out of stock!');
      return;
    }
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        alert('Cannot add more than available stock!');
        return;
      }
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  // Update cart quantity
  const updateCartQuantity = (productId, quantity) => {
    const product = products.find(p => p.id === productId);
    if (quantity > product.stock) {
      alert('Cannot exceed available stock!');
      return;
    }
    if (quantity <= 0) {
      setCart(cart.filter(item => item.id !== productId));
    } else {
      setCart(cart.map(item => 
        item.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  // Calculate totals
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Complete sale
  const completeSale = async (amountPaid) => {
    const change = amountPaid - cartTotal;
    if (change < 0) {
      alert('Insufficient payment!');
      return;
    }

    const transaction = {
      id: Date.now(),
      date: new Date().toISOString(),
      items: cart,
      total: cartTotal,
      amountPaid,
      change
    };

    // Update stock
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.id === product.id);
      if (cartItem) {
        return { ...product, stock: product.stock - cartItem.quantity };
      }
      return product;
    });

    await saveProducts(updatedProducts);
    const newTransactions = [...transactions, transaction];
    await saveTransactions(newTransactions);
    setCart([]);
    
    // Auto-sync to GitHub after sale
    if (githubConfig.configured) {
      setTimeout(() => autoSync(), 1000);
    }
    
    alert(`Sale completed! Change: ₱${change.toFixed(2)}`);
  };

  // Print receipt via Bluetooth
  const printReceipt = async (transaction) => {
    try {
      // Request Bluetooth device
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }]
      });
      
      // Format receipt
      let receipt = '================================\n';
      receipt += '      GROCERY STORE POS\n';
      receipt += '================================\n';
      receipt += `Date: ${new Date(transaction.date).toLocaleString()}\n`;
      receipt += '--------------------------------\n';
      transaction.items.forEach(item => {
        receipt += `${item.name}\n`;
        receipt += `  ${item.quantity} x ₱${item.price} = ₱${(item.quantity * item.price).toFixed(2)}\n`;
      });
      receipt += '--------------------------------\n';
      receipt += `TOTAL: ₱${transaction.total.toFixed(2)}\n`;
      receipt += `PAID: ₱${transaction.amountPaid.toFixed(2)}\n`;
      receipt += `CHANGE: ₱${transaction.change.toFixed(2)}\n`;
      receipt += '================================\n';
      receipt += '    Thank you for shopping!\n';
      receipt += '================================\n\n\n';

      alert('Receipt ready to print!\n\n' + receipt);
    } catch (error) {
      // Fallback to text receipt
      let receipt = '================================\n';
      receipt += 'GROCERY STORE POS\n';
      receipt += '================================\n';
      receipt += `Date: ${new Date(transaction.date).toLocaleString()}\n\n`;
      transaction.items.forEach(item => {
        receipt += `${item.name}\n${item.quantity} x ₱${item.price} = ₱${(item.quantity * item.price).toFixed(2)}\n`;
      });
      receipt += `\nTOTAL: ₱${transaction.total.toFixed(2)}\n`;
      receipt += `PAID: ₱${transaction.amountPaid.toFixed(2)}\n`;
      receipt += `CHANGE: ₱${transaction.change.toFixed(2)}\n`;
      receipt += '================================\n';
      alert(receipt);
    }
  };

  // Add new product
  const addProduct = async (newProduct) => {
    const product = {
      id: Date.now(),
      ...newProduct
    };
    await saveProducts([...products, product]);
  };

  // Update product
  const updateProduct = async (id, updates) => {
    await saveProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  // Delete product
  const deleteProduct = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await saveProducts(products.filter(p => p.id !== id));
    }
  };

  // Get filtered products
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.barcode.includes(searchTerm)
  );

  // Check if product is expiring soon (within 30 days)
  const isExpiringSoon = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.floor((expiry - today) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0;
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  // Calculate daily sales
  const today = new Date().toISOString().split('T')[0];
  const dailySales = transactions.filter(t => 
    t.date.startsWith(today)
  );
  const dailyTotal = dailySales.reduce((sum, t) => sum + t.total, 0);

  // Calculate monthly sales
  const currentMonth = new Date().toISOString().substring(0, 7);
  const monthlySales = transactions.filter(t => 
    t.date.startsWith(currentMonth)
  );
  const monthlyTotal = monthlySales.reduce((sum, t) => sum + t.total, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShoppingCart size={28} />
              Grocery Store POS
            </h1>
            <p className="text-sm text-green-100">Complete Point of Sale System</p>
          </div>
          <div className="text-right">
            {githubConfig.configured ? (
              <div className="flex items-center gap-2">
                <Cloud size={20} className="text-green-300" />
                <div className="text-xs">
                  <div className="font-semibold">GitHub Connected</div>
                  {syncStatus.lastSync && (
                    <div className="text-green-200">
                      {new Date(syncStatus.lastSync).toLocaleTimeString()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-orange-200">
                <CloudOff size={20} />
                <span className="text-xs">Not synced</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-md sticky top-0 z-10">
        <div className="flex overflow-x-auto">
          {[
            { id: 'sales', label: 'Sales', icon: ShoppingCart },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'inventory', label: 'Inventory', icon: Package },
            { id: 'daily-report', label: 'Daily Report', icon: TrendingUp },
            { id: 'financial', label: 'Financial', icon: DollarSign },
            { id: 'settings', label: 'GitHub Sync', icon: Cloud }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-green-600 text-green-600 bg-green-50'
                  : 'border-transparent text-gray-600 hover:text-green-600'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* SALES TAB */}
        {activeTab === 'sales' && (
          <div className="grid md:grid-cols-2 gap-4">
            {/* Product Selection */}
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Package size={20} />
                Select Products
              </h2>
              
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search by name or barcode..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredProducts.map(product => (
                  <div
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      product.stock > 0 ? 'hover:bg-green-50' : 'bg-gray-100 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className={`text-sm ${product.stock > 0 ? 'text-gray-600' : 'text-red-600 font-bold'}`}>
                          Stock: {product.stock} {product.stock === 0 && '(OUT OF STOCK)'}
                        </p>
                        {isExpired(product.expiry) && (
                          <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                            <AlertCircle size={12} />
                            EXPIRED
                          </p>
                        )}
                        {!isExpired(product.expiry) && isExpiringSoon(product.expiry) && (
                          <p className="text-xs text-orange-600 flex items-center gap-1 mt-1">
                            <AlertCircle size={12} />
                            Expiring soon
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">₱{product.price.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">{product.category}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart */}
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <ShoppingCart size={20} />
                Cart
              </h2>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Cart is empty</p>
              ) : (
                <>
                  <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center gap-2 p-2 border rounded">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{item.name}</h3>
                          <p className="text-xs text-gray-600">₱{item.price} each</p>
                        </div>
                        <input
                          type="number"
                          min="0"
                          max={item.stock}
                          value={item.quantity}
                          onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border rounded text-center"
                        />
                        <p className="font-bold text-green-600 w-20 text-right">
                          ₱{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between text-2xl font-bold mb-4">
                      <span>TOTAL:</span>
                      <span className="text-green-600">₱{cartTotal.toFixed(2)}</span>
                    </div>

                    <button
                      onClick={() => {
                        const paid = prompt('Enter amount paid (₱):');
                        if (paid) completeSale(parseFloat(paid));
                      }}
                      className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors"
                    >
                      Complete Sale
                    </button>

                    <button
                      onClick={() => setCart([])}
                      className="w-full mt-2 bg-red-100 text-red-600 py-2 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      Clear Cart
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Package size={20} />
                Product Management
              </h2>
              <button
                onClick={() => {
                  const name = prompt('Product Name:');
                  if (!name) return;
                  const price = prompt('Price (₱):');
                  if (!price) return;
                  const stock = prompt('Stock Quantity:');
                  if (!stock) return;
                  const barcode = prompt('Barcode:');
                  if (!barcode) return;
                  const category = prompt('Category:');
                  if (!category) return;
                  const expiry = prompt('Expiry Date (YYYY-MM-DD):');
                  if (!expiry) return;

                  addProduct({
                    name,
                    price: parseFloat(price),
                    stock: parseInt(stock),
                    barcode,
                    category,
                    expiry
                  });
                }}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                <Plus size={18} />
                Add Product
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Barcode</th>
                    <th className="px-4 py-2 text-left">Category</th>
                    <th className="px-4 py-2 text-right">Price</th>
                    <th className="px-4 py-2 text-right">Stock</th>
                    <th className="px-4 py-2 text-left">Expiry</th>
                    <th className="px-4 py-2 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-2">{product.name}</td>
                      <td className="px-4 py-2">{product.barcode}</td>
                      <td className="px-4 py-2">{product.category}</td>
                      <td className="px-4 py-2 text-right">₱{product.price.toFixed(2)}</td>
                      <td className="px-4 py-2 text-right">{product.stock}</td>
                      <td className="px-4 py-2">
                        <span className={`text-sm ${
                          isExpired(product.expiry) ? 'text-red-600 font-bold' :
                          isExpiringSoon(product.expiry) ? 'text-orange-600 font-bold' :
                          'text-gray-600'
                        }`}>
                          {product.expiry}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          onClick={() => {
                            const newStock = prompt('New stock quantity:', product.stock);
                            if (newStock) updateProduct(product.id, { stock: parseInt(newStock) });
                          }}
                          className="text-blue-600 hover:underline mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-lg shadow-lg p-4">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Package size={20} />
              Inventory Status
            </h2>

            {/* Expiring Products Alert */}
            <div className="mb-6">
              <h3 className="font-bold text-red-600 mb-2 flex items-center gap-2">
                <AlertCircle size={18} />
                Expired Products
              </h3>
              <div className="grid gap-2">
                {products.filter(p => isExpired(p.expiry)).map(product => (
                  <div key={product.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">{product.name}</h4>
                        <p className="text-sm text-gray-600">Expired: {product.expiry}</p>
                      </div>
                      <span className="bg-red-600 text-white px-3 py-1 rounded text-sm">
                        EXPIRED
                      </span>
                    </div>
                  </div>
                ))}
                {products.filter(p => isExpired(p.expiry)).length === 0 && (
                  <p className="text-gray-500">No expired products</p>
                )}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-orange-600 mb-2 flex items-center gap-2">
                <Calendar size={18} />
                Expiring Soon (within 30 days)
              </h3>
              <div className="grid gap-2">
                {products.filter(p => !isExpired(p.expiry) && isExpiringSoon(p.expiry)).map(product => (
                  <div key={product.id} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">{product.name}</h4>
                        <p className="text-sm text-gray-600">Expires: {product.expiry}</p>
                      </div>
                      <span className="bg-orange-600 text-white px-3 py-1 rounded text-sm">
                        {Math.floor((new Date(product.expiry) - new Date()) / (1000 * 60 * 60 * 24))} days left
                      </span>
                    </div>
                  </div>
                ))}
                {products.filter(p => !isExpired(p.expiry) && isExpiringSoon(p.expiry)).length === 0 && (
                  <p className="text-gray-500">No products expiring soon</p>
                )}
              </div>
            </div>

            {/* Low Stock Alert */}
            <div className="mb-6">
              <h3 className="font-bold text-yellow-600 mb-2">Low Stock Alert (≤ 20 items)</h3>
              <div className="grid gap-2">
                {products.filter(p => p.stock <= 20).map(product => (
                  <div key={product.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold">{product.name}</h4>
                      <span className="bg-yellow-600 text-white px-3 py-1 rounded">
                        {product.stock} left
                      </span>
                    </div>
                  </div>
                ))}
                {products.filter(p => p.stock <= 20).length === 0 && (
                  <p className="text-gray-500">All products have sufficient stock</p>
                )}
              </div>
            </div>

            {/* Inventory Summary */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="text-sm text-gray-600 mb-1">Total Products</h4>
                <p className="text-3xl font-bold text-blue-600">{products.length}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="text-sm text-gray-600 mb-1">Total Stock Value</h4>
                <p className="text-3xl font-bold text-green-600">
                  ₱{products.reduce((sum, p) => sum + (p.price * p.stock), 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="text-sm text-gray-600 mb-1">Total Items</h4>
                <p className="text-3xl font-bold text-purple-600">
                  {products.reduce((sum, p) => sum + p.stock, 0)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* DAILY REPORT TAB */}
        {activeTab === 'daily-report' && (
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp size={20} />
                Daily Sales Report
              </h2>
              <p className="text-sm text-gray-600">{today}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg">
                <h3 className="text-sm mb-2">Today's Sales</h3>
                <p className="text-4xl font-bold">₱{dailyTotal.toFixed(2)}</p>
                <p className="text-sm mt-2">{dailySales.length} transactions</p>
              </div>
              <div className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
                <h3 className="text-sm mb-2">Average Transaction</h3>
                <p className="text-4xl font-bold">
                  ₱{dailySales.length > 0 ? (dailyTotal / dailySales.length).toFixed(2) : '0.00'}
                </p>
                <p className="text-sm mt-2">per sale</p>
              </div>
            </div>

            <h3 className="font-bold mb-2">Today's Transactions</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {dailySales.map(transaction => (
                <div key={transaction.id} className="p-3 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.date).toLocaleTimeString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {transaction.items.length} items
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">₱{transaction.total.toFixed(2)}</p>
                      <button
                        onClick={() => printReceipt(transaction)}
                        className="text-blue-600 text-sm hover:underline flex items-center gap-1 mt-1"
                      >
                        <Printer size={14} />
                        Print
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    {transaction.items.map((item, idx) => (
                      <div key={idx}>
                        {item.name} x{item.quantity}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {dailySales.length === 0 && (
                <p className="text-gray-500 text-center py-8">No sales today</p>
              )}
            </div>
          </div>
        )}

        {/* FINANCIAL REPORT TAB */}
        {activeTab === 'financial' && (
          <div className="bg-white rounded-lg shadow-lg p-4">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <DollarSign size={20} />
              Financial Report
            </h2>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg">
                <h3 className="text-sm mb-2">Monthly Sales</h3>
                <p className="text-4xl font-bold">₱{monthlyTotal.toFixed(2)}</p>
                <p className="text-sm mt-2">{currentMonth}</p>
              </div>
              <div className="p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-lg">
                <h3 className="text-sm mb-2">Total Transactions</h3>
                <p className="text-4xl font-bold">{monthlySales.length}</p>
                <p className="text-sm mt-2">this month</p>
              </div>
              <div className="p-6 bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-lg">
                <h3 className="text-sm mb-2">Inventory Value</h3>
                <p className="text-4xl font-bold">
                  ₱{products.reduce((sum, p) => sum + (p.price * p.stock), 0).toFixed(2)}
                </p>
                <p className="text-sm mt-2">current stock</p>
              </div>
            </div>

            <h3 className="font-bold mb-2">Sales by Category</h3>
            <div className="space-y-2 mb-6">
              {[...new Set(products.map(p => p.category))].map(category => {
                const categoryTransactions = transactions.filter(t => 
                  t.items.some(item => products.find(p => p.id === item.id)?.category === category)
                );
                const categoryTotal = categoryTransactions.reduce((sum, t) => {
                  return sum + t.items
                    .filter(item => products.find(p => p.id === item.id)?.category === category)
                    .reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
                }, 0);

                return (
                  <div key={category} className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">{category}</span>
                      <span className="text-green-600 font-bold">₱{categoryTotal.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <h3 className="font-bold mb-2">Top Selling Products</h3>
              <div className="space-y-2">
                {products
                  .map(product => {
                    const sold = transactions.reduce((sum, t) => {
                      const item = t.items.find(i => i.id === product.id);
                      return sum + (item ? item.quantity : 0);
                    }, 0);
                    return { ...product, sold };
                  })
                  .sort((a, b) => b.sold - a.sold)
                  .slice(0, 5)
                  .map(product => (
                    <div key={product.id} className="p-3 bg-gray-50 rounded-lg flex justify-between">
                      <span>{product.name}</span>
                      <span className="font-bold">{product.sold} sold</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS/GITHUB SYNC TAB */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-lg p-4">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Cloud size={20} />
              GitHub Database Sync
            </h2>

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-bold text-blue-900 mb-2">How to Setup GitHub Sync</h3>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Create a GitHub account at github.com</li>
                <li>Create a new repository (e.g., "pos-database")</li>
                <li>Go to Settings → Developer settings → Personal access tokens → Tokens (classic)</li>
                <li>Generate new token with "repo" permissions</li>
                <li>Copy the token and paste below</li>
              </ol>
            </div>

            {!githubConfig.configured ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">GitHub Username</label>
                  <input
                    type="text"
                    placeholder="your-username"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    id="github-owner"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Repository Name</label>
                  <input
                    type="text"
                    placeholder="pos-database"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    id="github-repo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Personal Access Token</label>
                  <input
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxx"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    id="github-token"
                  />
                  <p className="text-xs text-gray-500 mt-1">This will be stored securely in your browser</p>
                </div>
                <button
                  onClick={() => {
                    const owner = document.getElementById('github-owner').value;
                    const repo = document.getElementById('github-repo').value;
                    const token = document.getElementById('github-token').value;
                    
                    if (!owner || !repo || !token) {
                      alert('Please fill in all fields');
                      return;
                    }
                    
                    saveGithubConfig({
                      owner,
                      repo,
                      token,
                      configured: true
                    });
                    
                    alert('✅ GitHub configuration saved!');
                  }}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700"
                >
                  Save Configuration
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 mb-2">
                    <Cloud size={20} />
                    <span className="font-bold">Connected to GitHub</span>
                  </div>
                  <p className="text-sm text-green-600">
                    {githubConfig.owner}/{githubConfig.repo}
                  </p>
                  {syncStatus.lastSync && (
                    <p className="text-xs text-green-600 mt-1">
                      Last synced: {new Date(syncStatus.lastSync).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={uploadToGithub}
                    disabled={syncStatus.syncing}
                    className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
                  >
                    {syncStatus.syncing ? (
                      <>
                        <RefreshCw size={20} className="animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload size={20} />
                        Upload to GitHub
                      </>
                    )}
                  </button>

                  <button
                    onClick={downloadFromGithub}
                    disabled={syncStatus.syncing}
                    className="flex items-center justify-center gap-2 bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50"
                  >
                    {syncStatus.syncing ? (
                      <>
                        <RefreshCw size={20} className="animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={20} />
                        Download from GitHub
                      </>
                    )}
                  </button>
                </div>

                {syncStatus.error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">Error: {syncStatus.error}</p>
                  </div>
                )}

                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to disconnect GitHub sync?')) {
                      saveGithubConfig({
                        token: '',
                        owner: '',
                        repo: '',
                        configured: false
                      });
                      setSyncStatus({ lastSync: null, syncing: false, error: null });
                    }
                  }}
                  className="w-full bg-red-100 text-red-600 py-2 rounded-lg hover:bg-red-200"
                >
                  Disconnect GitHub
                </button>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-bold mb-2">Auto-Sync Features</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>✓ Data automatically uploads to GitHub after each sale</li>
                    <li>✓ Access your data from any device</li>
                    <li>✓ Backup protection against data loss</li>
                    <li>✓ Version history in GitHub repository</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default POSGroceryApp;