import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Register.module.css";
import LoadingComponent from "../../components/LoadingComponent";
import api from "../../services/api";
import { toast } from "react-toastify";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleRegister(event) {
    event.preventDefault();

    // 🔒 trava contra múltiplos submits
    if (loading) return;

    // Validações
    if (!name || !email || !password || !confirmPassword) {
      toast.warn("Preencha todos os campos!");
      return;
    }

    if (password.length < 6) {
      toast.warn("A senha deve ter no mínimo 6 caracteres");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api.post("/users", {
        name,
        email,
        password,
      });

      toast.success("Cadastro realizado! Verifique seu email 📧");
      navigate("/check-email");
    } catch (err) {
      console.error("Erro ao cadastrar:", err);

      if (err.response?.status === 409) {
        toast.error("Email já cadastrado");
      } else {
        toast.error("Erro ao criar conta");
      }

      setError("Erro ao criar conta");
      setLoading(false); // só libera se der erro
    }
  }

  if (loading) {
    return <LoadingComponent />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Criar conta</h2>

        <form onSubmit={handleRegister} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="name">Nome</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite seu nome"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu email"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="confirmPassword">Confirmar senha</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirme sua senha"
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading ? "Criando conta..." : "Cadastrar"}
          </button>
        </form>

        <p className={styles.loginLink}>
          Já tem uma conta? <a href="/login">Entrar</a>
        </p>
      </div>
    </div>
  );
}
