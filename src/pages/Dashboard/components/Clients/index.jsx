import { useEffect, useState } from "react";
import api from "../../../../services/api";
import { cookiesCheck } from "../../../../lib/cookiesCheck";
import { toast } from "react-toastify";

import EditUserModal from "../EditUserModal";
import UpdatePasswordModal from "../UpdatePasswordModal";
import styles from "./Clients.module.css";

export default function Clients({ searchTerm, limit = 10 }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [passwordClient, setPasswordClient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalClients, setTotalClients] = useState(0);

  async function loadClients(page = 1) {
    setLoading(true);

    try {
      const token = cookiesCheck();

      const { data } = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          role: "CLIENT",
          search: searchTerm,
          page,
          limit,
        },
      });

      const users = data.users || [];

      setClients(users);
      setTotalClients(data.total ?? users.length);
      setTotalPages(data.pages ?? 1);
      setCurrentPage(data.page ?? page);
    } catch (error) {
      console.error("Erro ao carregar clientes:", error);
      toast.error("Falha ao carregar clientes");

      setClients([]);
      setTotalClients(0);
      setTotalPages(1);
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClients(1);
  }, [searchTerm]);

  async function handleDelete(clientId) {
    if (!confirm("Tem certeza que deseja deletar este cliente?")) return;

    try {
      const token = cookiesCheck();

      await api.delete(`/users/${clientId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Cliente deletado com sucesso!");
      loadClients(currentPage);
    } catch (error) {
      console.error(error);
      toast.error("Falha ao deletar cliente");
    }
  }

  if (loading) return <p>Carregando clientes...</p>;
  if (!clients.length) return <p>Nenhum cliente encontrado.</p>;

  return (
    <div className={styles.userList}>
      <h2>Clientes</h2>

      {clients.map((client) => (
        <div key={client._id} className={styles.userCard}>
          <div className={styles.userInfo}>
            <strong>{client.name}</strong>
            <span>{client.email}</span>
          </div>

          <div className={styles.userActions}>
            <button
              className={styles.editBtn}
              onClick={() => setSelectedClient(client)}
            >
              Editar
            </button>

            <button
              className={styles.passwordBtn}
              onClick={() => setPasswordClient(client)}
            >
              Atualizar Senha
            </button>

            <button
              className={styles.deleteBtn}
              onClick={() => handleDelete(client._id)}
            >
              Deletar
            </button>
          </div>
        </div>
      ))}

      {selectedClient && (
        <EditUserModal
          user={selectedClient}
          onClose={() => setSelectedClient(null)}
          onUpdated={() => loadClients(currentPage)}
        />
      )}

      {passwordClient && (
        <UpdatePasswordModal
          user={passwordClient}
          onClose={() => setPasswordClient(null)}
          onUpdated={() => loadClients(currentPage)}
        />
      )}

      {totalClients > limit && totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={styles.totalItems}>
            Total: {totalClients}
          </span>

          <button disabled={currentPage === 1} onClick={() => loadClients(1)}>
            {"<<"}
          </button>

          <button
            disabled={currentPage === 1}
            onClick={() => loadClients(currentPage - 1)}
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
                    onClick={() => loadClients(page)}
                  >
                    {page}
                  </button>
                </span>
              );
            })}

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadClients(currentPage + 1)}
          >
            {">"}
          </button>

          <button
            disabled={currentPage === totalPages}
            onClick={() => loadClients(totalPages)}
          >
            {">>"}
          </button>
        </div>
      )}
    </div>
  );
}
