import { useState } from "react";
import styles from "./UpdatePasswordModal.module.css";
import api from "../../../../services/api";
import { cookiesCheck } from "../../../../lib/cookiesCheck";
import { toast } from "react-toastify";

export default function UpdatePasswordModal({ user, onClose, onUpdated }) {
  const [oldPassword, setOldPassword] = useState(""); // nova senha antiga
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpdatePassword(e) {
    e.preventDefault();

    // Valida campos
    if (!newPassword || !confirmPassword || (!oldPassword && !user.isAdmin)) {
      toast.warn("Preencha todos os campos!");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem!");
      return;
    }

    setLoading(true);
    try {
      const token = cookiesCheck();

      // Envia oldPassword apenas se o usuário não for Admin
      const body = user.isAdmin
        ? { password: newPassword }
        : { password: newPassword, oldPassword };

      await api.patch(
        `/users/${user._id || user.id}/password`,
        body,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Senha atualizada com sucesso!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onUpdated();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Falha ao atualizar senha"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <h2>Atualizar Senha - {user.name}</h2>

        <form onSubmit={handleUpdatePassword} className={styles.form}>
          {!user.isAdmin && (
            <div className={styles.inputGroup}>
              <label htmlFor="oldPassword">Senha Atual</label>
              <input
                type="password"
                id="oldPassword"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Digite sua senha atual"
              />
            </div>
          )}

          <div className={styles.inputGroup}>
            <label htmlFor="newPassword">Nova Senha</label>
            <input
              type="password"
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Digite a nova senha"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="confirmPassword">Confirmar Senha</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirme a nova senha"
            />
          </div>

          <div className={styles.buttons}>
            <button type="submit" disabled={loading} className={styles.saveBtn}>
              {loading ? "Atualizando..." : "Atualizar Senha"}
            </button>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
