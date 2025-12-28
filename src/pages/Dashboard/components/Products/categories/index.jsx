import { useEffect, useState } from "react";
import api from "../../../../../services/api";
import CategoryModal from "../Modal/CategoryModal";
import styles from "./Categories.module.css";

export default function Categories({
  searchTerm = "",
  currentPage = 1,
  limit = 10,
  onPageChange,
  onEdit,
}) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(currentPage);
  const [selectedCategory, setSelectedCategory] = useState(null);

  async function loadCategories(pageToLoad = page) {
    setLoading(true);
    try {
      const { data } = await api.get("/categories", {
        params: { search: searchTerm, page: pageToLoad, limit },
      });
      setCategories(data.data);
      setTotal(data.total);
      setPage(data.page);
    } catch (err) {
      console.error("Erro ao carregar categorias:", err);
      setCategories([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCategories(currentPage); }, [searchTerm, currentPage]);

  const totalPages = Math.ceil(total / limit);

  if (loading) return <p>Carregando categorias...</p>;
  if (!categories.length) return <p>Nenhuma categoria encontrada.</p>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.list}>
        {categories.map(category => (
          <div key={category._id} className={styles.card} onClick={() => { setSelectedCategory(category); onEdit?.(category); }}>
            <strong>{category.name}</strong>
            <span className={styles.description}>{category.description || "Sem descrição"}</span>
          </div>
        ))}
      </div>

      {/* PAGINAÇÃO */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button disabled={page === 1} onClick={() => onPageChange?.(1)}>{"<<"}</button>
          <button disabled={page === 1} onClick={() => onPageChange?.(page - 1)}>{"<"}</button>
          <span>Página {page} de {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => onPageChange?.(page + 1)}>{">"}</button>
          <button disabled={page === totalPages} onClick={() => onPageChange?.(totalPages)}>{">>"}</button>
        </div>
      )}

      {selectedCategory && (
        <CategoryModal
          category={selectedCategory}
          onClose={() => setSelectedCategory(null)}
          onSaved={() => { setSelectedCategory(null); loadCategories(); }}
        />
      )}
    </div>
  );
}
