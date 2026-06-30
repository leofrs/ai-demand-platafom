// frontend/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard"; // <-- Importe o Dashboard novo
import { Kanban } from "./pages/Kanban";
import { useAuthStore } from "./store/useAuthStore";
import { type JSX } from "react/jsx-runtime";

// Componente para proteger rotas
const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const token = useAuthStore((state) => state.token);
  return token ? children : <Navigate to="/" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/kanban/:id"
          element={
            <PrivateRoute>
              <Kanban />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
