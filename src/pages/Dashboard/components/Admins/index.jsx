import { useEffect, useState } from "react";
import api from "../../../../services/api";
import { cookiesCheck } from "../../../../lib/cookiesCheck";
import { toast } from "react-toastify";

import EditUserModal from "../EditUserModal";
import UpdatePasswordModal from "../UpdatePasswordModal";
import styles from "./Admins.module.css";

export default function Admins({ searchTerm, limit = 10 }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [passwordAdmin, setPasswordAdmin] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAdmins, setTotalAdmins] = useState(0);

  async function loadAdmins(page = 1) {
    setLoading(true);

    try {
      const token = cookiesCheck();

      const { data } = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          role: "ADMIN",
          search: searchTerm,
          page,
          limit,
        },
      });

      const users = data.users || [];

      setAdmins(users);
      setTotalAdmins(data.total ?? users.length);
      setTotalPages(data.pages ?? 1);
      setCurrentPage(data.page ?? page);
    } catch (error) {
      console.error("Erro ao carregar administradores:", error);
      toast.error("Falha ao carregar administradores");

      setAdmins([]);
      setTotalAdmins(0);
      setTotalPages(1);
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmins(1); // reset de página ao mudar busca
  }, [searchTerm]);

  async function handleDelete(adminId) {
    if (!confirm("Tem certeza que deseja deletar este administrador?")) return;

    try {
      const token = cookiesCheck();

      await api.delete(`/users/${adminId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Administrador deletado com sucesso!");
      loadAdmins(currentPage);
    } catch (error) {
      console.error(error);
      toast.error("Falha ao deletar administrador");
    }
  }

  if (loading) return <p>Carregando administradores...</p>;
  if (!admins.length) return <p>Nenhum administrador encontrado.</p>;

  return (
    <div className={styles.userList}>
      <h2>Administradores</h2>

      {admins.map((admin) => (
        <div key={admin._id} className={styles.userCard}>
          <div className={styles.userInfo}>
            <strong>{admin.name}</strong>
            <span>{admin.email}</span>
          </div>

          <div className={styles.userActions}>
            <button
              className={styles.editBtn}
              onClick={() => setSelectedAdmin(admin)}
            >
              Editar
            </button>

            <button
              className={styles.passwordBtn}
              onClick={() => setPasswordAdmin(admin)}
            >
              Atualizar Senha
            </button>

            <button
              className={styles.deleteBtn}
              onClick={() => handleDelete(admin._id)}
            >
              Deletar
            </button>
          </div>
        </div>
      ))}

      {selectedAdmin && (
        <EditUserModal
          user={selectedAdmin}
          onClose={() => setSelectedAdmin(null)}
          onUpdated={() => loadAdmins(currentPage)}
        />
      )}

      {passwordAdmin && (
        <UpdatePasswordModal
          user={passwordAdmin}
          onClose={() => setPasswordAdmin(null)}
          onUpdated={() => loadAdmins(currentPage)}
        />
      )}

      {totalAdmins > limit && totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={styles.totalItems}>
            Total: {totalAdmins}
          </span>

          <button
            disabled={currentPage === 1}
            onClick={() => loadAdmins(1)}
          >
            {"<<"}
          </button>

          <button
            disabled={currentPage === 1}
            onClick={() => loadAdmins(currentPage - 1)}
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
                    onClick={() => loadAdmins(page)}
                  >
                    {page}
                  </button>
                </span>
              );
            })}

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadAdmins(currentPage + 1)}
          >
            {">"}
          </button>

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadAdmins(totalPages)}
          >
            {">>"}
          </button>
        </div>
      )}
    </div>
  );
}
