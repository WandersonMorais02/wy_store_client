import { useEffect, useState } from "react";
import api from "../../../../services/api";
import ProductVariationsModal from "./Modal/ProductVariationsModal";
import styles from "./Variations.module.css";

export default function Variations() {
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);

    useEffect(() => {
        loadProducts();
    }, []);

    async function loadProducts() {
        try {
            const { data } = await api.get("/products");

            setProducts(data.data || []); // ⚠️ pegar o array correto
        } catch (err) {
            console.error("Erro ao carregar produtos:", err);
        }
    }


    function openVariations(product) {
        setSelectedProduct(product);
    }

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>
                Selecione um produto para ver as variações
            </h2>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Preço</th>
                        <th>Categoria</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.isArray(products) && products.map(p => (
                        <tr key={p._id}>
                            <td>{p.name}</td>
                            <td>{p.price}</td>
                            <td>{p.category?.name || "-"}</td>
                            <td>
                                <button onClick={() => openVariations(p)}>Variações</button>
                            </td>
                        </tr>
                    ))}

                </tbody>
            </table>

            {selectedProduct && (
                <ProductVariationsModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </div>
    );
}
