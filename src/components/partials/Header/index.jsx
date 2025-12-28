import { useState, useEffect } from "react";
import {
  User,
  X,
  Heart,
  ShoppingCart,
  Package,
  ShoppingCartIcon,
  Phone,
  Home,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import api from "../../../services/api";
import styles from "./Header.module.css";
import { cookiesCheck } from "../../../lib/cookiesCheck";

export default function Header() {
  const [openProfile, setOpenProfile] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const token = cookiesCheck();
  const loggedIn = !!token;

  /* ================= HELPERS ================= */
  function isActive(path) {
    return (
      location.pathname === path ||
      location.pathname.startsWith(path + "/")
    );
  }

  function closeModal() {
    setOpenProfile(false);
  }

  function goToProtected(path) {
    setOpenProfile(false);

    if (!loggedIn) {
      navigate("/login");
      return;
    }

    navigate(path);
  }

  function handleAuthAction() {
    setOpenProfile(false);

    if (loggedIn) {
      Cookies.remove("wy_store");
      setUser(null);
      navigate("/login");
    } else {
      navigate("/login");
    }
  }

  /* ================= USER ================= */
  useEffect(() => {
    async function fetchUser() {
      if (!token) return;

      try {
        const { data } = await api.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(data);
      } catch (err) {
        console.error(err);
        setUser(null);
      }
    }

    fetchUser();
  }, [token]);

  /* ================= BLOQUEIA SCROLL ================= */
  useEffect(() => {
    if (openProfile) {
      document.body.classList.add("modalOpen");
    } else {
      document.body.classList.remove("modalOpen");
    }

    return () => {
      document.body.classList.remove("modalOpen");
    };
  }, [openProfile]);

  const firstName = user ? user.name.split(" ")[0] : "Perfil";

  return (
    <>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <div className={styles.logo} onClick={() => navigate("/")}>
            Wy Store
          </div>

          <button
            className={styles.profileBtn}
            onClick={() => setOpenProfile(true)}
          >
            <User size={18} />
            {firstName}
          </button>
        </div>

        {/* MENU DESKTOP */}
        <nav className={styles.desktopMenu}>
          <button
            onClick={() => navigate("/")}
            className={isActive("/") ? styles.active : ""}
          >
            Início
          </button>

          <button
            onClick={() => navigate("/produtos")}
            className={isActive("/produtos") ? styles.active : ""}
          >
            Produtos
          </button>

          <button
            onClick={() => navigate("/contato")}
            className={isActive("/contato") ? styles.active : ""}
          >
            Contato
          </button>
        </nav>
      </header>

      {/* MODAL PERFIL */}
      {openProfile && (
        <div className={styles.modal} onClick={closeModal}>
          <aside
            className={styles.mobileDrawer}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <span>Minha conta</span>
              <button onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <button onClick={() => goToProtected("/profile")}>
              <User size={18} /> Meu perfil
            </button>

            <button onClick={() => goToProtected("/favorites")}>
              <Heart size={18} /> Favoritos
            </button>

            <button onClick={() => goToProtected("/cart")}>
              <ShoppingCart size={18} /> Carrinho
            </button>

            <button onClick={() => goToProtected("/pedidos")}>
              <Package size={18} /> Meus pedidos
            </button>

            {/* BOTÃO ENTRAR / SAIR */}
            <button
              className={loggedIn ? styles.logout : styles.login}
              onClick={handleAuthAction}
            >
              {loggedIn ? "Sair" : "Entrar"}
            </button>
          </aside>
        </div>
      )}

      {/* MENU MOBILE */}
      <nav className={styles.mobileMenu}>
        <button
          onClick={() => navigate("/")}
          className={isActive("/") ? styles.active : ""}
        >
          <Home size={22} />
        </button>

        <button
          onClick={() => navigate("/produtos")}
          className={isActive("/produtos") ? styles.active : ""}
        >
          <ShoppingCartIcon size={22} />
        </button>

        <button
          onClick={() => navigate("/contato")}
          className={isActive("/contato") ? styles.active : ""}
        >
          <Phone size={22} />
        </button>
      </nav>
    </>
  );
}
