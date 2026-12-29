import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Plus,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import {
  ERROR_BANNER_CLASS,
  isValidHttpUrl,
} from "@/components/admin/adminUtils";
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

function portfolioStatusBadgeClass(status: PortfolioItemRecord["status"]) {
  switch (status) {
    case "live":
      return "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "founding-slot":
      return "border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200";
    default:
      return "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300";
  }
}

export default function AdminPortfolioTab({
  items,
  loading,
  onRefresh,
  onNotice,
}: AdminPortfolioTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [form, setForm] = useState<PortfolioItemInput>(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 });
    setTagsInput("");
    setFormError("");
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
    setFormError("");
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = (form.live_url || "").trim();
    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setFormError("Live URL must start with http:// or https://.");
      return;
    }

    setFormError("");
    setSaving(true);
    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: PortfolioItemInput = {
      ...form,
      tags: parsedTags,
      live_url: trimmedUrl || null,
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
      setFormError(res.error || "Failed to save portfolio item.");
    }
  };

  const adjustSortOrder = async (item: PortfolioItemRecord, delta: number) => {
    const nextOrder = Math.max(0, item.sort_order + delta);
    const res = await updatePortfolioItemAction(item.id, {
      sort_order: nextOrder,
    });
    if (res.success) {
      onNotice(`Updated "${item.title}" sort order to #${nextOrder}.`);
      await onRefresh();
    } else {
      onNotice(`Error updating sort order: ${res.error}`);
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

  const missingLiveUrlWarning =
    form.status === "live" &&
    (form.is_published ?? true) &&
    !(form.live_url || "").trim();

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
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-(--border-line) py-12 text-center text-xs text-(--text-secondary)">
            No portfolio items in the database yet.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const liveWithoutUrl =
                item.status === "live" && item.is_published && !item.live_url;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-4 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-(--text-secondary)">
                        #{item.sort_order}
                      </span>
                      <span className="font-serif text-base font-bold text-(--text-primary)">
                        {item.title}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${portfolioStatusBadgeClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.is_published
                            ? "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                            : "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300"
                        }`}
                      >
                        {item.is_published ? "Published" : "Hidden"}
                      </span>
                      {item.inquiry_id && (
                        <span
                          title={`Promoted from inquiry ${item.inquiry_id}`}
                          className="inline-flex items-center gap-1 rounded border border-sky-300 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200"
                        >
                          <Link2 className="size-3" /> Inquiry{" "}
                          {item.inquiry_id.slice(0, 8)}
                        </span>
                      )}
                      {liveWithoutUrl && (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                          <AlertTriangle className="size-3" /> Missing URL
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-(--text-secondary)">
                      {item.category} &bull; {item.location}
                    </p>
                    <p className="text-xs text-(--text-secondary)">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex overflow-hidden rounded border border-(--border-line) bg-(--bg-card)">
                      <button
                        type="button"
                        aria-label={`Move ${item.title} earlier`}
                        title="Decrease sort order"
                        onClick={() => adjustSortOrder(item, -1)}
                        className="px-2 py-1.5 text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary)"
                      >
                        <ArrowUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.title} later`}
                        title="Increase sort order"
                        onClick={() => adjustSortOrder(item, 1)}
                        className="border-l border-(--border-line) px-2 py-1.5 text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary)"
                      >
                        <ArrowDown className="size-3" />
                      </button>
                    </div>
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
                        className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-1.5 text-xs text-(--text-secondary) hover:text-red-700 dark:hover:text-red-300"
                      >
                        <Archive className="size-3" /> Archive
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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

            {formError && (
              <div role="alert" className={ERROR_BANNER_CLASS}>
                {formError}
              </div>
            )}

            {missingLiveUrlWarning && (
              <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  This item is marked <strong>live</strong> and{" "}
                  <strong>published</strong> without a Live URL. Consider adding
                  an <code>https://</code> link.
                </span>
              </div>
            )}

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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pf-url"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Live URL (http:// or https://)
              </label>
              <input
                id="pf-url"
                type="url"
                value={form.live_url || ""}
                onChange={(e) => {
                  setForm({ ...form, live_url: e.target.value });
                  if (formError) setFormError("");
                }}
                placeholder="https://..."
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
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
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-(--text-primary)">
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
                className="rounded-md border border-(--border-line) px-4 py-2 text-xs font-semibold text-(--text-secondary)"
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
