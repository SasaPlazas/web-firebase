import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  validatePassword,
} from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { useNavigate } from "react-router-dom";

export const FormRegister = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [meetsMinPasswordLength, setMeetsMinPasswordLength] = useState<
    boolean | undefined
  >(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkPassword = async () => {
      const status = await validatePassword(auth, password);
      setMeetsMinPasswordLength(status.meetsMinPasswordLength);
      console.log(meetsMinPasswordLength);

      if (!status.isValid) {
        // Password could not be validated. Use the status to show what
        // requirements are met and which are missing.
        // If a criterion is undefined, it is not required by policy. If the
        // criterion is defined but false, it is required but not fulfilled by
        // the given password. For example:
        // const needsLowerCase = status.containsLowercaseLetter !== true;
      }
    };
    checkPassword();
  }, [meetsMinPasswordLength, password]);

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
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
    if (meetsMinPasswordLength === false) {
      setError("Contraseña insuficiente (mínimo definido por la política)");
      return;
    }

    setLoading(true);
    createUserWithEmailAndPassword(auth, email, password)
      .then(() => {
        setLoading(false);
        navigate("/login");
      })
      .catch((error) => {
        setLoading(false);
        switch (error.code) {
          case "auth/email-already-in-use":
            setError("Ese correo ya está en uso. Inicia sesión o usa otro.");
            break;
          case "auth/invalid-email":
            setError("Correo inválido. Corrige el formato.");
            break;
          case "auth/weak-password":
            setError("Contraseña débil. Usa al menos 6 caracteres.");
            break;
          default:
            setError("Error al registrarse: " + error.message);
        }
        console.error(error.code, error.message);
      });
  };

  return (
    <>
      <h1>Bienvenido al register</h1>
      <form onSubmit={(e) => handleRegister(e)}>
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
        {meetsMinPasswordLength ? undefined : "Contraseña insuficiente"}
        {error && <p style={{ color: "salmon" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Registrando..." : "Enviar"}
        </button>
      </form>
    </>
  );
}
