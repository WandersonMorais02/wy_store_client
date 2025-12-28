import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import api from "../../services/api";
import { cookiesCheck } from "../../lib/cookiesCheck";
import styles from "./Favorites.module.css";
import { toast } from "react-toastify";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /* =====================
   * 📃 LISTAR FAVORITOS
   * ===================== */
  useEffect(() => {
    async function loadFavorites() {
      const token = cookiesCheck();
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const { data } = await api.get("/favorites", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // backend retorna { user, products: [] }
        setFavorites(data?.products || []);
      } catch (error) {
        console.error("Erro ao carregar favoritos", error);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, [navigate]);

  /* =====================
   * ❌ REMOVER FAVORITO
   * ===================== */
  async function handleRemove(productId) {
    const token = cookiesCheck();

    try {
      await api.delete(`/favorites/${productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFavorites((prev) =>
        prev.filter((product) => product._id !== productId)
      );

        toast.success("Produto removido dos favoritos");
    } catch {
      toast.error("Erro ao remover favorito");
    }
  }

  /* =====================
   * 🛒 ADD AO CARRINHO
   * ===================== */
  async function handleAddToCart(productId) {
    const token = cookiesCheck();

    try {
      await api.post(
        "/cart/items",
        {
          product: productId,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Produto adicionado ao carrinho");
    } catch {
      toast.error("Erro ao adicionar ao carrinho");
    }
  }

  /* =====================
   * STATES
   * ===================== */
  if (loading) {
    return <p className={styles.loading}>Carregando favoritos...</p>;
  }

  if (favorites.length === 0) {
    return (
      <div className={styles.empty}>
        <Heart size={48} />
        <p>Você ainda não tem favoritos</p>
      </div>
    );
  }

  /* =====================
   * RENDER
   * ===================== */
  return (
    <div className={styles.favoritesPage}>
      <h1 className={styles.title}>Meus Favoritos</h1>

      <div className={styles.grid}>
        {favorites.map((product) => (
          <div
            key={product._id}
            className={styles.item}
            onClick={() => navigate(`/product/${product._id}`)}
          >
            <img
              src={`${import.meta.env.VITE_API_URL}/product_${product.banner}`}
              alt={product.name}
            />

            <div className={styles.info}>
              <strong>{product.name}</strong>
              <span>R$ {Number(product.price).toFixed(2)}</span>
            </div>

            <div className={styles.actions}>
              <button
                className={styles.cart}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(product._id);
                }}
              >
                <ShoppingCart size={16} />
                Carrinho
              </button>

              <button
                className={styles.remove}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(product._id);
                }}
              >
                <Heart size={16} fill="red" color="red" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
