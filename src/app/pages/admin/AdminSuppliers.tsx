import { useState } from 'react';
import { suppliers } from '../../data/mockData';
import { Plus, Edit, Trash2, Phone, Mail, MapPin } from 'lucide-react';

export function AdminSuppliers() {
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<number | null>(null);

  const handleEdit = (supplierId: number) => {
    setEditingSupplier(supplierId);
    setShowModal(true);
  };

  const handleDelete = (supplierId: number) => {
    // In a real app, this would delete from the database
    alert(`Delete supplier #${supplierId}`);
  };

  const handleAdd = () => {
    setEditingSupplier(null);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Supplier Management</h1>
          <button
            onClick={handleAdd}
            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Supplier
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suppliers.map(supplier => (
            <div key={supplier.supplier_id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-800">
                  {supplier.supplier_name}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(supplier.supplier_id)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(supplier.supplier_id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600">{supplier.address}</span>
                </div>

                <div className="border-t pt-3 space-y-2">
                  <p className="text-gray-800 font-medium">Contact Person</p>
                  <p className="text-gray-600">{supplier.contact_person}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <a
                    href={`tel:${supplier.phone}`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {supplier.phone}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <a
                    href={`mailto:${supplier.email}`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {supplier.email}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
              </h2>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Supplier Name *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="Enter supplier name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="Enter contact person name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="09XXXXXXXXX"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="supplier@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address *
                  </label>
                  <textarea
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    rows={3}
                    placeholder="Enter supplier address"
                    required
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-pink-600 text-white py-2 rounded-md hover:bg-pink-700 transition"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
