import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { useNavigate } from "react-router-dom";

export const FormLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const userID = useSelector((state: RootState) => state.auth.userID);

  useEffect(() => {
    if (userID) navigate("/home");
  }, [userID, navigate]);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Completa correo y contraseña");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Correo inválido. Ejemplo: usuario@dominio.com");
      return;
    }

    setLoading(true);
    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        setLoading(false);
        // La navegación también ocurre cuando llega el estado de autenticación
      })
      .catch((error) => {
        setLoading(false);
        switch (error.code) {
          case "auth/invalid-email":
            setError("Correo inválido. Corrige el formato.");
            break;
          case "auth/user-not-found":
            setError("Usuario no encontrado. Regístrate o verifica el correo.");
            break;
          case "auth/wrong-password":
            setError("Contraseña incorrecta.");
            break;
          case "auth/too-many-requests":
            setError("Demasiados intentos. Intenta más tarde.");
            break;
          default:
            setError("Error al iniciar sesión: " + error.message);
        }
        console.error(error.code, error.message);
      });
  };

  return (
    <>
      <h1>Bienvenido al login</h1>
      <form onSubmit={(e) => handleLogin(e)}>
        <input
          placeholder="Ingresa el correo"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          placeholder="Ingresa la contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p style={{ color: "salmon" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Ingresando..." : "Enviar"}
        </button>
      </form>
    </>
  );
}
