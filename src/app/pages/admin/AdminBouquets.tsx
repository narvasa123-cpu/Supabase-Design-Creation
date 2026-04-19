import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import type { Bouquet, Flower } from '../../data/mockData';
import { bouquets as mockBouquets, flowers as mockFlowers } from '../../data/mockData';
import { supabase } from '../../../lib/supabase';

interface BouquetFormState {
  bouquet_name: string;
  bouquet_price: string;
  flower_id: string;
  image: string;
}

const EMPTY_FORM: BouquetFormState = {
  bouquet_name: '',
  bouquet_price: '',
  flower_id: '',
  image: '',
};

const STORAGE_BUCKET = 'bouquet-images';

function toNumber(value: unknown) {
  const nextValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(nextValue) ? nextValue : 0;
}

function toOptionalString(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}

function toRequiredString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function normalizeBouquet(row: Record<string, unknown>): Bouquet {
  return {
    bouquet_id: toNumber(row.bouquet_id),
    bouquet_name: toRequiredString(row.bouquet_name),
    bouquet_price: toNumber(row.bouquet_price),
    created_at: toOptionalString(row.created_at),
    flower_id: toNumber(row.flower_id),
    image: toOptionalString(row.image),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeFlower(row: Record<string, unknown>): Flower {
  return {
    color: toRequiredString(row.color),
    created_at: toOptionalString(row.created_at),
    flower_id: toNumber(row.flower_id),
    flower_name: toRequiredString(row.flower_name),
    price: toNumber(row.price),
    updated_at: toOptionalString(row.updated_at),
  };
}

function sortBouquets(items: Bouquet[]) {
  return [...items].sort((left, right) => left.bouquet_id - right.bouquet_id);
}

function sanitizeFileName(fileName: string) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildStoragePath(file: File) {
  const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
  const baseName = sanitizeFileName(file.name.replace(/\.[^/.]+$/, '')) || 'bouquet-image';
  const uniquePart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `bouquets/${Date.now()}-${uniquePart}-${baseName}${extension.toLowerCase()}`;
}

export function AdminBouquets() {
  const [bouquets, setBouquets] = useState<Bouquet[]>([]);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBouquetId, setEditingBouquetId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BouquetFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingBouquetId, setDeletingBouquetId] = useState<number | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedImagePreviewUrl, setSelectedImagePreviewUrl] = useState<string | null>(null);
  const [isImageBucketReady, setIsImageBucketReady] = useState<boolean | null>(null);
  const [source, setSource] = useState<'supabase' | 'mock'>('mock');

  useEffect(() => {
    if (!selectedImageFile) {
      setSelectedImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImageFile);
    setSelectedImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImageFile]);

  useEffect(() => {
    let isActive = true;

    async function loadData() {
      if (!supabase) {
        if (!isActive) {
          return;
        }

        setBouquets(sortBouquets(mockBouquets));
        setFlowers([...mockFlowers].sort((left, right) => left.flower_id - right.flower_id));
        setPageError('Supabase is not configured. Admin bouquet changes are disabled.');
        setSource('mock');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setPageError(null);

      const [bouquetsResult, flowersResult, bucketsResult] = await Promise.all([
        supabase.from('bouquets').select('*').order('bouquet_id', { ascending: true }),
        supabase.from('flowers').select('*').order('flower_id', { ascending: true }),
        supabase.storage.listBuckets(),
      ]);

      if (!isActive) {
        return;
      }

      const firstError = bouquetsResult.error || flowersResult.error;

      if (firstError) {
        setBouquets(sortBouquets(mockBouquets));
        setFlowers([...mockFlowers].sort((left, right) => left.flower_id - right.flower_id));
        setPageError(`Supabase loading failed. Showing local sample data instead: ${firstError.message}`);
        setSource('mock');
        setIsLoading(false);
        return;
      }

      setBouquets((bouquetsResult.data ?? []).map((row) => normalizeBouquet(row as Record<string, unknown>)));
      setFlowers((flowersResult.data ?? []).map((row) => normalizeFlower(row as Record<string, unknown>)));
      setIsImageBucketReady(
        bucketsResult.error
          ? null
          : (bucketsResult.data ?? []).some((bucket) => bucket.id === STORAGE_BUCKET)
      );
      setSource('supabase');
      setIsLoading(false);
    }

    void loadData();

    return () => {
      isActive = false;
    };
  }, []);

  const editingBouquet =
    editingBouquetId === null
      ? null
      : bouquets.find((bouquet) => bouquet.bouquet_id === editingBouquetId) ?? null;

  const getFlowerName = (flowerId: number) => {
    return flowers.find((flower) => flower.flower_id === flowerId)?.flower_name || '';
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingBouquetId(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setSelectedImageFile(null);
  };

  const handleAdd = () => {
    setStatusMessage(null);
    setEditingBouquetId(null);
    setFormData({
      ...EMPTY_FORM,
      flower_id: flowers[0] ? String(flowers[0].flower_id) : '',
    });
    setFormError(null);
    setSelectedImageFile(null);
    setShowModal(true);
  };

  const handleEdit = (bouquet: Bouquet) => {
    setStatusMessage(null);
    setEditingBouquetId(bouquet.bouquet_id);
    setFormData({
      bouquet_name: bouquet.bouquet_name,
      bouquet_price: String(bouquet.bouquet_price),
      flower_id: String(bouquet.flower_id),
      image: bouquet.image ?? '',
    });
    setFormError(null);
    setSelectedImageFile(null);
    setShowModal(true);
  };

  const handleFieldChange = (field: keyof BouquetFormState, value: string) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedImageFile(file);
    setFormError(null);
  };

  const uploadSelectedImage = async () => {
    if (!supabase || !selectedImageFile) {
      return formData.image.trim() || null;
    }

    if (!selectedImageFile.type.startsWith('image/')) {
      throw new Error('Please choose an image file.');
    }

    const storagePath = buildStoragePath(selectedImageFile);
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(storagePath, selectedImageFile, {
      cacheControl: '3600',
      contentType: selectedImageFile.type || undefined,
      upsert: false,
    });

    if (error) {
      if (error.message === 'Bucket not found') {
        throw new Error(
          `Storage bucket "${STORAGE_BUCKET}" does not exist yet. Create it in Supabase Storage or rerun supabase_schema.sql.`
        );
      }

      throw new Error(error.message);
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
    setIsImageBucketReady(true);
    return data.publicUrl;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    if (!supabase || source !== 'supabase') {
      setFormError('Supabase editing is unavailable right now.');
      return;
    }

    const bouquetName = formData.bouquet_name.trim();
    const image = formData.image.trim();
    const flowerId = Number(formData.flower_id);
    const bouquetPrice = Number(formData.bouquet_price);

    if (!bouquetName) {
      setFormError('Bouquet name is required.');
      return;
    }

    if (!Number.isInteger(flowerId) || flowerId <= 0) {
      setFormError('Select a flower.');
      return;
    }

    if (!Number.isFinite(bouquetPrice) || bouquetPrice <= 0) {
      setFormError('Price must be greater than 0.');
      return;
    }

    setIsSaving(true);

    const uploadedFromLaptop = selectedImageFile !== null;
    let imageUrl: string | null;

    try {
      imageUrl = await uploadSelectedImage();
    } catch (error) {
      setIsSaving(false);
      setFormError(error instanceof Error ? error.message : 'Image upload failed.');
      return;
    }

    const payload = {
      bouquet_name: bouquetName,
      bouquet_price: bouquetPrice,
      flower_id: flowerId,
      image: imageUrl,
    };

    const result =
      editingBouquetId === null
        ? await supabase.from('bouquets').insert(payload).select().single()
        : await supabase
            .from('bouquets')
            .update(payload)
            .eq('bouquet_id', editingBouquetId)
            .select()
            .single();

    setIsSaving(false);

    if (result.error) {
      setFormError(result.error.message);
      return;
    }

    const savedBouquet = normalizeBouquet(result.data as Record<string, unknown>);

    setBouquets((current) => {
      if (editingBouquetId === null) {
        return sortBouquets([...current, savedBouquet]);
      }

      return sortBouquets(
        current.map((bouquet) =>
          bouquet.bouquet_id === savedBouquet.bouquet_id ? savedBouquet : bouquet
        )
      );
    });

    setStatusMessage(
      editingBouquetId === null
        ? uploadedFromLaptop
          ? `Added "${savedBouquet.bouquet_name}" and uploaded its image.`
          : `Added "${savedBouquet.bouquet_name}".`
        : uploadedFromLaptop
          ? `Updated "${savedBouquet.bouquet_name}" and uploaded a new image.`
          : `Updated "${savedBouquet.bouquet_name}".`
    );
    resetModal();
  };

  const handleDelete = async (bouquet: Bouquet) => {
    if (!supabase || source !== 'supabase') {
      setPageError('Supabase editing is unavailable right now.');
      return;
    }

    const confirmed = window.confirm(`Delete "${bouquet.bouquet_name}"?`);
    if (!confirmed) {
      return;
    }

    setPageError(null);
    setStatusMessage(null);
    setDeletingBouquetId(bouquet.bouquet_id);

    const { error } = await supabase.from('bouquets').delete().eq('bouquet_id', bouquet.bouquet_id);

    setDeletingBouquetId(null);

    if (error) {
      setPageError(error.message);
      return;
    }

    setBouquets((current) =>
      current.filter((currentBouquet) => currentBouquet.bouquet_id !== bouquet.bouquet_id)
    );
    setStatusMessage(`Deleted "${bouquet.bouquet_name}".`);
  };

  const previewImage = selectedImagePreviewUrl ?? formData.image.trim();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Bouquets</h1>
            <p className="mt-2 text-sm text-gray-600">
              {source === 'supabase'
                ? 'This page is writing directly to Supabase.'
                : 'This page is showing fallback sample data.'}
            </p>
          </div>
          <button
            onClick={handleAdd}
            disabled={isLoading || flowers.length === 0 || source !== 'supabase'}
            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            Add Bouquet
          </button>
        </div>

        {pageError && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {pageError}
          </div>
        )}

        {source === 'supabase' && isImageBucketReady === false && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Laptop image upload is not ready yet because the Storage bucket{' '}
            <code>{STORAGE_BUCKET}</code> does not exist. Create it in Supabase Storage or rerun the
            updated <code>supabase_schema.sql</code>.
          </div>
        )}

        {statusMessage && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {statusMessage}
          </div>
        )}

        {isLoading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading bouquets...</h2>
            <p className="text-gray-600">Fetching bouquet data from Supabase.</p>
          </div>
        ) : bouquets.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No bouquets yet</h2>
            <p className="text-gray-600">Add your first bouquet to populate this page.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bouquets.map((bouquet) => (
              <div key={bouquet.bouquet_id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 overflow-hidden bg-gray-100">
                  <ImageWithFallback
                    src={bouquet.image || ''}
                    alt={bouquet.bouquet_name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {bouquet.bouquet_name}
                  </h3>
                  <p className="text-gray-600 mb-2">Flower: {getFlowerName(bouquet.flower_id)}</p>
                  <p className="text-2xl font-bold text-pink-600 mb-4">
                    PHP {bouquet.bouquet_price.toFixed(2)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(bouquet)}
                      disabled={source !== 'supabase'}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(bouquet)}
                      disabled={deletingBouquetId === bouquet.bouquet_id || source !== 'supabase'}
                      className="flex-1 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deletingBouquetId === bouquet.bouquet_id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}

        {showModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
            <div className="flex min-h-full items-start justify-center py-6">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {editingBouquet ? 'Edit Bouquet' : 'Add New Bouquet'}
              </h2>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bouquet Name
                  </label>
                  <input
                    type="text"
                    value={formData.bouquet_name}
                    onChange={(event) => handleFieldChange('bouquet_name', event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="Enter bouquet name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Flower
                  </label>
                  <select
                    value={formData.flower_id}
                    onChange={(event) => handleFieldChange('flower_id', event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="" disabled>
                      Select a flower
                    </option>
                    {flowers.map((flower) => (
                      <option key={flower.flower_id} value={flower.flower_id}>
                        {flower.flower_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price
                  </label>
                  <input
                    type="number"
                    value={formData.bouquet_price}
                    onChange={(event) => handleFieldChange('bouquet_price', event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(event) => handleFieldChange('image', event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    placeholder="https://example.com/bouquet.jpg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Image From Laptop
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    If you choose a file here, it uploads to Supabase Storage on save and replaces the Image URL value.
                  </p>
                  {selectedImageFile && (
                    <div className="mt-2 flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                      <span className="truncate pr-3">{selectedImageFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedImageFile(null)}
                        className="text-pink-600 hover:text-pink-700"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {previewImage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image Preview
                    </label>
                    <div className="h-48 overflow-hidden rounded-md border border-gray-200 bg-gray-100">
                      <ImageWithFallback
                        src={previewImage}
                        alt="Bouquet preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 bg-pink-600 text-white py-2 rounded-md hover:bg-pink-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={resetModal}
                    disabled={isSaving}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
