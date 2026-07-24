import React, { useEffect, useState } from 'react';
import API from '../services/api';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuInput from '../components/ui/NeuInput';
import NeuBadge from '../components/ui/NeuBadge';
import NeuWell from '../components/ui/NeuWell';
import { 
  Package, 
  Plus, 
  Search, 
  Download, 
  X
} from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // New Product form state
  const [newProduct, setNewProduct] = useState({
    sku: '',
    name: '',
    category: 'Audio & Electronics',
    supplier: '',
    unit_cost: 50,
    unit_price: 99.99,
    lead_time_days: 7,
    warehouse: 'Central Fulfillment Center',
    min_stock: 20,
    reorder_point: 40,
    target_stock: 150,
    safety_stock: 15,
    current_stock: 60
  });

  // Movement Form state
  const [movementForm, setMovementForm] = useState({
    type: 'sale',
    quantity: 10,
    date: new Date().toISOString().split('T')[0],
    promotion_active: false,
    seasonal_event: 'None'
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/products', {
        params: { search, category: categoryFilter, warehouse: warehouseFilter }
      });
      setProducts(res.data.products);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter, warehouseFilter]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/products', newProduct);
      setShowAddModal(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create product');
    }
  };

  const handleRecordMovement = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    try {
      await API.post(`/products/${selectedProduct.id}/movements`, movementForm);
      setShowMovementModal(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record movement');
    }
  };

  const exportCSV = () => {
    const headers = ['SKU,Name,Category,Supplier,UnitCost,UnitPrice,CurrentStock,MinStock,TargetStock,Warehouse'];
    const rows = products.map(p => 
      `"${p.sku}","${p.name}","${p.category}","${p.supplier}",${p.unit_cost},${p.unit_price},${p.current_stock},${p.min_stock},${p.target_stock},"${p.warehouse}"`
    );
    const blob = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_catalog_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#3D4852] tracking-tight">
            Products & Stock Inventory Catalog
          </h1>
          <p className="text-xs font-medium text-[#6B7280] mt-1">
            Maintain product parameters, safety stock thresholds, supplier lead times, and record stock movements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NeuButton onClick={exportCSV} variant="secondary" size="md">
            <Download className="w-4 h-4" />
            Export CSV
          </NeuButton>
          <NeuButton onClick={() => setShowAddModal(true)} variant="primary" size="md">
            <Plus className="w-4 h-4" />
            Add New Product
          </NeuButton>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <NeuCard className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#E0E5EC] text-[#3D4852] placeholder-[#6B7280] text-xs font-medium rounded-2xl pl-11 pr-4 py-2.5 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6C63FF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#E0E5EC] text-[#3D4852] text-xs font-semibold rounded-2xl px-4 py-2.5 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep"
          >
            <option value="">All Categories</option>
            <option value="Audio & Electronics">Audio & Electronics</option>
            <option value="Monitors & Displays">Monitors & Displays</option>
            <option value="Computer Peripherals">Computer Peripherals</option>
            <option value="Laptops & Computers">Laptops & Computers</option>
            <option value="Mobile Accessories">Mobile Accessories</option>
            <option value="Office Furniture">Office Furniture</option>
          </select>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="bg-[#E0E5EC] text-[#3D4852] text-xs font-semibold rounded-2xl px-4 py-2.5 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep"
          >
            <option value="">All Warehouses</option>
            <option value="Central Fulfillment Center">Central Fulfillment Center</option>
            <option value="West Coast Logistics">West Coast Logistics</option>
            <option value="East Coast Distribution">East Coast Distribution</option>
          </select>
        </div>
      </NeuCard>

      {/* Product Catalog Table */}
      <NeuCard className="overflow-hidden p-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#6B7280] uppercase text-[10px] tracking-wider border-b border-slate-300/60 font-bold">
              <tr>
                <th className="p-4">SKU / Product Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">Min / Reorder</th>
                <th className="p-4">Cost / Price</th>
                <th className="p-4">Lead Time</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/40 text-[#3D4852] font-medium">
              {loading ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-[#6B7280] font-bold">Loading product catalog...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-[#6B7280] font-bold">No products found matching filters.</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#D5DCED]/40 transition-colors">
                    <td className="p-4">
                      <div className="font-extrabold text-[#3D4852]">{p.sku}</div>
                      <div className="text-[#6B7280] text-[11px] font-medium truncate max-w-xs">{p.name}</div>
                    </td>
                    <td className="p-4 text-[#6B7280] font-medium">{p.category}</td>
                    <td className="p-4 text-[#6B7280] font-medium">{p.supplier}</td>
                    <td className="p-4">
                      <div className="font-extrabold text-sm text-[#3D4852]">{p.current_stock} units</div>
                      <div className="text-[10px] text-[#6B7280] font-medium">Valuation: ${(p.current_stock * p.unit_cost).toLocaleString()}</div>
                    </td>
                    <td className="p-4 text-[#6B7280]">
                      <span className="text-[#3D4852] font-bold">{p.min_stock}</span> / <span className="text-[#DD6B20] font-bold">{p.reorder_point}</span>
                    </td>
                    <td className="p-4">
                      <div className="text-[#3D4852] font-bold">${p.unit_cost}</div>
                      <div className="text-[10px] text-[#38B2AC] font-bold">Sell: ${p.unit_price}</div>
                    </td>
                    <td className="p-4 text-[#6B7280]">{p.lead_time_days} days</td>
                    <td className="p-4">
                      <NeuBadge variant={
                        p.current_stock <= p.min_stock ? 'danger' :
                        p.current_stock <= p.reorder_point ? 'warning' :
                        'success'
                      }>
                        {p.status_badge || 'Active'}
                      </NeuBadge>
                    </td>
                    <td className="p-4 text-right">
                      <NeuButton
                        onClick={() => { setSelectedProduct(p); setShowMovementModal(true); }}
                        variant="secondary"
                        size="sm"
                      >
                        Log Movement
                      </NeuButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </NeuCard>

      {/* Record Stock Movement Modal */}
      {showMovementModal && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <NeuCard className="w-full max-w-md p-6 border-none space-y-4">
            <div className="flex items-center justify-between border-b border-slate-300/60 pb-3">
              <h3 className="font-extrabold text-[#3D4852] text-sm">
                Record Stock Movement - {selectedProduct.sku}
              </h3>
              <button onClick={() => setShowMovementModal(false)} className="text-[#6B7280] hover:text-[#3D4852]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordMovement} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3D4852]">Movement Type</label>
                <select
                  value={movementForm.type}
                  onChange={(e) => setMovementForm({ ...movementForm, type: e.target.value })}
                  className="w-full bg-[#E0E5EC] text-[#3D4852] font-semibold rounded-2xl p-3 shadow-neu-inset"
                >
                  <option value="sale">Sale / Outbound (-)</option>
                  <option value="restock">Restock / Inbound (+)</option>
                  <option value="return">Customer Return (+)</option>
                  <option value="transfer">Warehouse Transfer</option>
                </select>
              </div>

              <NeuInput
                label="Quantity"
                type="number"
                required
                min="1"
                value={movementForm.quantity}
                onChange={(e) => setMovementForm({ ...movementForm, quantity: e.target.value })}
              />

              <NeuInput
                label="Movement Date"
                type="date"
                required
                value={movementForm.date}
                onChange={(e) => setMovementForm({ ...movementForm, date: e.target.value })}
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="promo"
                  checked={movementForm.promotion_active}
                  onChange={(e) => setMovementForm({ ...movementForm, promotion_active: e.target.checked })}
                  className="rounded bg-[#E0E5EC] border-slate-400 text-[#6C63FF]"
                />
                <label htmlFor="promo" className="text-xs font-bold text-[#3D4852]">Active Promotion / Sale Event</label>
              </div>

              {movementForm.promotion_active && (
                <NeuInput
                  label="Event Name"
                  type="text"
                  value={movementForm.seasonal_event}
                  onChange={(e) => setMovementForm({ ...movementForm, seasonal_event: e.target.value })}
                  placeholder="e.g. Black Friday Flash Sale"
                />
              )}

              <div className="flex justify-end gap-3 pt-3">
                <NeuButton type="button" onClick={() => setShowMovementModal(false)} variant="secondary" size="md">
                  Cancel
                </NeuButton>
                <NeuButton type="submit" variant="primary" size="md">
                  Save Movement
                </NeuButton>
              </div>
            </form>
          </NeuCard>
        </div>
      )}

      {/* Add New Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <NeuCard className="w-full max-w-lg p-6 border-none space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-300/60 pb-3">
              <h3 className="font-extrabold text-[#3D4852] text-sm">Add New Catalog Product</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#6B7280] hover:text-[#3D4852]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <NeuInput
                  label="SKU Code *"
                  required
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                  placeholder="e.g. AUDIO-HD-90"
                />
                <NeuInput
                  label="Product Name *"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="Wireless Headphones"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <NeuInput
                  label="Category"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                />
                <NeuInput
                  label="Supplier"
                  value={newProduct.supplier}
                  onChange={(e) => setNewProduct({ ...newProduct, supplier: e.target.value })}
                  placeholder="Supplier Corp"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <NeuInput
                  label="Unit Cost ($)"
                  type="number"
                  value={newProduct.unit_cost}
                  onChange={(e) => setNewProduct({ ...newProduct, unit_cost: e.target.value })}
                />
                <NeuInput
                  label="Unit Price ($)"
                  type="number"
                  value={newProduct.unit_price}
                  onChange={(e) => setNewProduct({ ...newProduct, unit_price: e.target.value })}
                />
                <NeuInput
                  label="Lead Time (Days)"
                  type="number"
                  value={newProduct.lead_time_days}
                  onChange={(e) => setNewProduct({ ...newProduct, lead_time_days: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                <NeuInput
                  label="Current"
                  type="number"
                  value={newProduct.current_stock}
                  onChange={(e) => setNewProduct({ ...newProduct, current_stock: e.target.value })}
                />
                <NeuInput
                  label="Min Stock"
                  type="number"
                  value={newProduct.min_stock}
                  onChange={(e) => setNewProduct({ ...newProduct, min_stock: e.target.value })}
                />
                <NeuInput
                  label="Reorder Pt"
                  type="number"
                  value={newProduct.reorder_point}
                  onChange={(e) => setNewProduct({ ...newProduct, reorder_point: e.target.value })}
                />
                <NeuInput
                  label="Target"
                  type="number"
                  value={newProduct.target_stock}
                  onChange={(e) => setNewProduct({ ...newProduct, target_stock: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <NeuButton type="button" onClick={() => setShowAddModal(false)} variant="secondary" size="md">
                  Cancel
                </NeuButton>
                <NeuButton type="submit" variant="primary" size="md">
                  Create Product
                </NeuButton>
              </div>
            </form>
          </NeuCard>
        </div>
      )}
    </div>
  );
}
