import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import Cookies from "js-cookie";
import api from "../../services/api";
import styles from "./Home.module.css";
import { cookiesCheck } from "../../lib/cookiesCheck";

export default function Home() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadUser() {
      const token = cookiesCheck();

      if (!token) return;

      try {
        const { data } = await api.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(data);
      } catch {
        setUser(null);
      }
    }

    async function loadProducts() {
      try {
        const { data } = await api.get("/products");
        setProducts(data.data || []);
      } catch {
        setProducts([]);
      }
    }

    loadUser();
    loadProducts();
  }, []);

  function goToProduct(id) {
    navigate(`/product/${id}`);
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Produtos em destaque</h1>

        {user?.role === "ADMIN" && (
          <button
            className={styles.dashboardBtn}
            onClick={() => navigate("/dashboard")}
          >
            Acessar Dashboard
          </button>
        )}
      </header>

      <div className={styles.grid}>
        {products.length === 0 && (
          <p className={styles.emptyMessage}>
            Nenhum produto encontrado.
          </p>
        )}

        {products.map((product) => (
          <button
            key={product._id}
            className={styles.card}
            onClick={() => goToProduct(product._id)}
          >
            <div className={styles.imageBox}>
              <img
                src={`${import.meta.env.VITE_API_URL}/product_${product.banner}`}
                alt={product.name}
              />
            </div>

            <div className={styles.info}>
              <h2 className={styles.name}>{product.name}</h2>

              <span className={styles.price}>
                R$ {Number(product.price).toFixed(2)}
              </span>

              <span className={styles.installments}>
                em até 10x sem juros
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
