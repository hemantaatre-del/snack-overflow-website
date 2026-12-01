export function Field({ name, label, def, type = 'text', req = false, step, area = 0, hint }: { name: string; label: string; def?: string | number | null; type?: string; req?: boolean; step?: string; area?: number; hint?: string }) {
  return (
    <div><label className="label" htmlFor={name}>{label}</label>
      {area ? <textarea id={name} name={name} rows={area} required={req} defaultValue={def ?? ''} className="input" />
        : <input id={name} name={name} type={type} step={step} min={type === 'number' ? 0 : undefined} required={req} defaultValue={def ?? ''} className="input" />}
      {hint && <p className="mt-1 text-xs text-ink/60">{hint}</p>}</div>
  );
}
export function Check({ name, label, def }: { name: string; label: string; def: boolean }) {
  return <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name={name} defaultChecked={def} className="h-4 w-4 accent-[#2E7D4F]" />{label}</label>;
}
export const Notice = ({ saved, error }: { saved?: string; error?: string }) => (<>
  {saved && <p role="status" className="mt-3 rounded-xl bg-leaf-soft p-3 text-sm">Saved. Changes are live on the website.</p>}
  {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
</>);
