"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Pencil, Trash2, X, Globe, List, LayoutGrid } from "lucide-react";
import type { QuickReply } from "@/types";

/* ------------------------------------------------------------------ */
/*  Reply Form Modal                                                   */
/* ------------------------------------------------------------------ */
function ReplyFormModal({
  reply,
  onClose,
  onSaved,
}: {
  reply: QuickReply | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(reply?.title || "");
  const [text, setText] = useState(reply?.text || "");
  const [isGlobal, setIsGlobal] = useState(reply?.isGlobal ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = reply ? `/api/replies/${reply.id}` : "/api/replies";
      const method = reply ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, isGlobal }),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al guardar respuesta");
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors text-sm";

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">
            {reply ? "Editar Respuesta" : "Nueva Respuesta"}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Titulo
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              placeholder="Titulo de la respuesta"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Texto
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className={inputClass}
              placeholder="Contenido de la respuesta rapida..."
              required
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsGlobal(!isGlobal)}
              className={`relative w-10 h-5 rounded-full transition-colors ${
                isGlobal ? "bg-green-600" : "bg-gray-700"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                  isGlobal ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
            <label className="text-sm text-gray-300">
              Respuesta global (visible para todos)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Replies Page                                                       */
/* ------------------------------------------------------------------ */
export default function RespuestasPage() {
  const [replies, setReplies] = useState<QuickReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingReply, setEditingReply] = useState<QuickReply | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  const fetchReplies = async () => {
    try {
      const res = await fetch("/api/replies", { credentials: "include" });
      if (!res.ok) throw new Error("Error al cargar respuestas");
      const data = await res.json();
      setReplies(data.replies || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReplies();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Estas seguro de eliminar esta respuesta?")) return;
    try {
      const res = await fetch(`/api/replies/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Error al eliminar respuesta");
      setReplies(replies.filter((r) => r.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  const openEdit = (reply: QuickReply) => {
    setEditingReply(reply);
    setShowForm(true);
  };

  const openCreate = () => {
    setEditingReply(null);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditingReply(null);
    setLoading(true);
    fetchReplies();
  };

  const truncate = (str: string, len: number) =>
    str.length > len ? str.slice(0, len) + "..." : str;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Respuestas Rapidas</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-800 rounded-lg border border-gray-700 p-0.5">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "table"
                  ? "bg-green-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
              title="Vista tabla"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "cards"
                  ? "bg-green-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
              title="Vista tarjetas"
            >
              <LayoutGrid size={16} />
            </button>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Nueva Respuesta
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {viewMode === "table" ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Titulo
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Texto
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3">
                        <div className="h-4 w-24 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-48 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-16 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-16 bg-gray-800 rounded animate-pulse ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : replies.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      No hay respuestas rapidas
                    </td>
                  </tr>
                ) : (
                  replies.map((reply) => (
                    <tr
                      key={reply.id}
                      className="hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-white font-medium">
                        {reply.title}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400 max-w-xs">
                        {truncate(reply.text, 80)}
                      </td>
                      <td className="px-4 py-3">
                        {reply.isGlobal ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400">
                            <Globe size={12} />
                            Global
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-400">
                            Personal
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(reply)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(reply.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-600/20 transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-3"
                >
                  <div className="h-5 w-32 bg-gray-800 rounded animate-pulse" />
                  <div className="h-4 w-full bg-gray-800 rounded animate-pulse" />
                  <div className="h-4 w-2/3 bg-gray-800 rounded animate-pulse" />
                  <div className="h-6 w-16 bg-gray-800 rounded-full animate-pulse" />
                </div>
              ))}
            </div>
          ) : replies.length === 0 ? (
            <div className="bg-gray-900 rounded-xl border border-gray-800 px-4 py-8 text-center text-gray-500">
              No hay respuestas rapidas
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {replies.map((reply) => (
                <div
                  key={reply.id}
                  className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex flex-col gap-3 hover:border-gray-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white leading-snug">
                      {reply.title}
                    </h3>
                    {reply.isGlobal ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 shrink-0">
                        <Globe size={12} />
                        Global
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-400 shrink-0">
                        Personal
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 flex-1">
                    {truncate(reply.text, 120)}
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-gray-800">
                    <button
                      onClick={() => openEdit(reply)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                      title="Editar"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(reply.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-600/20 transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <ReplyFormModal
          reply={editingReply}
          onClose={() => {
            setShowForm(false);
            setEditingReply(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
