import { useState, useEffect } from "react";
import api from "../../../../../../services/api";
import { cookiesCheck } from "../../../../../../lib/cookiesCheck";
import styles from "./VariationModal.module.css";

export default function VariationModal({ mode = "create", variation = null, productId, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: variation?.name || "",
    color: variation?.color || "",
    price: variation?.price || "",
    stock: variation?.stock || "",
    image: null,
    currentImage: variation?.image || null,
  });

  const [imagePreview, setImagePreview] = useState("");

  // Atualiza preview da imagem
  useEffect(() => {
    if (form.image) setImagePreview(URL.createObjectURL(form.image));
    else if (form.currentImage) setImagePreview(`${import.meta.env.VITE_API_URL}/${form.currentImage}`);
    else setImagePreview("/no-image.png");
  }, [form.image, form.currentImage]);

  function handleChange(e) {
    const { name, value, type, files } = e.target;
    if (type === "file") setForm(prev => ({ ...prev, [name]: files[0] }));
    else setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const token = cookiesCheck();

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("color", form.color);
    formData.append("price", form.price);
    formData.append("stock", form.stock);
    if (form.image) formData.append("file", form.image);

    try {
      if (mode === "create") {
        await api.post(`/products/${productId}/variations`, formData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.put(`/variations/${variation._id}`, formData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error("Erro ao salvar variação:", err);
      alert("Erro ao salvar variação. Veja o console.");
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>{mode === "create" ? "Criar Variação" : "Editar Variação"}</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input name="name" placeholder="Nome" value={form.name} onChange={handleChange} required />
          <input name="color" placeholder="Cor" value={form.color} onChange={handleChange} />
          <input name="price" type="number" placeholder="Preço" value={form.price} onChange={handleChange} />
          <input name="stock" type="number" placeholder="Estoque" value={form.stock} onChange={handleChange} />

          <label>Imagem:</label>
          <input type="file" name="image" onChange={handleChange} />
          {imagePreview && <img src={imagePreview} alt="Preview" className={styles.previewImg} />}

          <div className={styles.actions}>
            <button type="submit" className={styles.saveBtn}>Salvar</button>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
