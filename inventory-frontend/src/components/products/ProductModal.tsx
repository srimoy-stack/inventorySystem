import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../../services/product.service';
import { X, Package, DollarSign, Hash, Plus, Trash2, Save, Sparkles } from 'lucide-react';
import type { ProductFormData, Product } from '../../types';

interface ProductModalProps {
    onClose: () => void;
    product?: Product | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({ onClose, product }) => {
    const queryClient = useQueryClient();

    const [form, setForm] = useState<ProductFormData>({
        name: '',
        status: 'active',
        stock_quantity: 0,
        variants: [{ name: '', price: 0, quantity: 0 }],
    });

    // ✅ Prefill form when editing
    useEffect(() => {
        if (product) {
            setForm({
                name: product.name,
                status: product.status,
                stock_quantity: 0, // backend doesn't use this
                variants: product.variants.length
                    ? product.variants.map(v => ({
                        id: v.id, // ✅ include ID for existing variants
                        name: v.name,
                        price: v.price,
                        quantity: v.quantity,
                    }))
                    : [{ name: '', price: 0, quantity: 0 }],
            });
        }
    }, [product]);

    const mutation = useMutation({
        mutationFn: (data: ProductFormData) =>
            product
                ? productService.updateProduct(product.id, data)
                : productService.createProduct(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            onClose();
        },
    });

    const handleChange = (key: keyof ProductFormData, value: any) =>
        setForm({ ...form, [key]: value });

    const handleVariantChange = (index: number, field: string, value: any) => {
        const updated = [...form.variants];
        (updated[index] as any)[field] = value;
        setForm({ ...form, variants: updated });
    };

    const addVariant = () =>
        setForm({
            ...form,
            variants: [...form.variants, { name: '', price: 0, quantity: 0 }],
        });

    const removeVariant = (index: number) => {
        const updated = form.variants.filter((_, i) => i !== index);
        setForm({ ...form, variants: updated });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        mutation.mutate(form);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl w-full max-w-2xl relative overflow-hidden transform animate-in zoom-in-95 duration-200">
                {/* Decorative gradient overlay */}
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10"></div>

                {/* Decorative sparkles */}
                <div className="absolute top-6 right-6 text-indigo-300 opacity-50">
                    <Sparkles size={32} />
                </div>

                {/* Header */}
                <div className="relative px-8 pt-8 pb-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                                <Package className="text-white" size={28} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                    {product ? 'Edit Product' : 'Add New Product'}
                                </h2>
                                <p className="text-sm text-gray-600 mt-0.5">
                                    {product ? 'Update product details' : 'Create a new product entry'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-200 group"
                        >
                            <X className="text-gray-400 group-hover:text-gray-600 transition-colors" size={24} />
                        </button>
                    </div>
                </div>

                {/* Form Content */}
                <div className="relative px-8 py-6 max-h-[calc(100vh-12rem)] overflow-y-auto">
                    <div onSubmit={handleSubmit} className="space-y-6">
                        {/* Product Name */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Product Name
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500 transition-colors">
                                    <Package size={20} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Enter product name"
                                    value={form.name}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-white"
                                    required
                                />
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Product Status
                            </label>
                            <div className="relative">
                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        handleChange('status', e.target.value as 'active' | 'inactive')
                                    }
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-white appearance-none cursor-pointer"
                                >
                                    <option value="active">✓ Active</option>
                                    <option value="inactive">✕ Inactive</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Variants Section */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <label className="text-sm font-semibold text-gray-700">
                                    Product Variants
                                </label>
                                <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                    {form.variants.length} {form.variants.length === 1 ? 'variant' : 'variants'}
                                </span>
                            </div>

                            <div className="space-y-3">
                                {form.variants.map((v, index) => (
                                    <div
                                        key={index}
                                        className="group bg-gradient-to-br from-gray-50 to-white p-4 rounded-2xl border-2 border-gray-200 hover:border-indigo-300 transition-all duration-200 shadow-sm hover:shadow-md"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-md">
                                                {index + 1}
                                            </div>
                                            <div className="flex-1 text-sm font-medium text-gray-700">
                                                Variant {index + 1}
                                            </div>

                                        </div>
                                        <div key={index} className="grid grid-cols-12 gap-4 items-end mb-3 p-3 bg-gray-50/60 rounded-xl border border-gray-200 hover:border-indigo-300 transition-all duration-200">
                                            {/* Variant Name */}
                                            <div className="col-span-12 sm:col-span-6">
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                                    Variant Name
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g., Red, XL, 256GB"
                                                    value={v.name}
                                                    onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm"
                                                    required
                                                />
                                            </div>

                                            {/* Variant Price */}
                                            <div className="col-span-6 sm:col-span-3">
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                                    Price (₹)
                                                </label>
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-sm">₹</span>
                                                    <input
                                                        type="number"
                                                        placeholder="0.00"
                                                        value={v.price}
                                                        onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value))}
                                                        className="w-full pl-8 pr-3 py-2.5 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm"
                                                        min="0"
                                                        step="0.01"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            {/* Variant Quantity */}
                                            <div className="col-span-6 sm:col-span-3">
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                                    Quantity
                                                </label>
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-sm">#</span>
                                                    <input
                                                        type="number"
                                                        placeholder="0"
                                                        value={v.quantity}
                                                        onChange={(e) => handleVariantChange(index, 'quantity', parseInt(e.target.value))}
                                                        className="w-full pl-8 pr-3 py-2.5 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all text-sm"
                                                        min="0"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={addVariant}
                                className="mt-3 w-full py-3 border-2 border-dashed border-indigo-300 text-indigo-600 rounded-xl hover:bg-indigo-50 hover:border-indigo-400 transition-all duration-200 flex items-center justify-center gap-2 font-medium"
                            >
                                <Plus size={20} />
                                Add Another Variant
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="relative px-8 py-6 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        disabled={mutation.isPending}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-indigo-300 transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
                    >
                        {mutation.isPending ? (
                            <>
                                <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={20} />
                                {product ? 'Update Product' : 'Save Product'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};