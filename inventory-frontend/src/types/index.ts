// =============================
// ✅ User Types
// =============================
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

// =============================
// ✅ Auth Types
// =============================
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  status: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    token_type: string;
  };
}

// =============================
// ✅ Product & Variant Types
// =============================
export interface ProductVariant {
  id?: number;
  name: string;
  price: number;
  quantity: number;
  sku?: string | null;
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  status: 'active' | 'inactive';
  stock_status: 'In Stock' | 'Out of Stock';
  created_at: string;
  updated_at: string;
  variants: ProductVariant[];
}


export interface ProductVariant {
  id?: number;
  name: string;
  price: number;
  quantity: number;
}

export interface ProductFormData {
  name: string;
  status: 'active' | 'inactive';
  stock_quantity?: number;
  variants: ProductVariant[];
}


// ✅ Matches Laravel paginate() format
export interface ProductsResponse {
  status: boolean;
  data: {
    current_page: number;
    data: Product[];
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ProductResponse {
  status: boolean;
  message?: string;
  data: Product;
}

// =============================
// ✅ Error Types
// =============================
export interface ApiError {
  status: boolean;
  message: string;
  errors?: Record<string, string[]>;
}
