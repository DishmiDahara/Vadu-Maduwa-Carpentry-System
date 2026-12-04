import React, { useState } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Copy,
  Star,
  FolderKanban,
  Loader2,
  X
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import { safeJsonParse } from '../../utils/workshopHelpers';
import { AccessibleModal, ConfirmDialog, ImageUploadField, EmptyState } from './AdminUI';

export default function AdminCatalogTab({
  products = [],
  categories = [],
  onRefresh,
  openAddProductSignal,
  onClearAddSignal,
  showToast
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Product modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    productName: '',
    categoryId: '',
    description: '',
    imageUrl: '',
    additionalImages: [],
    available: true,
    featured: false,
    displayOrder: 0
  });
  const [deleteProductTarget, setDeleteProductTarget] = useState(null);

  // Category manager modal
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', imageUrl: '' });
  const [savingCat, setSavingCat] = useState(false);
  const [deleteCatTarget, setDeleteCatTarget] = useState(null);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      productName: '',
      categoryId: categories[0]?.id ? String(categories[0].id) : '',
      description: '',
      imageUrl: '',
      additionalImages: [],
      available: true,
      featured: false,
      displayOrder: 0
    });
    setIsProductModalOpen(true);
  };

  React.useEffect(() => {
    if (openAddProductSignal) {
      openAddProduct();
      onClearAddSignal();
    }
  }, [openAddProductSignal]);

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    const catId = prod.category?.id ?? prod.categoryId ?? categories[0]?.id ?? '';
    setProductForm({
      productName: prod.productName || '',
      categoryId: String(catId),
      description: prod.description || '',
      imageUrl: prod.imageUrl || '',
      additionalImages: safeJsonParse(prod.additionalImagesJson, []),
      available: prod.available !== false,
      featured: Boolean(prod.featured),
      displayOrder: prod.displayOrder ?? 0
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.productName.trim()) return;
    setSavingProduct(true);
    try {
      const payload = {
        productName: productForm.productName.trim(),
        categoryId: productForm.categoryId ? Number(productForm.categoryId) : (categories[0]?.id || 1),
        description: productForm.description.trim(),
        imageUrl: productForm.imageUrl || '/images/doors/IMG_6930.PNG',
        additionalImagesJson: JSON.stringify(productForm.additionalImages.filter(Boolean)),
        available: Boolean(productForm.available),
        featured: Boolean(productForm.featured),
        displayOrder: Number(productForm.displayOrder) || 0
      };
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        showToast('Product updated');
      } else {
        await api.createProduct(payload);
        showToast('Product added to catalog');
      }
      setIsProductModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDuplicate = async (prod) => {
    try {
      await api.duplicateProduct(prod.id);
      showToast(`Duplicated "${prod.productName}"`);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteProductTarget) return;
    try {
      await api.deleteProduct(deleteProductTarget.id);
      showToast('Product removed');
      setDeleteProductTarget(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    setSavingCat(true);
    try {
      const payload = {
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        imageUrl: catForm.imageUrl.trim()
      };
      if (editingCat) {
        await api.updateCategory(editingCat.id, payload);
        showToast('Category updated');
      } else {
        await api.createCategory(payload);
        showToast('Category created');
      }
      setEditingCat(null);
      setCatForm({ name: '', description: '', imageUrl: '' });
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    try {
      await api.deleteCategory(deleteCatTarget.id);
      showToast('Category deleted');
      setDeleteCatTarget(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredProducts = products.filter((p) => {
    const prodCatId = p.category?.id ?? p.categoryId;
    const matchesCat = categoryFilter === 'ALL' || String(prodCatId) === String(categoryFilter);
    const matchesSearch = !search.trim() || (p.productName || '').toLowerCase().includes(search.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Toolbar */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search catalog products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#FAF4EB]/60 rounded-xl border border-[#E8DEC8] text-xs font-medium outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl px-3 py-2 text-xs font-bold text-[#2B190E] outline-none"
          >
            <option value="ALL">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingCat(null);
              setCatForm({ name: '', description: '', imageUrl: '' });
              setIsCatModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] flex items-center gap-1.5 cursor-pointer"
          >
            <FolderKanban className="w-4 h-4 text-[#8B5E3C]" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={openAddProduct}
            className="bg-[#2B190E] hover:bg-[#3D2415] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Add Product (නව භාණ්ඩයක්)</span>
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          title="No catalog products found"
          description="Add carpentry items to display them on the public Catalog page."
          actionLabel="Add First Product"
          onAction={openAddProduct}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((p) => (
            <div key={p.id} className="bg-white border border-[#E8DEC8] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="relative h-44 bg-[#FAF4EB] overflow-hidden group">
                  <img
                    src={resolveMediaUrl(p.imageUrl)}
                    alt={p.productName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.currentTarget.src = '/images/doors/IMG_6930.PNG'; }}
                  />
                  <span className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow ${
                    p.available !== false ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-white'
                  }`}>
                    {p.available !== false ? 'Shown in catalog' : 'Hidden'}
                  </span>
                  {p.featured && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#180E07] shadow inline-flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" /> Featured
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-[#8B5E3C] bg-[#FAF4EB] px-2 py-0.5 rounded-md border border-[#E8DEC8]">
                      {p.category?.name || 'Uncategorized'}
                    </span>
                    <span className="text-[10px] font-mono text-[#7A6252]">Order #{p.displayOrder ?? 0}</span>
                  </div>
                  <h4 className="font-bold text-sm text-[#2B190E] line-clamp-1">{p.productName}</h4>
                  <p className="text-[11px] text-[#7A6252] line-clamp-2 leading-relaxed">{p.description}</p>
                </div>
              </div>

              <div className="p-3 pt-2 border-t border-[#E8DEC8]/70 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditProduct(p)}
                  className="flex-1 py-2 px-3 bg-[#FAF4EB] hover:bg-amber-100 text-[#8B5E3C] font-bold text-xs rounded-xl border border-[#E8DEC8] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(p)}
                  className="p-2 bg-white hover:bg-[#FAF4EB] text-[#5C4535] rounded-xl border border-[#E8DEC8] cursor-pointer"
                  title="Duplicate Product"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteProductTarget(p)}
                  className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl border border-red-200 cursor-pointer"
                  title="Delete Product"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Product Modal (NO pricing fields) */}
      <AccessibleModal
        open={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={editingProduct ? 'Edit Catalog Product' : 'Add New Catalog Product'}
        subtitle="Changes are reflected on the public Catalog page."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Product Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Carved Solid Teak Main Door"
              value={productForm.productName}
              onChange={(e) => setProductForm({ ...productForm, productName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Category *</label>
              <select
                required
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Display Order</label>
              <input
                type="number"
                value={productForm.displayOrder}
                onChange={(e) => setProductForm({ ...productForm, displayOrder: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Primary Product Image"
            value={productForm.imageUrl}
            onChange={(url) => setProductForm({ ...productForm, imageUrl: url })}
          />

          {/* Additional Product Images */}
          <div className="space-y-2">
            <label className="block font-bold text-[#2B190E] uppercase">Additional Photos ({productForm.additionalImages.length})</label>
            <div className="flex flex-wrap gap-2">
              {productForm.additionalImages.map((url, idx) => (
                <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#E8DEC8]">
                  <img src={resolveMediaUrl(url)} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        additionalImages: prev.additionalImages.filter((_, i) => i !== idx)
                      }))
                    }
                    className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="w-14 h-14 rounded-xl border-2 border-dashed border-[#E8DEC8] hover:border-[#8B5E3C] bg-[#FAF4EB] flex items-center justify-center text-[#8B5E3C] cursor-pointer">
                <Plus className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const res = await api.uploadAdminFile(file);
                      if (res?.url) {
                        setProductForm((prev) => ({
                          ...prev,
                          additionalImages: [...prev.additionalImages, res.url]
                        }));
                      }
                    } catch (err) {
                      showToast(err.message, 'error');
                    } finally {
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Description &amp; Wood Details</label>
            <textarea
              rows={2}
              placeholder="Crafted with seasoned solid Ceylon Teak..."
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-medium outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 font-bold text-[#2B190E] cursor-pointer">
              <input
                type="checkbox"
                checked={productForm.available}
                onChange={(e) => setProductForm({ ...productForm, available: e.target.checked })}
                className="w-4 h-4 accent-[#8B5E3C]"
              />
              <span>Shown in catalog</span>
            </label>
            <label className="inline-flex items-center gap-2 font-bold text-[#2B190E] cursor-pointer">
              <input
                type="checkbox"
                checked={productForm.featured}
                onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                className="w-4 h-4 accent-[#8B5E3C]"
              />
              <span>Featured item</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E8DEC8]">
            <button
              type="button"
              onClick={() => setIsProductModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-[#7A6252] border border-[#E8DEC8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProduct}
              className="bg-[#2B190E] hover:bg-[#3D2415] text-white px-5 py-2 rounded-xl font-bold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {savingProduct && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingProduct ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </AccessibleModal>

      {/* Categories Manager Modal */}
      <AccessibleModal
        open={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title="Manage Carpentry Categories"
        subtitle="Categories populate product dropdowns and the public catalog filter."
        maxWidth="max-w-lg"
      >
        <div className="space-y-4 text-xs">
          <form onSubmit={handleSaveCategory} className="bg-[#FAF4EB]/60 border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-[#2B190E]">{editingCat ? `Edit "${editingCat.name}"` : 'Add New Category'}</h4>
            <input
              type="text"
              required
              placeholder="Category name (e.g. Wooden Doors)"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-white outline-none focus:border-[#8B5E3C]"
            />
            <input
              type="text"
              placeholder="Short description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-white outline-none focus:border-[#8B5E3C]"
            />
            <div className="flex justify-end gap-2">
              {editingCat && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(null);
                    setCatForm({ name: '', description: '', imageUrl: '' });
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#E8DEC8] bg-white font-bold text-[#7A6252] cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={savingCat}
                className="px-4 py-1.5 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white font-bold cursor-pointer"
              >
                {editingCat ? 'Update Category' : 'Add Category'}
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between gap-2 bg-white border border-[#E8DEC8] rounded-xl p-3">
                <div>
                  <p className="font-bold text-[#2B190E]">{cat.name}</p>
                  {cat.description && <p className="text-[11px] text-[#7A6252]">{cat.description}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCat(cat);
                      setCatForm({ name: cat.name || '', description: cat.description || '', imageUrl: cat.imageUrl || '' });
                    }}
                    className="p-1.5 rounded-lg bg-[#FAF4EB] text-[#8B5E3C] border border-[#E8DEC8] cursor-pointer"
                    title="Edit Category"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteCatTarget(cat)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </AccessibleModal>

      <ConfirmDialog
        open={Boolean(deleteProductTarget)}
        onClose={() => setDeleteProductTarget(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product?"
        message={`Remove "${deleteProductTarget?.productName || ''}" from the showroom catalog?`}
        confirmLabel="Delete Product"
        danger
      />

      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        onConfirm={handleDeleteCategory}
        title="Delete Category?"
        message={`Delete category "${deleteCatTarget?.name || ''}"? Products in this category may also be removed.`}
        confirmLabel="Delete Category"
        danger
      />
    </div>
  );
}
