import { useState } from "react";
import api from "../../../../services/api";
import { cookiesCheck } from "../../../../lib/cookiesCheck";
import { toast } from "react-toastify";
import styles from "./EditUserModal.module.css";

export default function EditUserModal({ user, onClose, onUpdated }) {
  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [role, setRole] = useState(user.role || "CLIENT");
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const token = cookiesCheck();

      await api.put(
        `/users/${user._id || user.id}`,
        { name, email, role },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Usuário atualizado com sucesso!");
      onUpdated();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar usuário");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h3>Editar Usuário</h3>

        <form onSubmit={handleUpdate} className={styles.form}>
          <label>
            Nome
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </label>

          {/* Role só será aceita se backend permitir */}
          <label>
            Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="ADMIN">ADMIN</option>
              <option value="DEALER">DEALER</option>
              <option value="CLIENT">CLIENT</option>
            </select>
          </label>

          <div className={styles.actions}>
            <button type="submit" disabled={loading}>
              {loading ? "Atualizando..." : "Atualizar"}
            </button>

            <button
              type="button"
              className={styles.cancel}
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
