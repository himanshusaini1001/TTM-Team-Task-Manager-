import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addProjectMember,
  createProject,
  listProjects,
  removeProjectMember,
} from "../services/projects";
import { getUser } from "../lib/authStore";
import { useState } from "react";
import { listUsers } from "../services/users";

export function ProjectsPage() {
  const user = getUser();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["projects"], queryFn: listProjects });
  const usersQ = useQuery({
    queryKey: ["users", "members"],
    queryFn: () => listUsers({ role: "member" }),
    enabled: user?.role === "admin",
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const createM = useMutation({
    mutationFn: () => createProject({ name, description }),
    onSuccess: async () => {
      setName("");
      setDescription("");
      await qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const addMemberM = useMutation({
    mutationFn: ({ projectId, userId }: { projectId: string; userId: string }) =>
      addProjectMember(projectId, userId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const removeMemberM = useMutation({
    mutationFn: ({ projectId, userId }: { projectId: string; userId: string }) =>
      removeProjectMember(projectId, userId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const [memberSelection, setMemberSelection] = useState<Record<string, string>>({});

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="text-sm text-slate-400 mt-1">
            {user?.role === "admin"
              ? "Create projects and manage members."
              : "View projects assigned to you."}
          </p>
        </div>
      </div>

      {user?.role === "admin" && (
        <div className="mt-6 rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5">
          <h2 className="font-semibold">Create project</h2>
          <form
            className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              createM.mutate();
            }}
          >
            <div>
              <label className="text-sm text-slate-300">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-500"
                required
                minLength={2}
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {createM.isError && (
              <div className="md:col-span-2 rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
                {(createM.error as any)?.response?.data?.message || "Failed to create project"}
              </div>
            )}

            <div className="md:col-span-2">
              <button
                disabled={createM.isPending}
                className="rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 disabled:opacity-60 px-4 py-2 font-medium text-slate-950"
              >
                {createM.isPending ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-6">
        {q.isLoading && <div className="text-slate-300">Loading projects…</div>}
        {q.isError && (
          <div className="rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
            {(q.error as any)?.response?.data?.message || "Failed to load projects"}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {q.data?.projects?.map((p) => (
            <div key={p._id} className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{p.name}</div>
                  <div className="text-sm text-slate-400 mt-1">{p.description || "—"}</div>
                </div>
                <div className="text-xs text-slate-400">{p.members?.length || 0} members</div>
              </div>

              <div className="mt-4">
                <div className="text-xs uppercase tracking-wide text-slate-400">Members</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.members?.length ? (
                    p.members.map((m) => (
                      <span
                        key={m._id}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-600 bg-slate-950/80 px-3 py-1 text-xs"
                      >
                        {m.name}
                        {user?.role === "admin" && (
                          <button
                            onClick={() => removeMemberM.mutate({ projectId: p._id, userId: m._id })}
                            className="text-slate-400 hover:text-rose-300"
                            title="Remove member"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No members</span>
                  )}
                </div>
              </div>

              {user?.role === "admin" && (
                <div className="mt-4 flex items-center gap-2">
                  <select
                    value={memberSelection[p._id] || ""}
                    onChange={(e) =>
                      setMemberSelection((prev) => ({ ...prev, [p._id]: e.target.value }))
                    }
                    className="rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 text-sm"
                  >
                    <option value="">Select member to add</option>
                    {usersQ.data?.users
                      ?.filter((u) => !p.members?.some((m) => m._id === u._id))
                      .map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                  </select>
                  <button
                    onClick={() => {
                      const selectedUserId = memberSelection[p._id];
                      if (!selectedUserId) return;
                      addMemberM.mutate({ projectId: p._id, userId: selectedUserId });
                    }}
                    className="rounded-lg bg-violet-600/90 hover:bg-violet-500 px-3 py-2 text-sm"
                  >
                    Add member
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

