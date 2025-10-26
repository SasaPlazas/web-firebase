import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { useEffect, useMemo } from "react";
import { getDocs, collection, deleteDoc, doc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import type { Product, CartItem } from "../types/productsType";
import { clearCart, setCart, removeCartItem } from "../redux/slices/productsSlice";

export const Cart = () => {
  const cartSlice = useSelector((state: RootState) => state.productsSlice.cart);
  const userID = useSelector((state: RootState) => state.auth.userID);
  const dispatch = useDispatch();

  useEffect(() => {
    const getCart = async () => {
      dispatch(clearCart());

      const querySnapshot = await getDocs(
        collection(db, "users", userID, "cart")
      );
      querySnapshot.forEach((d) => {
        const item: CartItem = { docId: d.id, product: d.data() as Product };
        dispatch(setCart(item));
      });
    };

    getCart();
  }, [dispatch, userID]);

  const grouped = useMemo(() => {
    const map = new Map<string, { product: Product; docIds: string[] }>();
    cartSlice.forEach((item) => {
      const key = item.product.id;
      const existing = map.get(key);
      if (existing) {
        existing.docIds.push(item.docId);
      } else {
        map.set(key, { product: item.product, docIds: [item.docId] });
      }
    });
    return Array.from(map.values()).map((v) => ({
      product: v.product,
      count: v.docIds.length,
      docIds: v.docIds,
    }));
  }, [cartSlice]);

  const handleRemoveOne = async (productId: string) => {
    const item = cartSlice.find((ci) => ci.product.id === productId);
    if (!item) return;
    await deleteDoc(doc(db, "users", userID, "cart", item.docId));
    dispatch(removeCartItem(item.docId));
  };

  return (
    <>
      <h1>Tu carrito de compras</h1>
      {grouped.map(({ product, count }) => (
        <div key={product.id}>
          <h3>
            {product.name} x{count}
          </h3>
          <h3>{product.price}</h3>
          <button onClick={() => handleRemoveOne(product.id)}>Eliminar uno</button>
        </div>
      ))}
    </>
  );
};
