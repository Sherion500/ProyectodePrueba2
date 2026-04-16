"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Search, Pencil, Trash2, X, ImageIcon, Upload, List, LayoutGrid } from "lucide-react";
import type { Product, VpsImage } from "@/types";

/* ------------------------------------------------------------------ */
/*  Image Picker Modal                                                 */
/* ------------------------------------------------------------------ */
function ImagePickerModal({
  onSelect,
  onClose,
}: {
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const [images, setImages] = useState<VpsImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchImages = async () => {
    try {
      const res = await fetch("/api/gallery", { credentials: "include" });
      if (!res.ok) throw new Error("Error al cargar imagenes");
      const data = await res.json();
      setImages(data.images || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/gallery", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Error al subir imagen");
      await fetchImages();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al subir imagen");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">
            Seleccionar Imagen
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Upload */}
        <div className="p-4 border-b border-gray-700">
          <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 cursor-pointer text-sm text-gray-300 transition-colors w-fit">
            <Upload size={16} />
            {uploading ? "Subiendo..." : "Subir nueva imagen"}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>

        {/* Image grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="grid grid-cols-3 gap-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square bg-gray-800 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : images.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              No hay imagenes disponibles
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {images.map((img) => (
                <button
                  key={img.url}
                  onClick={() => onSelect(img.url)}
                  className="aspect-square rounded-lg overflow-hidden border-2 border-transparent hover:border-green-500 transition-colors"
                >
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Product Form Modal                                                 */
/* ------------------------------------------------------------------ */
function ProductFormModal({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: product?.title || "",
    category: product?.category || "",
    price: product?.price || "",
    priceCash: product?.priceCash || "",
    priceCredit: product?.priceCredit || "",
    description: product?.description || "",
    image: product?.image || "",
    ram: product?.ram || "",
    rom: product?.rom || "",
    processor: product?.processor || "",
    camera: product?.camera || "",
    battery: product?.battery || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showImagePicker, setShowImagePicker] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = product ? `/api/products/${product.id}` : "/api/products";
      const method = product ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al guardar producto");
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
  const labelClass = "block text-sm font-medium text-gray-300 mb-1";

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-2xl max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white">
              {product ? "Editar Producto" : "Nuevo Producto"}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4">
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Titulo</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Nombre del producto"
                />
              </div>

              <div>
                <label className={labelClass}>Categoria</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: Celulares"
                />
              </div>

              <div>
                <label className={labelClass}>Precio</label>
                <input
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className={labelClass}>Precio Contado</label>
                <input
                  name="priceCash"
                  value={form.priceCash}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className={labelClass}>Precio Credito</label>
                <input
                  name="priceCredit"
                  value={form.priceCredit}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Descripcion</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  placeholder="Descripcion del producto"
                />
              </div>

              {/* Image field with picker */}
              <div className="sm:col-span-2">
                <label className={labelClass}>Imagen</label>
                <div className="flex gap-2">
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    className={`${inputClass} flex-1`}
                    placeholder="URL de la imagen"
                  />
                  <button
                    type="button"
                    onClick={() => setShowImagePicker(true)}
                    className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <ImageIcon size={16} />
                    Seleccionar de Galeria
                  </button>
                </div>
                {form.image && (
                  <div className="mt-2">
                    <img
                      src={form.image}
                      alt="Vista previa"
                      className="w-20 h-20 object-cover rounded-lg border border-gray-700"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>RAM</label>
                <input
                  name="ram"
                  value={form.ram}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: 8GB"
                />
              </div>

              <div>
                <label className={labelClass}>ROM</label>
                <input
                  name="rom"
                  value={form.rom}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: 128GB"
                />
              </div>

              <div>
                <label className={labelClass}>Procesador</label>
                <input
                  name="processor"
                  value={form.processor}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: Snapdragon 888"
                />
              </div>

              <div>
                <label className={labelClass}>Camara</label>
                <input
                  name="camera"
                  value={form.camera}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: 108MP"
                />
              </div>

              <div>
                <label className={labelClass}>Bateria</label>
                <input
                  name="battery"
                  value={form.battery}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Ej: 5000mAh"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700">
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

      {/* Image picker overlay */}
      {showImagePicker && (
        <ImagePickerModal
          onSelect={(url) => {
            setForm({ ...form, image: url });
            setShowImagePicker(false);
          }}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Products Page                                                      */
/* ------------------------------------------------------------------ */
export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products", { credentials: "include" });
      if (!res.ok) throw new Error("Error al cargar productos");
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Estas seguro de eliminar este producto?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Error al eliminar producto");
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditingProduct(null);
    setLoading(true);
    fetchProducts();
  };

  // Get unique categories for filter
  const categories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );

  // Filtered products
  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !categoryFilter || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Productos</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nuevo Producto
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-600/20 border border-red-600/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
        >
          <option value="">Todas las categorias</option>
          {categories.map((cat) => (
            <option key={cat} value={cat!}>
              {cat}
            </option>
          ))}
        </select>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-gray-800 border border-gray-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode("table")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "table"
                ? "bg-green-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
            title="Vista de tabla"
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
            title="Vista de tarjetas"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* Table View */}
      {viewMode === "table" && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Imagen
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Titulo
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Precio
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 bg-gray-800 rounded-lg animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-32 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-20 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-16 bg-gray-800 rounded animate-pulse" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-20 bg-gray-800 rounded animate-pulse ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      No se encontraron productos
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.title || ""}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-700"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                            <ImageIcon size={16} className="text-gray-600" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-white">
                        {product.title || "Sin titulo"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {product.category || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">
                        {product.price ? `$${product.price}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(product)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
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
      )}

      {/* Card/Grid View */}
      {viewMode === "cards" && (
        <div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-gray-800" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 w-3/4 bg-gray-800 rounded" />
                    <div className="h-3 w-1/2 bg-gray-800 rounded" />
                    <div className="h-4 w-1/3 bg-gray-800 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-gray-900 rounded-xl border border-gray-800 px-4 py-8 text-center text-gray-500">
              No se encontraron productos
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-gray-700 transition-colors group"
                >
                  {/* Card image */}
                  <div className="aspect-square bg-gray-800 relative overflow-hidden">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title || ""}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon size={32} className="text-gray-600" />
                      </div>
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-3">
                    <h3 className="text-sm font-medium text-white truncate">
                      {product.title || "Sin titulo"}
                    </h3>

                    {product.category && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-green-600/20 border border-green-600/30 text-green-400 text-xs">
                        {product.category}
                      </span>
                    )}

                    <p className="mt-2 text-sm font-semibold text-gray-300">
                      {product.price ? `$${product.price}` : "-"}
                    </p>

                    {/* Card actions */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-800">
                      <button
                        onClick={() => openEdit(product)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                        title="Editar"
                      >
                        <Pencil size={12} />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-gray-400 hover:text-red-400 hover:bg-red-600/20 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 size={12} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Product form modal */}
      {showForm && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => {
            setShowForm(false);
            setEditingProduct(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
