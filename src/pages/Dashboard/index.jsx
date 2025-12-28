import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";

import Clients from "./components/Clients";
import Dealers from "./components/Dealers";
import Admins from "./components/Admins";

import Products from "./components/Products/products";
import Categories from "./components/Products/categories";
import Variations from "./components/Variations";

import CreateUserModal from "./components/CreateUserModal";
import ProductModal from "./components/Products/Modal/ProductModal";
import VariationModal from "./components/Variations/Modal/VariationModal";
import CategoryModal from "./components/Products/Modal/CategoryModal";

import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categories, setCategories] = useState([]);

  const limit = 10;
  const navigate = useNavigate();

  const section = searchParams.get("section") || "users";
  const tab = searchParams.get("tab") || "clients";
  const action = searchParams.get("action");

  // Carrega usuário
  useEffect(() => {
    async function loadUser() {
      try {
        const { data } = await api.get("/users/me");
        if (data.role !== "ADMIN") return navigate("/");
        setUser(data);
      } catch {
        navigate("/login");
      }
    }
    loadUser();
  }, [navigate]);

  // Carrega categorias para dropdown
  async function loadCategories() {
    try {
      const { data } = await api.get("/categories");
      setCategories(data.data || data);
    } catch (err) {
      console.error("Erro ao carregar categorias:", err);
    }
  }
  useEffect(() => { loadCategories(); }, []);

  function handleSearchChange(e) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  function editProduct(product) {
    setSelectedProduct(product);
    setSearchParams({ section: "products", tab: "products", action: "edit-product" });
  }

  function editVariation(variation) {
    setSelectedVariation(variation);
    setSearchParams({ section: "products", tab: "variations", action: "edit-variation" });
  }

  function editCategory(category) {
    setSelectedCategory(category);
    setSearchParams({ section: "products", tab: "categories", action: "edit-category" });
  }

  function renderContent() {
    const commonProps = { searchTerm, currentPage, limit, onEdit: editProduct };

    if (section === "users") {
      switch (tab) {
        case "clients": return <Clients {...commonProps} />;
        case "dealers": return <Dealers {...commonProps} />;
        case "admins": return <Admins {...commonProps} />;
        default: return <Clients {...commonProps} />;
      }
    }

    if (section === "products") {
      switch (tab) {
        case "categories":
          return <Categories
            searchTerm={searchTerm}
            currentPage={currentPage}
            limit={limit}
            onPageChange={setCurrentPage}
            onEdit={editCategory}
          />;
        case "variations": return <Variations onEdit={editVariation} />;
        case "products":
        default: return <Products {...commonProps} />;
      }
    }

    return <p>Em construção 🚧</p>;
  }

  if (!user) return <p>Carregando dashboard...</p>;

  return (
    <div className={styles.wrapper}>
      {/* SIDEBAR */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.show : ""}`}>
        <div className={styles.sidebarTitle}>Dashboard</div>
        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.sidebarButton} ${section === "users" ? styles.sidebarActive : ""}`}
            onClick={() => { setSearchParams({ section: "users", tab: "clients" }); setSidebarOpen(false); }}
          >Usuários</button>
          <button
            className={`${styles.sidebarButton} ${section === "products" ? styles.sidebarActive : ""}`}
            onClick={() => { setSearchParams({ section: "products", tab: "products" }); setSidebarOpen(false); }}
          >Produtos</button>
          <button className={styles.sidebarButton}>Pedidos</button>
        </nav>
      </aside>

      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* MAIN */}
      <main className={styles.main}>
        <button className={styles.hamburger} onClick={() => setSidebarOpen(true)}>
          <span /><span /><span />
        </button>

        {/* TOP TABS */}
        {section === "users" && (
          <div className={styles.topTabs}>
            {["clients", "dealers", "admins"].map(item => (
              <button
                key={item}
                className={`${styles.topTab} ${tab === item ? styles.topTabActive : ""}`}
                onClick={() => setSearchParams({ section: "users", tab: item })}
              >
                {item === "clients" ? "Clientes" : item === "dealers" ? "Revendedores" : "Administradores"}
              </button>
            ))}
          </div>
        )}

        {section === "products" && (
          <div className={styles.topTabs}>
            <button className={`${styles.topTab} ${tab === "products" ? styles.topTabActive : ""}`} onClick={() => setSearchParams({ section: "products", tab: "products" })}>Produtos</button>
            <button className={`${styles.topTab} ${tab === "categories" ? styles.topTabActive : ""}`} onClick={() => setSearchParams({ section: "products", tab: "categories" })}>Categorias</button>
            <button className={`${styles.topTab} ${tab === "variations" ? styles.topTabActive : ""}`} onClick={() => setSearchParams({ section: "products", tab: "variations" })}>Variações</button>
          </div>
        )}

        {/* SEARCH + ACTION */}
        {(section === "users" || section === "products") && (
          <div className={styles.actionsBar}>
            <input
              type="text"
              placeholder={section === "users"
                ? "Buscar usuários..."
                : tab === "categories"
                ? "Buscar categorias..."
                : tab === "variations"
                ? "Buscar variações..."
                : "Buscar produtos..."}
              value={searchTerm}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />

            <button
              className={styles.createButton}
              onClick={() => {
                const act = section === "users"
                  ? "create-user"
                  : tab === "categories"
                  ? "create-category"
                  : tab === "variations"
                  ? "create-variation"
                  : "create-product";
                setSearchParams({ section, tab, action: act });
              }}
            >
              + Criar
            </button>
          </div>
        )}

        <section className={styles.content}>{renderContent()}</section>

        <div className={styles.pagination}>
          <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>&lt;</button>
          <span>{currentPage}</span>
          <button onClick={() => setCurrentPage(p => p + 1)}>&gt;</button>
        </div>
      </main>

      {/* MODAIS */}
      {action === "create-user" && <CreateUserModal onClose={() => setSearchParams({ section: "users", tab })} />}
      {action === "create-product" && <ProductModal mode="create" categories={categories} onClose={() => setSearchParams({ section: "products", tab: "products" })} onSaved={() => loadCategories()} />}
      {action === "edit-product" && selectedProduct && <ProductModal mode="edit" product={selectedProduct} categories={categories} onClose={() => setSearchParams({ section: "products", tab: "products" })} onSaved={() => loadCategories()} />}
      {action === "create-variation" && <VariationModal mode="create" onClose={() => setSearchParams({ section: "products", tab: "variations" })} onSaved={() => {}} />}
      {action === "edit-variation" && selectedVariation && <VariationModal mode="edit" variation={selectedVariation} onClose={() => setSearchParams({ section: "products", tab: "variations" })} onSaved={() => {}} />}
      {action === "create-category" && <CategoryModal onClose={() => setSearchParams({ section: "products", tab: "categories" })} onSaved={loadCategories} />}
      {action === "edit-category" && selectedCategory && <CategoryModal category={selectedCategory} onClose={() => setSearchParams({ section: "products", tab: "categories" })} onSaved={loadCategories} />}
    </div>
  );
}
