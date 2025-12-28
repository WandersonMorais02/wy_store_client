import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import styles from "./DashboardHeader.module.css";
import { toast } from "react-toastify";

export default function DashboardHeader() {
  const navigate = useNavigate();

  function handleLogout() {
    Cookies.remove("wy_store");
    toast.success('Logout feito com sucesso!');
    navigate("/login");
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <span>Wy Store</span>
          <small className={styles.admin}>Admin</small>
        </div>

        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
