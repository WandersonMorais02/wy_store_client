import { useState, useEffect } from "react";
import api from "../../../../../../services/api";
import { cookiesCheck } from "../../../../../../lib/cookiesCheck";
import styles from "./ProductModal.module.css";

export default function ProductModal({
  mode = "create",
  product = null,
  categories = [],
  onClose,
  onSaved
}) {
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || "",
    stock: product?.stock || "",
    category: product?.category?._id || "",
    banner: null,
    currentBanner: product?.banner || null,

    // 🔥 SHIPPING
    shippingEnabled: product?.shipping?.enabled || false,
    weightKg: product?.shipping?.weightKg || "",
    height: product?.shipping?.dimensionsCm?.height || "",
    width: product?.shipping?.dimensionsCm?.width || "",
    length: product?.shipping?.dimensionsCm?.length || "",
  });

  const [bannerPreview, setBannerPreview] = useState("");

  /* ===== PREVIEW DO BANNER ===== */
  useEffect(() => {
    if (form.banner) {
      setBannerPreview(URL.createObjectURL(form.banner));
    } else if (form.currentBanner) {
      setBannerPreview(
        `${import.meta.env.VITE_API_URL}/product_${form.currentBanner}`
      );
    } else {
      setBannerPreview("/no-image.png");
    }
  }, [form.banner, form.currentBanner]);

  function handleChange(e) {
    const { name, value, type, files, checked } = e.target;

    if (type === "file") {
      setForm(prev => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setForm(prev => ({ ...prev, [name]: checked }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const token = cookiesCheck();

    const formData = new FormData();

    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("price", form.price);
    formData.append("stock", form.stock);
    formData.append("category", form.category);

    if (form.banner) {
      formData.append("file", form.banner);
    }

    /* ===== SHIPPING PAYLOAD ===== */
    if (form.shippingEnabled) {
      formData.append("shipping[enabled]", "true");
      formData.append("shipping[weightKg]", form.weightKg);
      formData.append("shipping[dimensionsCm][height]", form.height);
      formData.append("shipping[dimensionsCm][width]", form.width);
      formData.append("shipping[dimensionsCm][length]", form.length);

      // 🚫 Inicialmente só Pará
      formData.append("shipping[allowedStates][]", "PA");
    }

    try {
      if (mode === "create") {
        await api.post("/products", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        await api.put(`/products/${product._id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error("Erro ao salvar produto:", err);
      alert("Erro ao salvar produto. Veja o console.");
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>{mode === "create" ? "Criar Produto" : "Editar Produto"}</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            name="name"
            placeholder="Nome"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Descrição"
            value={form.description}
            onChange={handleChange}
          />

          <input
            name="price"
            type="number"
            placeholder="Preço"
            value={form.price}
            onChange={handleChange}
            required
          />

          <input
            name="stock"
            type="number"
            placeholder="Estoque"
            value={form.stock}
            onChange={handleChange}
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Selecione uma categoria</option>
            {categories.map(cat => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* ===== BANNER ===== */}
          <label className={styles.label}>Banner do Produto</label>
          <input type="file" name="banner" onChange={handleChange} />
          {bannerPreview && (
            <img
              src={bannerPreview}
              alt="Banner preview"
              className={styles.previewImg}
            />
          )}

          {/* ===== SHIPPING ===== */}
          <hr />

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              name="shippingEnabled"
              checked={form.shippingEnabled}
              onChange={handleChange}
            />
            Produto enviável por correios
          </label>

          {form.shippingEnabled && (
            <div className={styles.shippingBox}>
              <input
                type="number"
                name="weightKg"
                placeholder="Peso (kg)"
                value={form.weightKg}
                onChange={handleChange}
                step="0.01"
                required
              />

              <input
                type="number"
                name="height"
                placeholder="Altura (cm)"
                value={form.height}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="width"
                placeholder="Largura (cm)"
                value={form.width}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="length"
                placeholder="Comprimento (cm)"
                value={form.length}
                onChange={handleChange}
                required
              />

              <small className={styles.hint}>
                📦 Envio habilitado apenas para o estado do Pará (PA)
              </small>
            </div>
          )}

          {/* ===== ACTIONS ===== */}
          <div className={styles.actions}>
            <button type="submit" className={styles.saveBtn}>
              Salvar
            </button>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
