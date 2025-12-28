import { useEffect, useState } from "react";
import { Minus, Plus, Trash } from "lucide-react";
import api from "../../services/api";
import { cookiesCheck } from "../../lib/cookiesCheck";
import styles from "./Cart.module.css";
import { toast } from "react-toastify";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = cookiesCheck();

  /* =====================
   * 🔎 CARREGAR CARRINHO
   * ===================== */
  useEffect(() => {
    async function loadCart() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/cart", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCart(data);
      } catch (error) {
        console.error(error);
        setCart(null);
      } finally {
        setLoading(false);
      }
    }

    loadCart();
  }, [token]);

  /* =====================
   * ➕➖ ATUALIZAR QTD
   * ===================== */
  async function updateQuantity(itemId, quantity) {
    if (quantity < 1) return;

    try {
      const { data } = await api.put(
        `/cart/items/${itemId}`,
        { quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(data);
    } catch {
      toast.error("Erro ao atualizar quantidade");
    }
  }

  /* =====================
   * 🗑️ REMOVER ITEM
   * ===================== */
  async function removeItem(itemId) {
    try {
      await api.delete(`/cart/items/${itemId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCart((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item._id !== itemId),
      }));
    } catch {
      toast.error("Erro ao remover item");
    }
  }

  /* =====================
   * 💰 TOTAL
   * ===================== */
  const total =
    cart?.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) || 0;

  if (loading) {
    return <p className={styles.loading}>Carregando carrinho...</p>;
  }

  if (!cart || cart.items.length === 0) {
    return <p className={styles.empty}>Seu carrinho está vazio</p>;
  }

  return (
    <div className={styles.cartPage}>
      <h1>Meu Carrinho</h1>

      <div className={styles.items}>
        {cart.items.map((item) => (
          <div key={item._id} className={styles.item}>
            <img
              src={`${import.meta.env.VITE_API_URL}/product_${item.product.banner}`}
              alt={item.product.name}
            />

            <div className={styles.info}>
              <strong>{item.product.name}</strong>
              <span>R$ {item.product.price.toFixed(2)}</span>
            </div>

            <div className={styles.quantity}>
              <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>
                <Minus size={16} />
              </button>

              <span>{item.quantity}</span>

              <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                <Plus size={16} />
              </button>
            </div>

            <button
              className={styles.remove}
              onClick={() => removeItem(item._id)}
            >
              <Trash size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className={styles.summary}>
        <span>Total</span>
        <strong>R$ {total.toFixed(2)}</strong>
      </div>

      <button className={styles.checkout}>
        Finalizar compra
      </button>
    </div>
  );
}
