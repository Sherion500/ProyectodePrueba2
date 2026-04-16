"use client";

import { useEffect, useState, FormEvent } from "react";
import { Save, TestTube, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";

interface OrgSettings {
  orgName: string;
  orgSlug: string;
  vpsServerUrl: string;
  vpsProjectId: string;
  vpsApiKey: string;
  vpsKeySecret: string;
}

export default function ConfiguracionPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<OrgSettings>({
    orgName: "",
    orgSlug: "",
    vpsServerUrl: "",
    vpsProjectId: "",
    vpsApiKey: "",
    vpsKeySecret: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        // Fetch org settings
        const settingsRes = await fetch("/api/org/settings", {
          credentials: "include",
        });
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setSettings({
            orgName: data.orgName || user?.orgName || "",
            orgSlug: data.orgSlug || user?.orgSlug || "",
            vpsServerUrl: data.vpsServerUrl || "",
            vpsProjectId: data.vpsProjectId || "",
            vpsApiKey: data.vpsApiKey || "",
            vpsKeySecret: data.vpsKeySecret || "",
          });
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al cargar configuracion"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/org/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vpsServerUrl: settings.vpsServerUrl,
          vpsProjectId: settings.vpsProjectId,
          vpsApiKey: settings.vpsApiKey,
          vpsKeySecret: settings.vpsKeySecret,
        }),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al guardar configuracion");
      }

      setSuccess("Configuracion guardada correctamente");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/gallery", { credentials: "include" });
      if (res.ok) {
        setTestResult("success");
      } else {
        setTestResult("error");
      }
    } catch {
      setTestResult("error");
    } finally {
      setTesting(false);
      setTimeout(() => setTestResult(null), 4000);
    }
  };

  const inputClass =
    "w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors text-sm";
  const readOnlyInputClass =
    "w-full px-3 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50 text-gray-400 text-sm cursor-not-allowed";
  const labelClass = "block text-sm font-medium text-gray-300 mb-1";

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-6">Configuracion</h1>
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="bg-gray-900 rounded-xl border border-gray-800 p-6 animate-pulse"
            >
              <div className="h-5 w-40 bg-gray-800 rounded mb-4" />
              <div className="space-y-3">
                <div className="h-10 bg-gray-800 rounded" />
                <div className="h-10 bg-gray-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Configuracion</h1>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg bg-green-600/20 border border-green-600/30 text-green-400 text-sm">
          {success}
        </div>
      )}

      <div className="space-y-6">
        {/* Organization info (read-only) */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Organizacion
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nombre</label>
              <input
                value={settings.orgName}
                readOnly
                className={readOnlyInputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Slug</label>
              <input
                value={settings.orgSlug}
                readOnly
                className={readOnlyInputClass}
              />
            </div>
          </div>
        </div>

        {/* VPS Configuration */}
        <form onSubmit={handleSave}>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">
                Configuracion VPS (Servidor de Multimedia)
              </h2>
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm transition-colors disabled:opacity-50"
              >
                {testing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    Probando...
                  </>
                ) : testResult === "success" ? (
                  <>
                    <CheckCircle size={16} className="text-green-400" />
                    Conexion exitosa
                  </>
                ) : testResult === "error" ? (
                  <>
                    <XCircle size={16} className="text-red-400" />
                    Error de conexion
                  </>
                ) : (
                  <>
                    <TestTube size={16} />
                    Probar Conexion
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>URL del Servidor</label>
                <input
                  name="vpsServerUrl"
                  value={settings.vpsServerUrl}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="https://tu-servidor.com"
                />
              </div>

              <div>
                <label className={labelClass}>Project ID</label>
                <input
                  name="vpsProjectId"
                  value={settings.vpsProjectId}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="ID del proyecto"
                />
              </div>

              <div>
                <label className={labelClass}>API Key</label>
                <input
                  name="vpsApiKey"
                  value={settings.vpsApiKey}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Tu API key"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Key Secret</label>
                <input
                  name="vpsKeySecret"
                  value={settings.vpsKeySecret}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Tu key secret"
                  type="password"
                />
              </div>
            </div>

            <div className="flex justify-end mt-6 pt-4 border-t border-gray-700">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
              >
                <Save size={16} />
                {saving ? "Guardando..." : "Guardar Configuracion"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
