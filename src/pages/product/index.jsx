import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heart, ShoppingCart, Truck, Minus, Plus } from "lucide-react";
import api from "../../services/api";
import { cookiesCheck } from "../../lib/cookiesCheck";
import styles from "./Product.module.css";
import { toast } from "react-toastify";

export default function Product() {
  const [product, setProduct] = useState({});
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState(null);
  const [shipping, setShipping] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const { id } = useParams();
  const subtotal = (product.price || 0) * quantity;

  /* =====================
   * 🔎 CARREGAR PRODUTO
   * ===================== */
  useEffect(() => {
    async function loadProduct() {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (error) {
        console.error("Erro ao carregar produto:", error);
      }
    }

    loadProduct();
  }, [id]);

  /* =====================
   * ❤️ CHECAR FAVORITO
   * ===================== */
  useEffect(() => {
    async function checkFavorite() {
      const token = cookiesCheck();
      if (!token || !id) return;

      try {
        const { data } = await api.get("/favorites", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const favorited =
          data?.products?.some((p) => p._id === id) || false;

        setIsFavorite(favorited);
      } catch {
        setIsFavorite(false);
      }
    }

    checkFavorite();
  }, [id]);

  /* =====================
   * 📦 FRETE (INALTERADO)
   * ===================== */
  function formatCep(value) {
    return value
      .replace(/\D/g, "")
      .replace(/^(\d{5})(\d)/, "$1-$2")
      .slice(0, 9);
  }

  async function calculateShipping() {
    const cleanCep = cep.replace("-", "");

    if (cleanCep.length !== 8) {
      setError("Digite um CEP válido");
      return;
    }

    setLoading(true);
    setError("");
    setShipping(null);
    setAddress(null);
    setOrigin(null);

    try {
      const { data } = await api.post("/shipping/calculate", {
        cepDestino: cleanCep,
        productId: product._id,
      });

      if (!data.available) {
        setAddress(data.destination);
        setError(data.message);
        return;
      }

      setOrigin(data.origin);
      setAddress(data.destination);
      setShipping(data.services);
    } catch {
      setError("Erro ao calcular frete");
    } finally {
      setLoading(false);
    }
  }

  /* =====================
   * 🔢 QUANTIDADE
   * ===================== */
  function increaseQty() {
    setQuantity((prev) => prev + 1);
  }

  function decreaseQty() {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  }

  function handleQtyChange(e) {
    const value = Number(e.target.value);
    setQuantity(value > 0 ? value : 1);
  }

  /* =====================
   * 🛒 CARRINHO
   * ===================== */
  async function handleAddToCart() {
    const token = cookiesCheck();

    if (!token) {
      toast.warning("Faça login para adicionar ao carrinho");
      return;
    }

    try {
      await api.post(
        "/cart/items",
        {
          product: product._id,
          quantity,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Produto adicionado ao carrinho");
    } catch {
      toast.error("Erro ao adicionar ao carrinho");
    }
  }

  /* =====================
   * ❤️ TOGGLE FAVORITO
   * ===================== */
  async function handleToggleFavorite() {
    const token = cookiesCheck();

    if (!token) {
      toast.warning("Faça login para usar favoritos");
      return;
    }

    try {
      if (isFavorite) {
        await api.delete(`/favorites/${product._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Removido dos favoritos");
        setIsFavorite(false);
      } else {
        await api.post(
          `/favorites/${product._id}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        toast.success("Adicionado aos favoritos");
        setIsFavorite(true);
      }
    } catch {
      toast.error("Erro ao atualizar favorito");
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* ===== COLUNA ESQUERDA ===== */}
        <div className={styles.productInfo}>
          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.imageBox}>
            <img
              src={`${import.meta.env.VITE_API_URL}/product_${product.banner}`}
              alt={product.name}
            />
          </div>

          <div className={styles.description}>
            <h3>Descrição do produto</h3>
            <p>{product.description}</p>
          </div>
        </div>

        {/* ===== COLUNA DIREITA ===== */}
        <aside className={styles.buyBox}>
          <span className={styles.condition}>Novo | +100 vendidos</span>

          <span className={styles.price}>
            R$ {Number(product.price || 0).toFixed(2)}
          </span>

          <span className={styles.installments}>
            em até 10x sem juros
          </span>

          {/* ===== QUANTIDADE ===== */}
          <div className={styles.quantityBox}>
            <span>Quantidade</span>
            <div className={styles.quantityControl}>
              <button onClick={decreaseQty}>
                <Minus color="#333" size={16} />
              </button>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={handleQtyChange}
              />

              <button onClick={increaseQty}>
                <Plus color="#333" size={16} />
              </button>
            </div>
          </div>

          {/* ===== SUBTOTAL ===== */}
          <div className={styles.subtotal}>
            <span>Subtotal</span>
            <strong>R$ {subtotal.toFixed(2)}</strong>
          </div>

          {/* ===== FRETE (COMPLETO COMO ANTES) ===== */}
          <div className={styles.shipping}>
            <label>
              <Truck size={16} />
              Calcular frete
            </label>

            <div className={styles.cepBox}>
              <input
                type="text"
                placeholder="Digite seu CEP"
                value={cep}
                onChange={(e) => setCep(formatCep(e.target.value))}
              />
              <button onClick={calculateShipping}>
                Calcular
              </button>
            </div>

            {loading && (
              <span className={styles.loading}>Calculando frete...</span>
            )}
            {error && <span className={styles.error}>{error}</span>}

            {address && (
              <span className={styles.address}>
                {origin && (
                  <>
                    Envio de {origin.city} - {origin.uf}
                    <br />
                  </>
                )}
                Entrega para {address.city} - {address.uf}
              </span>
            )}

            {shipping && (
              <div className={styles.shippingResult}>
                <div>
                  <strong>PAC</strong>
                  <span>R$ {shipping.pac.price.toFixed(2)}</span>
                  <small>{shipping.pac.deadline}</small>
                </div>

                <div>
                  <strong>Sedex</strong>
                  <span>R$ {shipping.sedex.price.toFixed(2)}</span>
                  <small>{shipping.sedex.deadline}</small>
                </div>
              </div>
            )}
          </div>

          {/* ===== BOTÕES ===== */}
          <button className={styles.addCart} onClick={handleAddToCart}>
            <ShoppingCart size={18} />
            Adicionar ao carrinho
          </button>

          <button className={styles.favorite} onClick={handleToggleFavorite}>
            <Heart
              size={18}
              fill={isFavorite ? "red" : "none"}
              color={isFavorite ? "red" : "currentColor"}
            />
            {isFavorite ? "Remover dos favoritos" : "Favoritar"}
          </button>
        </aside>
      </div>
    </div>
  );
}
