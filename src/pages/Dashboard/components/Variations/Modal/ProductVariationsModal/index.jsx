import { useEffect, useState } from "react";
import api from "../../../../../../services/api";
import VariationModal from "../VariationModal";
import styles from "./ProductVariationsModal.module.css";

export default function ProductVariationsModal({ product, onClose }) {
  const [variations, setVariations] = useState([]);
  const [modalAction, setModalAction] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);

  useEffect(() => {
    loadVariations();
  }, []);

  async function loadVariations() {
    try {
      const { data } = await api.get(`/products/${product._id}/variations`);
      setVariations(data);
    } catch (err) {
      console.error("Erro ao carregar variações:", err);
    }
  }

  function handleEdit(variation) {
    setSelectedVariation(variation);
    setModalAction("edit");
  }

  function handleCreate() {
    setSelectedVariation(null);
    setModalAction("create");
  }

  function handleDelete(id) {
    if (!window.confirm("Deseja realmente deletar essa variação?")) return;
    api.delete(`/variations/${id}`).then(loadVariations).catch(console.error);
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>Variações de {product.name}</h2>
        <button onClick={handleCreate} className={styles.addBtn}>+ Criar Variação</button>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Cor</th>
              <th>Preço</th>
              <th>Estoque</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {variations.map(v => (
              <tr key={v._id}>
                <td>{v.name}</td>
                <td>{v.color}</td>
                <td>{v.price}</td>
                <td>{v.stock}</td>
                <td>
                  <button onClick={() => handleEdit(v)}>Editar</button>
                  <button onClick={() => handleDelete(v._id)}>Deletar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className={styles.closeBtn} onClick={onClose}>Fechar</button>

        {modalAction && (
          <VariationModal
            mode={modalAction}
            variation={selectedVariation}
            productId={product._id}
            onClose={() => { setModalAction(null); loadVariations(); }}
            onSaved={() => { setModalAction(null); loadVariations(); }}
          />
        )}
      </div>
    </div>
  );
}
