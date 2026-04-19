import { useState } from 'react';
import { inventory, flowers, flowerInventoryExpired } from '../../data/mockData';
import { Plus, Minus, AlertCircle, AlertTriangle } from 'lucide-react';

export function AdminInventory() {
  const [stockUpdates, setStockUpdates] = useState<{ [key: number]: number }>({});

  const handleStockUpdate = (inventoryId: number, change: number) => {
    setStockUpdates(prev => ({
      ...prev,
      [inventoryId]: (prev[inventoryId] || 0) + change
    }));
  };

  const handleSaveStock = (inventoryId: number) => {
    // In a real app, this would update the database
    alert(`Stock updated for inventory #${inventoryId}`);
    setStockUpdates(prev => {
      const updated = { ...prev };
      delete updated[inventoryId];
      return updated;
    });
  };

  const getFlowerDetails = (flowerId: number) => {
    return flowers.find(f => f.flower_id === flowerId);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Inventory Management</h1>

        {/* Expired Inventory Alert */}
        {flowerInventoryExpired.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-800 mb-2">Expired Inventory</h3>
                <div className="space-y-2">
                  {flowerInventoryExpired.map(expired => {
                    const flower = getFlowerDetails(expired.flower_id);
                    return (
                      <div key={expired.expired_id} className="flex justify-between items-center text-sm">
                        <span className="text-red-700">
                          <span className="font-medium">{flower?.flower_name}:</span> {expired.quantity} units expired
                        </span>
                        <span className="text-red-600 text-xs">
                          {expired.notes} ({new Date(expired.expired_date).toLocaleDateString()})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Flower</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Color</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Price</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Stock</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(inv => {
                  const flower = getFlowerDetails(inv.flower_id);
                  const pendingUpdate = stockUpdates[inv.inventory_id] || 0;
                  const newStock = inv.stock_quantity + pendingUpdate;
                  const isLowStock = newStock < 70;

                  return (
                    <tr key={inv.inventory_id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium">{flower?.flower_name}</td>
                      <td className="py-3 px-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: flower?.color.toLowerCase() }}
                          />
                          {flower?.color}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">₱{flower?.price.toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStockUpdate(inv.inventory_id, -10)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className={`font-semibold ${pendingUpdate !== 0 ? 'text-blue-600' : ''}`}>
                            {newStock}
                          </span>
                          <button
                            onClick={() => handleStockUpdate(inv.inventory_id, 10)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        {pendingUpdate !== 0 && (
                          <span className="text-xs text-gray-500">
                            ({pendingUpdate > 0 ? '+' : ''}{pendingUpdate})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            <AlertCircle className="w-4 h-4" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {pendingUpdate !== 0 && (
                          <button
                            onClick={() => handleSaveStock(inv.inventory_id)}
                            className="bg-pink-600 text-white px-4 py-1 rounded-md hover:bg-pink-700 transition text-sm"
                          >
                            Save
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock Summary */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Stock</h3>
            <p className="text-3xl font-bold text-pink-600">
              {inventory.reduce((sum, inv) => sum + inv.stock_quantity, 0)}
            </p>
            <p className="text-sm text-gray-600 mt-1">units</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Low Stock Items</h3>
            <p className="text-3xl font-bold text-orange-600">
              {inventory.filter(inv => inv.stock_quantity < 70).length}
            </p>
            <p className="text-sm text-gray-600 mt-1">items</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Value</h3>
            <p className="text-3xl font-bold text-green-600">
              ₱{inventory.reduce((sum, inv) => {
                const flower = flowers.find(f => f.flower_id === inv.flower_id);
                return sum + (flower?.price || 0) * inv.stock_quantity;
              }, 0).toFixed(2)}
            </p>
            <p className="text-sm text-gray-600 mt-1">inventory value</p>
          </div>
        </div>
      </div>
    </div>
  );
}