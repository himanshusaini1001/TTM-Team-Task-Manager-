import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listProjects } from "../services/projects";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "../services/tasks";
import { getUser } from "../lib/authStore";

function isOverdue(t: Task) {
  return t.status !== "Completed" && new Date(t.deadline).getTime() < Date.now();
}

function Pill({ children, tone }: { children: string; tone: "slate" | "amber" | "rose" | "emerald" }) {
  const map: Record<string, string> = {
    slate: "bg-slate-800 text-slate-200",
    amber: "bg-amber-900/40 text-amber-200 border border-amber-900/70",
    rose: "bg-rose-900/40 text-rose-200 border border-rose-900/70",
    emerald: "bg-emerald-900/40 text-emerald-200 border border-emerald-900/70",
  };
  return <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${map[tone]}`}>{children}</span>;
}

export function TaskBoardPage() {
  const user = getUser();
  const qc = useQueryClient();

  const [projectId, setProjectId] = useState<string>("");
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [search, setSearch] = useState("");
  const [onlyOverdue, setOnlyOverdue] = useState(false);

  const projectsQ = useQuery({ queryKey: ["projects"], queryFn: listProjects });

  const tasksQ = useQuery({
    queryKey: ["tasks", { projectId, status, priority, search, onlyOverdue }],
    queryFn: () =>
      listTasks({
        projectId: projectId || undefined,
        status: status || undefined,
        priority: priority || undefined,
        search: search || undefined,
        overdue: onlyOverdue || undefined,
      }),
  });

  const grouped = useMemo(() => {
    const tasks = tasksQ.data?.tasks || [];
    const by: Record<TaskStatus, Task[]> = { Pending: [], "In Progress": [], Completed: [] };
    for (const t of tasks) by[t.status].push(t);
    return by;
  }, [tasksQ.data]);

  const updateM = useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: any }) => updateTask(taskId, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["tasks"] });
      await qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });

  const deleteM = useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["tasks"] });
      await qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("Medium");
  const [newStatus, setNewStatus] = useState<TaskStatus>("Pending");
  const [newDeadline, setNewDeadline] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [newAssigneeId, setNewAssigneeId] = useState("");
  const [newProjectId, setNewProjectId] = useState("");

  const createM = useMutation({
    mutationFn: () =>
      createTask({
        title: newTitle,
        description: newDesc,
        priority: newPriority,
        status: newStatus,
        deadline: new Date(newDeadline).toISOString(),
        assignedTo: newAssigneeId,
        project: newProjectId,
      }),
    onSuccess: async () => {
      setNewTitle("");
      setNewDesc("");
      await qc.invalidateQueries({ queryKey: ["tasks"] });
      await qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Task Board</h1>
          <p className="text-sm text-slate-400 mt-1">
            {user?.role === "admin"
              ? "Create, assign, and manage tasks across your projects."
              : "View and update tasks assigned to you."}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="text-sm text-slate-300">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
            >
              <option value="">All</option>
              {projectsQ.data?.projects?.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
            >
              <option value="">All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
            >
              <option value="">All</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300">Search</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
              placeholder="Task title…"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            id="overdue"
            type="checkbox"
            checked={onlyOverdue}
            onChange={(e) => setOnlyOverdue(e.target.checked)}
          />
          <label htmlFor="overdue" className="text-sm text-slate-300">
            Only overdue
          </label>
        </div>
      </div>

      {/* Create task (admin only) */}
      {user?.role === "admin" && (
        <div className="mt-6 rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5">
          <h2 className="font-semibold">Create task</h2>
          <p className="text-sm text-slate-400 mt-1">
            Choose a project first; assignee must be a member of that project (or you).
          </p>

          <form
            className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              createM.mutate();
            }}
          >
            <div>
              <label className="text-sm text-slate-300">Project</label>
              <select
                value={newProjectId}
                onChange={(e) => {
                  setNewProjectId(e.target.value);
                  setNewAssigneeId("");
                }}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
                required
              >
                <option value="" disabled>
                  Select project
                </option>
                {projectsQ.data?.projects?.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-300">Assignee</label>
              <select
                value={newAssigneeId}
                onChange={(e) => setNewAssigneeId(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
                required
                disabled={!newProjectId}
              >
                <option value="" disabled>
                  {newProjectId ? "Select member" : "Select project first"}
                </option>
                {projectsQ.data?.projects
                  ?.find((p) => p._id === newProjectId)
                  ?.members?.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-300">Title</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
                required
                minLength={2}
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Deadline</label>
              <input
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
                type="date"
                required
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-300">Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as any)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-slate-300">Description</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2"
                rows={3}
              />
            </div>

            {createM.isError && (
              <div className="md:col-span-2 rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
                {(createM.error as any)?.response?.data?.message || "Failed to create task"}
              </div>
            )}

            <div className="md:col-span-2">
              <button
                disabled={createM.isPending}
                className="rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 disabled:opacity-60 px-4 py-2 font-medium text-slate-950"
              >
                {createM.isPending ? "Creating..." : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Board */}
      <div className="mt-6">
        {tasksQ.isLoading && <div className="text-slate-300">Loading tasks…</div>}
        {tasksQ.isError && (
          <div className="rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
            {(tasksQ.error as any)?.response?.data?.message || "Failed to load tasks"}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(["Pending", "In Progress", "Completed"] as TaskStatus[]).map((col) => (
            <div key={col} className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{col}</h3>
                <span className="text-xs text-slate-400">{grouped[col].length}</span>
              </div>
              <div className="mt-3 space-y-3">
                {grouped[col].map((t) => (
                  <div
                    key={t._id}
                    className={`rounded-xl border p-4 ${
                      isOverdue(t)
                        ? "border-rose-900/70 bg-rose-950/20"
                        : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{t.title}</div>
                        <div className="text-xs text-slate-400 mt-1">
                          {t.project?.name} • Due {new Date(t.deadline).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Pill
                          tone={t.priority === "High" ? "rose" : t.priority === "Medium" ? "amber" : "slate"}
                        >
                          {t.priority}
                        </Pill>
                        {isOverdue(t) && <Pill tone="rose">Overdue</Pill>}
                        {t.status === "Completed" && <Pill tone="emerald">Done</Pill>}
                      </div>
                    </div>

                    {t.description && <div className="mt-2 text-sm text-slate-300">{t.description}</div>}

                    <div className="mt-3 flex flex-wrap items-center gap-2 justify-between">
                      <div className="text-xs text-slate-400">Assignee: {t.assignedTo?.name}</div>
                      <div className="flex items-center gap-2">
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateM.mutate({ taskId: t._id, payload: { status: e.target.value } })
                          }
                          className="rounded-lg bg-slate-950/80 border border-slate-700 px-2 py-1 text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                        {user?.role === "admin" && (
                          <button
                            onClick={() => deleteM.mutate(t._id)}
                            className="rounded-lg bg-violet-600/90 hover:bg-violet-500 px-2 py-1 text-sm"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

