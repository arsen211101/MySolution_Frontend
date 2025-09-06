export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

export interface UpdateProductRequest {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
}
