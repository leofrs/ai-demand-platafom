// frontend/src/pages/Kanban.tsx
import { useEffect, useState } from "react";
import type { DragEvent, ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Timer } from "lucide-react";
import { PRIORITY_LABELS, type Priority } from "../lib/priority";

export function Kanban() {
  const { id } = useParams();
  const [demand, setDemand] = useState<any>(null);
  const [draggedTask, setDraggedTask] = useState<{
    taskId: string;
    storyId: string;
    status: string;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/demands/${id}`).then((res) => setDemand(res.data));
  }, [id]);

  const moveTask = async (taskId: string, newStatus: string) => {
    // Atualização Otimista na tela
    setDemand((prev: any) => {
      const newData = { ...prev };
      newData.epics.forEach((epic: any) => {
        epic.userStories.forEach((story: any) => {
          const task = story.tasks.find((t: any) => t.id === taskId);
          if (task) task.status = newStatus;
        });
      });
      return newData;
    });

    // Chamada à API
    await api.patch(`/demands/tasks/${taskId}`, { status: newStatus });
  };

  const handleDragStart = (
    event: DragEvent<HTMLDivElement>,
    taskId: string,
    storyId: string,
    status: string,
  ) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
    setDraggedTask({ taskId, storyId, status });
  };

  const handleDragOver = (
    event: DragEvent<HTMLDivElement>,
    storyId: string,
    status: string,
  ) => {
    if (!draggedTask || draggedTask.storyId !== storyId) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropTarget(`${storyId}:${status}`);
  };

  const handleDrop = async (
    event: DragEvent<HTMLDivElement>,
    storyId: string,
    status: string,
  ) => {
    event.preventDefault();

    if (!draggedTask || draggedTask.storyId !== storyId) return;

    const taskId = event.dataTransfer.getData("text/plain") || draggedTask.taskId;
    setDraggedTask(null);
    setDropTarget(null);

    if (draggedTask.status !== status) {
      await moveTask(taskId, status);
    }
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDropTarget(null);
  };

  if (!demand) {
    return (
      <div className="min-h-screen bg-[#f6f8fb] p-8 text-slate-600">
        Carregando quadro...
      </div>
    );
  }

  const columns = ["TODO", "DOING", "DONE"];
  const columnConfig: Record<string, { title: string; icon: ReactNode }> = {
    TODO: { title: "A fazer", icon: <Circle className="size-4" /> },
    DOING: { title: "Em andamento", icon: <Timer className="size-4" /> },
    DONE: { title: "Concluído", icon: <CheckCircle2 className="size-4" /> },
  };
  const priorityStyles: Record<Priority, string> = {
    BAIXA: "border-emerald-200 bg-emerald-50 text-emerald-700",
    MEDIA: "border-amber-200 bg-amber-50 text-amber-700",
    ALTA: "border-rose-200 bg-rose-50 text-rose-700",
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <Link
            to="/dashboard"
            className="mb-5 inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950"
          >
            <ArrowLeft className="size-4" /> Voltar ao Dashboard
          </Link>
          <h1 className="max-w-4xl text-2xl font-semibold text-slate-950 sm:text-3xl">
            {demand.title}
          </h1>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium text-slate-700">
            <span className="text-slate-500">Prioridade</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyles[demand.priority as Priority]}`}
            >
              {PRIORITY_LABELS[demand.priority as Priority]}
            </span>
          </div>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base">
            {demand.description}
          </p>
        </header>

        <div className="space-y-8">
          {demand.epics.map((epic: any) => (
            <div
              key={epic.id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h2 className="mb-2 text-xl font-semibold text-slate-950">
                Épico: {epic.title}
              </h2>
              <p className="mb-6 text-sm leading-6 text-slate-600">
                {epic.description}
              </p>

              <div className="space-y-6">
                {epic.userStories.map((story: any) => (
                  <section key={story.id} className="border-t border-slate-100 pt-6">
                    <h3 className="mb-1 text-base font-semibold text-slate-950">
                      História: {story.title}
                    </h3>
                    <p className="mb-4 text-sm leading-6 text-slate-500">
                      "{story.description}"
                    </p>

                    <div className="grid gap-4 lg:grid-cols-3">
                      {columns.map((col) => (
                        <div
                          key={col}
                          onDragOver={(event) => handleDragOver(event, story.id, col)}
                          onDragLeave={() => setDropTarget(null)}
                          onDrop={(event) => handleDrop(event, story.id, col)}
                          className={`min-h-44 rounded-lg border p-3 transition ${
                            dropTarget === `${story.id}:${col}`
                              ? "border-blue-300 bg-blue-50 ring-4 ring-blue-100"
                              : "border-slate-200 bg-slate-50"
                          }`}
                        >
                          <h4 className="mb-3 flex h-8 items-center gap-2 text-sm font-semibold text-slate-700">
                            {columnConfig[col].icon}
                            {columnConfig[col].title}
                          </h4>
                          <div className="space-y-3">
                            {story.tasks
                              .filter((t: any) => t.status === col)
                              .map((task: any) => (
                                <div
                                  key={task.id}
                                  draggable
                                  onDragStart={(event) =>
                                    handleDragStart(event, task.id, story.id, col)
                                  }
                                  onDragEnd={handleDragEnd}
                                  className={`cursor-grab rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-sm transition active:cursor-grabbing ${
                                    draggedTask?.taskId === task.id
                                      ? "scale-[0.98] opacity-60 ring-4 ring-blue-100"
                                      : "hover:border-blue-200 hover:shadow-md"
                                  }`}
                                >
                                  <p className="mb-2 font-medium leading-5 text-slate-950">
                                    {task.title}
                                  </p>
                                  <p className="mb-3 line-clamp-3 text-xs leading-5 text-slate-500">
                                    {task.description}
                                  </p>
                                  <div className="mt-2 flex justify-between gap-2">
                                    {col !== "TODO" && (
                                      <button
                                        onClick={() =>
                                          moveTask(
                                            task.id,
                                            col === "DONE" ? "DOING" : "TODO",
                                          )
                                        }
                                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
                                      >
                                        <ArrowLeft className="size-3" />
                                        Mover
                                      </button>
                                    )}
                                    {col !== "DONE" && (
                                      <button
                                        onClick={() =>
                                          moveTask(
                                            task.id,
                                            col === "TODO" ? "DOING" : "DONE",
                                          )
                                        }
                                        className="ml-auto inline-flex h-8 items-center gap-1 rounded-md bg-blue-600 px-2 text-xs font-medium text-white transition hover:bg-blue-700"
                                      >
                                        Mover
                                        <ArrowRight className="size-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
