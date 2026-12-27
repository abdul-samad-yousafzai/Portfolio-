'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, Upload, Eye, EyeOff } from 'lucide-react';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';
import type { ModuleConfig, Field } from '@/lib/modules';
import { slugify } from '@/lib/utils';

type Row = Record<string, unknown> & { id: string };
const PAGE_SIZE = 10;
const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-white/15 dark:bg-navy-900 dark:text-white';

export default function CrudManager({ config }: { config: ModuleConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Row | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const notify = (ok: boolean, msg: string) => {
    setToast({ ok, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    if (!supabaseConfigured) { setLoading(false); return; }
    const supabase = createClient();
    const { data, error } = await supabase.from(config.table).select('*')
      .order('created_at', { ascending: false });
    if (error) notify(false, error.message);
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }, [config.table]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => rows.filter((r) =>
    !query || Object.values(r).some((v) =>
      String(v ?? '').toLowerCase().includes(query.toLowerCase()))), [rows, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleUpload(field: Field, file: File, form: HTMLFormElement) {
    if (!field.bucket) return;
    setUploading(field.name);
    const supabase = createClient();
    const path = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const { error } = await supabase.storage.from(field.bucket).upload(path, file, { upsert: true });
    if (error) { notify(false, `Upload failed: ${error.message}`); setUploading(null); return; }
    const { data } = supabase.storage.from(field.bucket).getPublicUrl(path);
    const input = form.elements.namedItem(field.name) as HTMLInputElement;
    if (input) input.value = data.publicUrl;
    setUploading(null);
    notify(true, 'File uploaded. Save the form to store its URL.');
  }

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const field of config.fields) {
      const raw = form.get(field.name);
      if (field.type === 'checkbox') payload[field.name] = raw === 'on';
      else if (field.type === 'number') payload[field.name] = raw === '' || raw === null ? null : Number(raw);
      else payload[field.name] = raw === '' ? null : String(raw);
    }
    if (config.table === 'publications' && !editing?.slug)
      payload.slug = slugify(String(payload.title ?? ''));
    if (config.table === 'projects' && !editing?.slug)
      payload.slug = slugify(String(payload.name ?? ''));

    const supabase = createClient();
    const result = editing
      ? await supabase.from(config.table).update(payload).eq('id', editing.id)
      : await supabase.from(config.table).insert(payload);
    if (result.error) { notify(false, result.error.message); return; }
    notify(true, editing ? 'Updated successfully.' : 'Created successfully.');
    setShowForm(false); setEditing(null); load();
  }

  async function onDelete(row: Row) {
    if (!window.confirm(`Delete "${String(row[config.titleField] ?? row.id)}"? This cannot be undone.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from(config.table).delete().eq('id', row.id);
    if (error) { notify(false, error.message); return; }
    notify(true, 'Deleted.'); load();
  }

  async function toggleVisibility(row: Row) {
    const supabase = createClient();
    const next = row.visibility === 'published' ? 'draft' : 'published';
    const { error } = await supabase.from(config.table)
      .update({ visibility: next }).eq('id', row.id);
    if (error) { notify(false, error.message); return; }
    notify(true, next === 'published' ? 'Published.' : 'Moved to draft.'); load();
  }

  if (!supabaseConfigured) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6">
        Supabase is not connected yet. Copy <code>.env.example</code> to <code>.env.local</code>,
        add your Supabase URL and anon key, run <code>supabase/schema.sql</code>, then reload.
      </div>
    );
  }

  return (
    <div>
      {toast && (
        <div role="status" className={`mb-4 rounded-xl px-4 py-3 font-medium ${
          toast.ok ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                   : 'bg-red-500/15 text-red-700 dark:text-red-300'}`}>
          {toast.msg}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative">
          <Search size={17} className="absolute left-3 top-2.5 text-slate-400" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder={`Search ${config.label.toLowerCase()}…`}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 dark:border-white/15 dark:bg-navy-900 sm:w-72" />
        </label>
        {!config.readOnlyCreate && !(config.singleton && rows.length > 0) && (
          <button onClick={() => { setEditing(null); setShowForm(true); }}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-electric-600 to-electric-400 px-4 py-2 font-semibold text-white">
            <Plus size={17} /> Add {config.label.replace(/s$/, '')}
          </button>
        )}
      </div>

      {loading ? <p className="text-slate-500">Loading…</p> : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-white/15">
          No {config.label.toLowerCase()} yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-100 dark:bg-white/5">
              <tr>
                <th className="px-4 py-3">{config.label}</th>
                <th className="px-4 py-3">Status / Visibility</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => (
                <tr key={row.id} className="border-t border-slate-200 dark:border-white/10">
                  <td className="px-4 py-3 font-medium">
                    {String(row[config.titleField] ?? '(untitled)')}
                    {row.archived === true && <span className="ml-2 text-xs text-slate-400">(archived)</span>}
                  </td>
                  <td className="px-4 py-3">
                    {String(row.status ?? row.visibility ?? (row.is_read ? 'Read' : 'Unread'))}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {row.updated_at ? new Date(String(row.updated_at)).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {'visibility' in row && (
                        <button onClick={() => toggleVisibility(row)}
                          title={row.visibility === 'published' ? 'Move to draft' : 'Publish'}
                          className="rounded-lg border border-slate-300 p-2 dark:border-white/15">
                          {row.visibility === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      )}
                      <button onClick={() => { setEditing(row); setShowForm(true); }} title="Edit"
                        className="rounded-lg border border-slate-300 p-2 dark:border-white/15">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => onDelete(row)} title="Delete"
                        className="rounded-lg border border-red-300 p-2 text-red-500 dark:border-red-500/40">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-white/15">Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-white/15">Next</button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4" role="dialog" aria-modal>
          <form onSubmit={onSave}
            className="mx-auto my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-navy-900">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold">{editing ? 'Edit' : 'Add'} — {config.label}</h3>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} aria-label="Close">
                <X />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {config.fields.map((field) => {
                const value = editing?.[field.name];
                const wide = field.type === 'textarea' || field.type === 'file';
                return (
                  <label key={field.name} className={`block text-sm font-medium ${wide ? 'sm:col-span-2' : ''}`}>
                    {field.label}{field.required && ' *'}
                    {field.type === 'textarea' ? (
                      <textarea name={field.name} rows={4} required={field.required}
                        defaultValue={String(value ?? '')} className={`${inputCls} mt-1`} />
                    ) : field.type === 'select' ? (
                      <select name={field.name} defaultValue={String(value ?? field.options?.[0] ?? '')}
                        className={`${inputCls} mt-1`}>
                        {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <input name={field.name} type="checkbox" defaultChecked={Boolean(value)}
                        className="ml-3 h-5 w-5 align-middle accent-sky-500" />
                    ) : field.type === 'file' ? (
                      <span className="mt-1 block">
                        <input name={field.name} type="url" defaultValue={String(value ?? '')}
                          placeholder="Uploaded file URL appears here" className={inputCls} />
                        <span className="mt-2 flex items-center gap-2">
                          <input type="file" accept={field.accept} aria-label={`Upload ${field.label}`}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUpload(field, f, e.currentTarget.form!);
                            }}
                            className="text-sm" />
                          {uploading === field.name && <span className="inline-flex items-center gap-1 text-slate-500"><Upload size={14} /> Uploading…</span>}
                        </span>
                      </span>
                    ) : (
                      <input name={field.name}
                        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'}
                        required={field.required}
                        defaultValue={value == null ? '' : String(value)}
                        className={`${inputCls} mt-1`} />
                    )}
                  </label>
                );
              })}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                className="rounded-lg border border-slate-300 px-4 py-2 font-medium dark:border-white/15">Cancel</button>
              <button type="submit"
                className="rounded-lg bg-gradient-to-r from-electric-600 to-electric-400 px-5 py-2 font-semibold text-white">
                {editing ? 'Save changes' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
