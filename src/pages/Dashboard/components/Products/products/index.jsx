import { useEffect, useState } from "react";
import api from "../../../../../services/api";
import { cookiesCheck } from "../../../../../lib/cookiesCheck";
import ProductModal from "../Modal/ProductModal";
import styles from "./Products.module.css";

export default function Products({
  searchTerm = "",
  currentPage = 1,
  limit = 10,
  onPageChange,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // categorias
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(currentPage);
  const [modalData, setModalData] = useState(null); // { mode, product }

  // Carregar produtos
  async function loadProducts(pageToLoad = page) {
    setLoading(true);
    try {
      const token = cookiesCheck();
      const { data } = await api.get("/products", {
        headers: { Authorization: `Bearer ${token}` },
        params: { search: searchTerm, page: pageToLoad, limit },
      });

      setProducts(data.data || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
    } catch {
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  // Carregar categorias
  async function loadCategories() {
    try {
      const token = cookiesCheck();
      const { data } = await api.get("/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Garante que categories seja sempre um array
      setCategories(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error("Erro ao carregar categorias:", err);
      setCategories([]);
    }
  }

  // Deletar produto
  async function handleDelete(id) {
    if (!confirm("Deseja excluir este produto?")) return;

    const token = cookiesCheck();
    await api.delete(`/products/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    loadProducts();
  }

  useEffect(() => {
    loadProducts(currentPage);
    loadCategories();
  }, [searchTerm, currentPage]);

  if (loading) return <p>Carregando produtos...</p>;
  if (!products.length) return <p>Nenhum produto encontrado.</p>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.list}>
        {products.map((product) => (
          <div key={product._id} className={styles.card}>
            <img
              src={
                product.banner
                  ? `${import.meta.env.VITE_API_URL}/product_${product.banner}`
                  : "/no-image.png"
              }
              alt={product.name}
              className={styles.image}
            />

            <div className={styles.info}>
              <strong>{product.name}</strong>
              <span>SKU: {product.sku}</span>
              <span className={styles.status}>{product.status}</span>
            </div>

            <div className={styles.actions}>
              <button onClick={() => setModalData({ mode: "edit", product })}>
                Editar
              </button>
              <button
                className={styles.delete}
                onClick={() => handleDelete(product._id)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalData && (
        <ProductModal
          mode={modalData.mode}
          product={modalData.product}
          categories={categories} // Passando categorias corretamente
          onClose={() => setModalData(null)}
          onSaved={loadProducts}
        />
      )}
    </div>
  );
}
