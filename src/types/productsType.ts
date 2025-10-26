export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  docId: string; // ID del documento en Firestore para el ítem del carrito
  product: Product;
}

export interface InitialState {
  products: Product[];
  cart: CartItem[];
}
