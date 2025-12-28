import { useEffect, useState } from "react";
import api from "../../../../services/api";
import { cookiesCheck } from "../../../../lib/cookiesCheck";
import { toast } from "react-toastify";

import EditUserModal from "../EditUserModal";
import UpdatePasswordModal from "../UpdatePasswordModal";
import styles from "./Dealers.module.css";

export default function Dealers({ searchTerm, limit = 10 }) {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [passwordDealer, setPasswordDealer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDealers, setTotalDealers] = useState(0);

  async function loadDealers(page = 1) {
    setLoading(true);

    try {
      const token = cookiesCheck();

      const { data } = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          role: "DEALER",
          search: searchTerm,
          page,
          limit,
        },
      });

      const users = data.users || [];

      setDealers(users);
      setTotalDealers(data.total ?? users.length);
      setTotalPages(data.pages ?? 1);
      setCurrentPage(data.page ?? page);
    } catch (error) {
      console.error("Erro ao carregar revendedores:", error);
      toast.error("Falha ao carregar revendedores");

      setDealers([]);
      setTotalDealers(0);
      setTotalPages(1);
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDealers(1);
  }, [searchTerm]);

  async function handleDelete(dealerId) {
    if (!confirm("Tem certeza que deseja deletar este revendedor?")) return;

    try {
      const token = cookiesCheck();

      await api.delete(`/users/${dealerId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Revendedor deletado com sucesso!");
      loadDealers(currentPage);
    } catch (error) {
      console.error(error);
      toast.error("Falha ao deletar revendedor");
    }
  }

  if (loading) return <p>Carregando revendedores...</p>;
  if (!dealers.length) return <p>Nenhum revendedor encontrado.</p>;

  return (
    <div className={styles.userList}>
      <h2>Revendedores</h2>

      {dealers.map((dealer) => (
        <div key={dealer._id} className={styles.userCard}>
          <div className={styles.userInfo}>
            <strong>{dealer.name}</strong>
            <span>{dealer.email}</span>
          </div>

          <div className={styles.userActions}>
            <button
              className={styles.editBtn}
              onClick={() => setSelectedDealer(dealer)}
            >
              Editar
            </button>

            <button
              className={styles.passwordBtn}
              onClick={() => setPasswordDealer(dealer)}
            >
              Atualizar Senha
            </button>

            <button
              className={styles.deleteBtn}
              onClick={() => handleDelete(dealer._id)}
            >
              Deletar
            </button>
          </div>
        </div>
      ))}

      {selectedDealer && (
        <EditUserModal
          user={selectedDealer}
          onClose={() => setSelectedDealer(null)}
          onUpdated={() => loadDealers(currentPage)}
        />
      )}

      {passwordDealer && (
        <UpdatePasswordModal
          user={passwordDealer}
          onClose={() => setPasswordDealer(null)}
          onUpdated={() => loadDealers(currentPage)}
        />
      )}

      {totalDealers > limit && totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={styles.totalItems}>
            Total: {totalDealers}
          </span>

          <button disabled={currentPage === 1} onClick={() => loadDealers(1)}>
            {"<<"}
          </button>

          <button
            disabled={currentPage === 1}
            onClick={() => loadDealers(currentPage - 1)}
          >
            {"<"}
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (page) =>
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 2 && page <= currentPage + 2)
            )
            .map((page, index, arr) => {
              const prevPage = arr[index - 1];
              return (
                <span key={page}>
                  {prevPage && page - prevPage > 1 && "…"}
                  <button
                    className={
                      page === currentPage ? styles.activePage : ""
                    }
                    onClick={() => loadDealers(page)}
                  >
                    {page}
                  </button>
                </span>
              );
            })}

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadDealers(currentPage + 1)}
          >
            {">"}
          </button>

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadDealers(totalPages)}
          >
            {">>"}
          </button>
        </div>
      )}
    </div>
  );
}
