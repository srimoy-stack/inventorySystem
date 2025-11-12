import { apiService } from './api.service';
import { API_CONFIG } from '../config/api.config';
import type { 
  Product,
  ProductsResponse, 
  ProductResponse,
  ProductFormData 
} from '../types';

export const productService = {
  async getProducts(page: number = 1, perPage: number = 10): Promise<ProductsResponse> {
    return apiService.get<ProductsResponse>(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}?page=${page}&per_page=${perPage}`
    );
  },

  async getProduct(id: number): Promise<ProductResponse> {
    return apiService.get<ProductResponse>(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`
    );
  },

  async createProduct(data: ProductFormData): Promise<ProductResponse> {
    return apiService.post<ProductResponse>(
      API_CONFIG.ENDPOINTS.PRODUCTS,
      data
    );
  },

  async updateProduct(id: number, data: ProductFormData): Promise<ProductResponse> {
    return apiService.put<ProductResponse>(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`,
      data
    );
  },

  async deleteProduct(id: number): Promise<{ status: boolean; message: string }> {
    return apiService.delete(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`
    );
  },

  async restoreProduct(id: number): Promise<ProductResponse> {
    return apiService.post<ProductResponse>(
      API_CONFIG.ENDPOINTS.PRODUCTS_RESTORE(id)
    );
  },

  async exportProductsCsv(): Promise<void> {
    const blob = await apiService.get<Blob>(
      API_CONFIG.ENDPOINTS.PRODUCTS_EXPORT,
      { responseType: 'blob' }
    );

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};
