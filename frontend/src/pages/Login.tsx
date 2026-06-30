// frontend/src/pages/Login.tsx
import { useState } from "react";
import { api } from "../lib/api";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { LockKeyhole, Mail, Sparkles } from "lucide-react";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post("/auth/login", { email, password });
      const token = response.data.access_token;

      // Decodifica o token para pegar o ID real do banco de dados (sub)
      const decoded: any = jwtDecode(token);

      login(token, { id: decoded.sub, email: decoded.email });
      navigate("/dashboard");
    } catch (error) {
      alert("Credenciais inválidas");
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-8 text-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center justify-center">
      <form
        onSubmit={handleLogin}
          className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]"
      >
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-950">
                AI Demand Platform
              </h1>
              <p className="text-sm text-slate-500">Acesse seu workspace</p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-slate-700">
            E-mail
          </label>
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
            <Mail className="size-4 text-slate-400" />
            <input
              type="email"
              placeholder="voce@empresa.com"
              className="h-12 w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label className="mb-2 block text-sm font-medium text-slate-700">
            Senha
          </label>
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
            <LockKeyhole className="size-4 text-slate-400" />
            <input
              type="password"
              placeholder="Sua senha"
              className="h-12 w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

        <button
          type="submit"
            className="flex h-12 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
        >
          Entrar
        </button>
      </form>
      </div>
    </div>
  );
}
