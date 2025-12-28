import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";
import styles from "./CheckEmail.module.css";

export default function CheckEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const hasVerified = useRef(false); // trava anti-dupla execução

  const [status, setStatus] = useState("loading");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (hasVerified.current) return;
    hasVerified.current = true;

    const token = params.get("token");

    if (!token) {
      setStatus("error");
      toast.error("Token inválido");
      return;
    }

    api
      .get(`/verify-email?token=${token}`)
      .then(() => {
        setStatus("success");
        toast.success("Email verificado com sucesso 🎉");

        setTimeout(() => {
          navigate("/login");
        }, 2000);
      })
      .catch(() => {
        setStatus("error");
        toast.error("Link inválido ou expirado");
      });
  }, []);

  async function handleResendEmail() {
    try {
      setResending(true);
      await api.post("/resend-verification");
      toast.success("Email reenviado 📧");
    } catch {
      toast.error("Erro ao reenviar email");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {status === "loading" && (
          <>
            <h2>Verificando seu email ⏳</h2>
            <p>Aguarde um momento...</p>
          </>
        )}

        {status === "success" && (
          <>
            <h2>Email confirmado 🎉</h2>
            <p>Sua conta foi ativada com sucesso.</p>
            <p>Redirecionando para o login...</p>
          </>
        )}

        {status === "error" && (
          <>
            <h2>Erro na verificação ❌</h2>
            <p>O link é inválido ou expirou.</p>
            <p>Você pode solicitar um novo email de confirmação.</p>

            <button
              onClick={handleResendEmail}
              className={styles.resendButton}
              disabled={resending}
            >
              {resending ? "Reenviando..." : "Reenviar email"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
