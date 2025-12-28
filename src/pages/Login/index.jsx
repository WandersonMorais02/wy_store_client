import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";
import LoadingComponent from "../../components/LoadingComponent";
import api from "../../services/api";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();

    if (!email || !password) {
      toast.warn("Preencha todos os campos!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // LOGIN
      const response = await api.post("/users/auth", {
        email,
        password,
      });

      const token = response.data?.token;

      if (!token) {
        toast.error("Login inválido!");
        return;
      }

      // salva token
      Cookies.set("wy_store", token, { expires: 7 });

      // BUSCA USUÁRIO COM O TOKEN CORRETO
      const userResponse = await api.get("/users/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const userData = userResponse.data;

      setUser(userData);
      const [ name, lastname ] = userData.name.split(" ");
      toast.success(
        `Login feito com sucesso, bem-vindo ${name}`
      );

      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao tentar logar. Verifique suas credenciais.");
      setError("Email ou senha inválidos");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <LoadingComponent />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Login</h2>

        <form onSubmit={handleLogin} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu email"
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn}>
            Entrar
          </button>
        </form>

        <p className={styles.registerLink}>
          Não tem uma conta? <a href="/singin">Cadastre-se</a>
        </p>
      </div>
    </div>
  );
}
