import api from "../../../../../../services/api";
import { useState } from "react";
import styles from "./CategoryModal.module.css";

export default function CategoryModal({ category, onClose, onSaved }) {
  const isEditMode = !!category;

  const [form, setForm] = useState({
    name: category?.name || "",
    description: category?.description || "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSave() {
    try {
      if (isEditMode) {
        await api.put(`/categories/${category._id}`, form);
      } else {
        await api.post("/categories", form);
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error("Erro ao salvar categoria:", err);
      alert("Não foi possível salvar a categoria.");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Deseja realmente deletar esta categoria?")) return;
    try {
      await api.delete(`/categories/${category._id}`);
      onSaved();
      onClose();
    } catch (err) {
      console.error("Erro ao deletar categoria:", err);
      alert("Não foi possível deletar a categoria.");
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose}>✕</button>

        <h2>{isEditMode ? "Editar Categoria" : "Criar Categoria"}</h2>

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Nome"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Descrição"
        />

        <div className={styles.actions}>
          <button onClick={handleSave}>{isEditMode ? "Salvar" : "Criar"}</button>
          {isEditMode && (
            <button className={styles.delete} onClick={handleDelete}>Excluir</button>
          )}
        </div>
      </div>
    </div>
  );
}
