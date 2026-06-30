// frontend/src/pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { socket } from "../lib/socket";
import { useAuthStore } from "../store/useAuthStore";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Loader2,
  LogOut,
  Save,
  PlusCircle,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PRIORITIES, PRIORITY_LABELS, type Priority } from "../lib/priority";

interface Demand {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: "PENDING" | "PROCESSING" | "DONE" | "ERROR";
  message?: string;
}

export function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [demands, setDemands] = useState<Demand[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIA");
  const [priorityDrafts, setPriorityDrafts] = useState<Record<string, Priority>>({});
  const [savingPriorityId, setSavingPriorityId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const statusStyles: Record<Demand["status"], string> = {
    PENDING: "border-slate-200 bg-slate-50 text-slate-600",
    PROCESSING: "border-blue-200 bg-blue-50 text-blue-700",
    DONE: "border-blue-200 bg-blue-50 text-blue-700",
    ERROR: "border-slate-300 bg-slate-100 text-slate-700",
  };

  // 1. Busca inicial e Setup do WebSocket
  useEffect(() => {
    if (!user) return;

    // Busca as demandas cadastradas
    api.get("/demands").then((res) => setDemands(res.data));

    // Conecta o WebSocket e entra na "sala" do usuário
    socket.connect();

    const joinUserRoom = () => socket.emit("joinRoom", user.id);
    if (socket.connected) {
      joinUserRoom();
    } else {
      socket.once("connect", joinUserRoom);
    }

    // Ouve as atualizações do backend (Worker da IA)
    socket.on(
      "demandUpdated",
      (payload: {
        demandId: string;
        status: Demand["status"];
        message?: string;
      }) => {
        setDemands((prev) =>
          prev.map((demand) =>
            demand.id === payload.demandId
              ? { ...demand, status: payload.status, message: payload.message }
              : demand,
          ),
        );

        if (payload.status === "DONE") {
          navigate(`/kanban/${payload.demandId}`);
        }
      },
    );

    return () => {
      socket.off("connect", joinUserRoom);
      socket.off("demandUpdated");
      socket.disconnect();
    };
  }, [navigate, user]);

  // 2. Enviar nova Demanda
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setLoading(true);
    try {
      const res = await api.post("/demands", { title, description, priority });
      // Adiciona a nova demanda no topo da lista (Status PENDING inicial)
      setDemands((prev) => [res.data, ...prev]);
      setTitle("");
      setDescription("");
      setPriority("MEDIA");
    } catch (error) {
      console.error(error);
      alert("Erro ao criar demanda");
    } finally {
      setLoading(false);
    }
  };

  const handlePrioritySave = async (demandId: string) => {
    const demand = demands.find((item) => item.id === demandId);
    if (!demand) return;

    const nextPriority = priorityDrafts[demandId] ?? demand.priority;
    if (nextPriority === demand.priority) return;

    setSavingPriorityId(demandId);
    try {
      const res = await api.patch(`/demands/${demandId}/priority`, {
        priority: nextPriority,
      });

      setDemands((prev) =>
        prev.map((item) =>
          item.id === demandId ? { ...item, priority: res.data.priority ?? nextPriority } : item,
        ),
      );

      setPriorityDrafts((prev) => {
        const { [demandId]: _removed, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      console.error(error);
      alert("Erro ao atualizar prioridade");
    } finally {
      setSavingPriorityId(null);
    }
  };

  // Ícones de Status
  const StatusIcon = ({ status }: { status: Demand["status"] }) => {
    switch (status) {
      case "PENDING":
        return <Clock className="size-4 text-slate-500" />;
      case "PROCESSING":
        return <Loader2 className="size-4 animate-spin text-blue-600" />;
      case "DONE":
        return <CheckCircle className="size-4 text-blue-600" />;
      case "ERROR":
        return <XCircle className="size-4 text-slate-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Sparkles className="size-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-700">Workspace</p>
              <h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">
                Minhas demandas
              </h1>
            </div>
          </div>
          <button
            onClick={logout}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950"
          >
            <LogOut className="size-4" />
            Sair
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-950">
            <PlusCircle className="size-5 text-blue-600" />
            Nova Demanda
          </h2>
          <input
            type="text"
            placeholder="Título (Ex: Tela de Login)"
            className="mb-3 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Descreva o que o sistema deve fazer... A IA cuidará do resto."
            className="mb-4 min-h-32 w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <label className="text-sm font-medium text-slate-700">Prioridade</label>
            <select
              className="h-11 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 sm:w-48"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {PRIORITY_LABELS[item]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {loading ? "Enviando..." : "Processar com IA"}
          </button>
        </form>

        <div className="space-y-3">
          {demands.map((demand) => (
            <article
              key={demand.id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-950 sm:text-lg">
                    {demand.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {demand.description}
                  </p>
                  {demand.message && (
                    <p className="mt-3 text-sm font-medium text-blue-700">
                      {demand.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="min-w-0">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Prioridade
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select
                        className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                        value={priorityDrafts[demand.id] ?? demand.priority}
                        onChange={(e) =>
                          setPriorityDrafts((prev) => ({
                            ...prev,
                            [demand.id]: e.target.value as Priority,
                          }))
                        }
                      >
                        {PRIORITIES.map((item) => (
                          <option key={item} value={item}>
                            {PRIORITY_LABELS[item]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handlePrioritySave(demand.id)}
                        disabled={
                          savingPriorityId === demand.id ||
                          (priorityDrafts[demand.id] ?? demand.priority) === demand.priority
                        }
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingPriorityId === demand.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Save className="size-4" />
                        )}
                        Salvar prioridade
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:items-end">
                    <div
                      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium ${statusStyles[demand.status]}`}
                    >
                      <StatusIcon status={demand.status} />
                      <span>{demand.status}</span>
                    </div>

                    {demand.status === "DONE" ? (
                      <Link
                        to={`/kanban/${demand.id}`}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        Ver Kanban
                        <ArrowRight className="size-4" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          ))}
          {demands.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              Nenhuma demanda cadastrada ainda.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
