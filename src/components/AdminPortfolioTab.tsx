import {
  Archive,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import {
  createPortfolioItemAction,
  type PortfolioItemInput,
  type PortfolioItemRecord,
  updatePortfolioItemAction,
} from "@/lib/services/portfolio";

interface AdminPortfolioTabProps {
  items: PortfolioItemRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

const EMPTY_FORM: PortfolioItemInput = {
  slug: "",
  title: "",
  category: "",
  location: "Upper Assam",
  status: "live",
  summary: "",
  tags: [],
  live_url: "",
  sort_order: 0,
  is_published: true,
};

export default function AdminPortfolioTab({
  items,
  loading,
  onRefresh,
  onNotice,
}: AdminPortfolioTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [form, setForm] = useState<PortfolioItemInput>(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 });
    setTagsInput("");
    setShowForm(true);
  };

  const openEdit = (item: PortfolioItemRecord) => {
    setEditingId(item.id);
    setForm({
      inquiry_id: item.inquiry_id,
      slug: item.slug,
      title: item.title,
      category: item.category,
      location: item.location,
      status: item.status,
      summary: item.summary,
      tags: item.tags,
      live_url: item.live_url || "",
      sort_order: item.sort_order,
      is_published: item.is_published,
    });
    setTagsInput(item.tags.join(", "));
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: PortfolioItemInput = {
      ...form,
      tags: parsedTags,
      live_url: form.live_url?.trim() || null,
    };

    const res = editingId
      ? await updatePortfolioItemAction(editingId, payload)
      : await createPortfolioItemAction(payload);

    setSaving(false);

    if (res.success) {
      setShowForm(false);
      setEditingId(null);
      onNotice(
        editingId ? "Portfolio item updated." : "Portfolio item created.",
      );
      await onRefresh();
    } else {
      onNotice(`Error saving portfolio item: ${res.error}`);
    }
  };

  const togglePublish = async (item: PortfolioItemRecord) => {
    const res = await updatePortfolioItemAction(item.id, {
      is_published: !item.is_published,
    });
    if (res.success) {
      onNotice(
        `${item.title} ${!item.is_published ? "published" : "unpublished"}.`,
      );
      await onRefresh();
    } else {
      onNotice(`Error: ${res.error}`);
    }
  };

  const archiveItem = async (item: PortfolioItemRecord) => {
    const res = await updatePortfolioItemAction(item.id, {
      status: "archived",
      is_published: false,
    });
    if (res.success) {
      onNotice(`${item.title} archived.`);
      await onRefresh();
    } else {
      onNotice(`Error: ${res.error}`);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-lg font-bold text-(--text-primary)">
              Portfolio Items ({items.length})
            </h3>
            <p className="text-xs text-(--text-secondary)">
              Manage public case studies, founding slots, ordering, and
              visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-4 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" /> New Portfolio Item
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-(--text-secondary)">
            <Loader2 className="size-4 animate-spin" /> Loading portfolio
            items...
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-4 md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-(--text-secondary)">
                      #{item.sort_order}
                    </span>
                    <span className="font-serif text-base font-bold text-(--text-primary)">
                      {item.title}
                    </span>
                    <span className="rounded border border-(--border-line) bg-(--bg-card) px-2 py-0.5 font-mono text-[10px] uppercase">
                      {item.status}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        item.is_published
                          ? "bg-green-100 text-green-800"
                          : "bg-zinc-200 text-zinc-700"
                      }`}
                    >
                      {item.is_published ? "Published" : "Hidden"}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-(--text-secondary)">
                    {item.category} &bull; {item.location}
                  </p>
                  <p className="text-xs text-(--text-secondary)">
                    {item.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.live_url && (
                    <a
                      href={item.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-1.5 text-xs text-(--text-primary) hover:bg-(--bg-surface)"
                    >
                      <ExternalLink className="size-3" /> Live
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-1.5 text-xs text-(--text-primary) hover:bg-(--bg-surface)"
                  >
                    {item.is_published ? (
                      <>
                        <EyeOff className="size-3" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="size-3" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-1.5 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface)"
                  >
                    Edit
                  </button>
                  {item.status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => archiveItem(item)}
                      className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-1.5 text-xs text-(--text-secondary) hover:text-red-700"
                    >
                      <Archive className="size-3" /> Archive
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <h4 className="font-serif text-lg font-bold text-(--text-primary)">
                {editingId ? "Edit Portfolio Item" : "Create Portfolio Item"}
              </h4>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs text-(--text-secondary) hover:text-(--text-primary)"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pf-title"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Title *
                </label>
                <input
                  id="pf-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="pf-slug"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Slug *
                </label>
                <input
                  id="pf-slug"
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="pf-category"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Category *
                </label>
                <input
                  id="pf-category"
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="pf-location"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Location *
                </label>
                <input
                  id="pf-location"
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="pf-status"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Status
                </label>
                <select
                  id="pf-status"
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as PortfolioItemInput["status"],
                    })
                  }
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                >
                  <option value="live">live</option>
                  <option value="founding-slot">founding-slot</option>
                  <option value="archived">archived</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="pf-order"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Sort Order
                </label>
                <input
                  id="pf-order"
                  type="number"
                  value={form.sort_order ?? 0}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sort_order: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pf-url"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Live URL
              </label>
              <input
                id="pf-url"
                type="url"
                value={form.live_url || ""}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pf-tags"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Tags (comma-separated)
              </label>
              <input
                id="pf-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Custom Build, Mobile-First, WhatsApp"
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pf-summary"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Summary *
              </label>
              <textarea
                id="pf-summary"
                required
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.is_published ?? true}
                onChange={(e) =>
                  setForm({ ...form, is_published: e.target.checked })
                }
              />
              Published on public portfolio
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-md border border-(--border-line) px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-5 py-2 text-xs font-semibold text-(--bg-canvas) uppercase disabled:opacity-50"
              >
                {saving && <Loader2 className="size-3.5 animate-spin" />}
                {saving ? "Saving..." : "Save Item"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
