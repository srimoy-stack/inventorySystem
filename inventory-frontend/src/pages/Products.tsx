import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { useProducts } from '../hooks/useProducts';
import { productService } from '../services/product.service';
import { ProductModal } from '../components/products/ProductModal';
import { Plus, Download, LogOut, Package, TrendingUp, AlertCircle, Edit2, Trash2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { Product } from '../types';

export default function Products() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);


type ProductsResponse = {
  data: Product[];
  meta: {
    last_page: number;
    [key: string]: any;
  };
  [key: string]: any;
};

const { data, isLoading, isError } = useProducts(page, 5) as { data: ProductsResponse | undefined, isLoading: boolean, isError: boolean };
const products: Product[] = useMemo(() => data?.data || [], [data]);
const totalPages = data?.meta?.last_page || 1;

  const deleteProduct = useMutation({
    mutationFn: (id: number) => productService.deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  const handleDelete = useCallback(
    (id: number) => {
      if (confirm('Are you sure you want to delete this product?')) {
        deleteProduct.mutate(id);
      }
    },
    [deleteProduct]
  );

  const handleEdit = useCallback((product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  }, []);

  const handleExport = useCallback(async () => {
    try {
      const blob = await productService.exportProductsCsv();
    const url = URL.createObjectURL(blob as unknown as Blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'products_export.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to export CSV. Please try again.');
    }
  }, []);


  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <Package className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-600" size={32} />
        </div>
        <p className="mt-6 text-gray-600 text-lg font-medium">Loading your inventory...</p>
      </div>
    );

  if (isError)
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={56} />
          <p className="text-red-600 text-xl font-semibold mb-2">Failed to load products</p>
          <p className="text-gray-600">Please try refreshing the page</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 p-8 md:p-10">

        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                  <Package className="text-white" size={28} />
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Inventory Dashboard
                </h1>
              </div>
              <p className="text-gray-600 ml-14">Manage your products efficiently</p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setSelectedProduct(null);
                  setIsModalOpen(true);
                }}
                className="group px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-indigo-300 transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
              >
                <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                Add Product
              </button>
              <button
                onClick={handleExport}
                className="group px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-emerald-300 transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
              >
                <Download size={20} className="group-hover:translate-y-1 transition-transform duration-300" />
                Export CSV
              </button>
              <button
                onClick={logout}
                className="group px-5 py-3 bg-gradient-to-r from-rose-600 to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-rose-300 transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
              >
                <LogOut size={20} className="group-hover:translate-x-1 transition-transform duration-300" />
                Logout
              </button>
            </div>
          </div>

 
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/60 backdrop-blur-xl p-5 rounded-2xl shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Total Products</p>
                  <p className="text-3xl font-bold text-gray-900">{products.length}</p>
                </div>
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <Package className="text-indigo-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white/60 backdrop-blur-xl p-5 rounded-2xl shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">In Stock</p>
                  <p className="text-3xl font-bold text-green-600">
                    {products.filter(p => p.stock_status === 'In Stock').length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <TrendingUp className="text-green-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white/60 backdrop-blur-xl p-5 rounded-2xl shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Out of Stock</p>
                  <p className="text-3xl font-bold text-red-600">
                    {products.filter(p => p.stock_status !== 'In Stock').length}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-xl">
                  <AlertCircle className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Modal */}
        {isModalOpen && (
          <ProductModal
            onClose={() => setIsModalOpen(false)}
            product={selectedProduct}
          />
        )}

        {/* Table Section */}
        <div className="bg-white/60 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/50">
          {products.length === 0 ? (
            <div className="text-center py-20">
              <Sparkles className="mx-auto text-gray-300 mb-4" size={64} />
              <p className="text-gray-500 text-xl font-medium">No products found</p>
              <p className="text-gray-400 mt-2">Start by adding your first product</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b-2 border-indigo-100">
                    <th className="p-5 text-left text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Product Name
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Stock Status
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Variants
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="p-5 text-right text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) => (
                    <tr
                      key={product.id}
                      className="group hover:bg-indigo-50/50 border-b border-gray-100 transition-all duration-200"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
                            {product.name.charAt(0)}
                          </div>
                          <span className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="p-5">
                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full shadow-sm ${
                            product.stock_status === 'In Stock'
                              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                              : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                          {product.stock_status}
                        </span>
                      </td>

                      <td className="p-5">
                        {product.variants.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {product.variants.map((v) => (
                              <span
                                key={v.id}
                                className="bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-300 shadow-sm hover:shadow-md transition-shadow"
                              >
                                {v.name} — <span className="font-bold text-indigo-600">₹{v.price}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm italic">No variants</span>
                        )}
                      </td>

                      <td className="p-5">
                        <span className="capitalize text-gray-700 font-medium bg-gray-100 px-3 py-1.5 rounded-lg text-sm">
                          {product.status}
                        </span>
                      </td>

                      <td className="p-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="group/btn p-2.5 text-indigo-600 hover:text-white hover:bg-indigo-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                            title="Edit product"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="group/btn p-2.5 text-rose-600 hover:text-white hover:bg-rose-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                            title="Delete product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-8 flex justify-center items-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-2 px-5 py-3 bg-white/70 backdrop-blur-xl border-2 border-indigo-200 rounded-xl font-semibold text-gray-700 hover:bg-indigo-50 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-200"
          >
            <ChevronLeft size={20} />
            Previous
          </button>
          
          <div className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg">
            Page {page} of {totalPages}
          </div>
          
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-2 px-5 py-3 bg-white/70 backdrop-blur-xl border-2 border-indigo-200 rounded-xl font-semibold text-gray-700 hover:bg-indigo-50 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-200"
          >
            Next
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}