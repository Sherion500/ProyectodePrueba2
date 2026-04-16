"use client";

import { useEffect, useState } from "react";
import { Upload, Trash2, Copy, Check, ImageIcon } from "lucide-react";
import type { VpsImage } from "@/types";

export default function GaleriaPage() {
  const [images, setImages] = useState<VpsImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const fetchImages = async () => {
    try {
      const res = await fetch("/api/gallery", { credentials: "include" });
      if (!res.ok) throw new Error("Error al cargar imagenes");
      const data = await res.json();
      setImages(data.images || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError("");

    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append("file", files[i]);

        const res = await fetch("/api/gallery", {
          method: "POST",
          body: formData,
          credentials: "include",
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || `Error al subir ${files[i].name}`);
        }
      }
      await fetchImages();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir imagen");
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleDelete = async (name: string) => {
    if (!window.confirm(`Eliminar imagen "${name}"?`)) return;

    try {
      const res = await fetch(`/api/gallery/${encodeURIComponent(name)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Error al eliminar imagen");
      setImages(images.filter((img) => img.name !== name));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // Fallback for non-HTTPS
      const textarea = document.createElement("textarea");
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Galeria de Imagenes</h1>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Upload area */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1">
            <h3 className="text-white font-medium mb-1">Subir imagenes</h3>
            <p className="text-sm text-gray-400">
              Sube imagenes para usar en los productos. Formatos: JPG, PNG, WebP
            </p>
          </div>
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 cursor-pointer text-white text-sm font-medium transition-colors">
            <Upload size={16} />
            {uploading ? "Subiendo..." : "Subir Imagen"}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* Image grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="aspect-square bg-gray-900 rounded-xl animate-pulse border border-gray-800"
            />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-12 text-center">
          <ImageIcon size={48} className="mx-auto text-gray-700 mb-3" />
          <p className="text-gray-500">No hay imagenes en la galeria</p>
          <p className="text-gray-600 text-sm mt-1">
            Sube tu primera imagen usando el boton de arriba
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div
              key={img.name}
              className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden group"
            >
              <div className="aspect-square relative">
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleCopy(img.url)}
                    className="p-2 rounded-lg bg-gray-800/80 text-white hover:bg-gray-700 transition-colors"
                    title="Copiar URL"
                  >
                    {copiedUrl === img.url ? (
                      <Check size={16} className="text-green-400" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(img.name)}
                    className="p-2 rounded-lg bg-gray-800/80 text-white hover:bg-red-600 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs text-gray-400 truncate" title={img.name}>
                  {img.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
