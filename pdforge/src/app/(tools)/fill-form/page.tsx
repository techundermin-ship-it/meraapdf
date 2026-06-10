'use client';
import { useCallback, useState, useEffect } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { getFormFields, fillFormFields, type FormFieldInfo } from '@/lib/pdf/form-filler';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { FileText, CheckSquare, ChevronDown, Circle, AlertCircle } from 'lucide-react';

const config: ToolConfig = {
  id: 'fill-form',
  name: 'Fill PDF Form',
  description: 'Fill in interactive PDF form fields with your data.',
  icon: 'FileText',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#10b981',
  gradient: 'from-emerald-500 to-green-600',
  category: 'edit',
};

export default function FillFormPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [fields, setFields] = useState<FormFieldInfo[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [noFormFound, setNoFormFound] = useState(false);

  useEffect(() => {
    async function loadForm() {
      if (!files[0]) return;
      setLoading(true);
      try {
        const formFields = await getFormFields(files[0].file);
        if (formFields.length === 0) {
          setNoFormFound(true);
        } else {
          setFields(formFields);
          const initialValues: Record<string, string> = {};
          for (const f of formFields) initialValues[f.name] = f.value || f.defaultValue || '';
          setValues(initialValues);
        }
      } catch {
        setNoFormFound(true);
      }
      setLoading(false);
    }
    loadForm();
  }, [files]);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    if (fields.length === 0) throw new Error('No form fields found');

    const result = await fillFormFields(file, values, (current, total) => setGlobalProgress(Math.round((current / total) * 100)));

    setGlobalProgress(100);
    return [{ name: files[0].name.replace(/\.pdf$/i, '_filled.pdf'), data: result, mimeType: 'application/pdf' }];
  }, [files, fields, values, setGlobalProgress]);

  const updateValue = (name: string, value: string) => setValues((p) => ({ ...p, [name]: value }));
  const filledCount = fields.filter((f) => values[f.name]?.trim()).length;

  const optionsPanel = loading ? (
    <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /><span className="ml-3 text-sm text-[var(--text-secondary)]">Scanning for form fields...</span></div>
  ) : noFormFound ? (
    <div className="flex flex-col items-center gap-3 py-12 text-center"><AlertCircle size={32} className="text-amber-400" /><p className="text-sm text-[var(--text-secondary)]">This PDF does not contain interactive form fields.<br/>Try using the Annotate tool to add text manually.</p></div>
  ) : (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><span className="text-sm text-[var(--text-secondary)]">{filledCount} / {fields.length} fields filled</span><div className="h-1.5 w-24 bg-[var(--bg-primary)] rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(filledCount / fields.length) * 100}%` }} /></div></div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {fields.map((field) => {
          const Icon = field.type === 'checkbox' ? CheckSquare : field.type === 'dropdown' ? ChevronDown : field.type === 'radio' ? Circle : FileText;
          return (
            <div key={field.name} className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]"><Icon size={12} />{field.name}{field.type !== 'text' && <span className="text-[var(--text-secondary)]/50">({field.type})</span>}</label>
              {field.type === 'text' && <input type="text" value={values[field.name] || ''} onChange={(e) => updateValue(field.name, e.target.value)} placeholder={`Enter ${field.name}...`} className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm" />}
              {field.type === 'checkbox' && <button onClick={() => updateValue(field.name, values[field.name] === 'checked' ? 'unchecked' : 'checked')} className={cn('flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all', values[field.name] === 'checked' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-[var(--border)] text-[var(--text-secondary)]')}><CheckSquare size={16} className={values[field.name] === 'checked' ? 'text-emerald-400' : ''} />{values[field.name] === 'checked' ? 'Checked' : 'Unchecked'}</button>}
              {field.type === 'dropdown' && field.options && <select value={values[field.name] || ''} onChange={(e) => updateValue(field.name, e.target.value)} className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm"><option value="">Select...</option>{field.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}</select>}
              {field.type === 'radio' && field.options && <div className="flex flex-wrap gap-2">{field.options.map((opt) => <button key={opt} onClick={() => updateValue(field.name, opt)} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm transition-all', values[field.name] === opt ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-secondary)]')}><Circle size={12} className={values[field.name] === opt ? 'fill-[var(--accent)]' : ''} />{opt}</button>)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
