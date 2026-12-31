'use client';

import { useLang } from './Lang';

type Props = { name: string; label: string; sizes: string[]; value: string; available?: string[]; onChange: (size: string) => void };

export function SizePicker({ name, label, sizes, value, available, onChange }: Props) {
  const { t } = useLang();
  return (
    <fieldset className="sizes">
      <legend className="sr">{t('Size', 'সাইজ')}, {label}</legend>
      {sizes.map((s) => (
        <label key={s}>
          <input type="radio" name={name} value={s} checked={s === value} disabled={available && !available.includes(s)} onChange={() => onChange(s)} />
          <span>{s}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** The second size if it is in stock, else the first one that is. */
export const defaultSize = (sizes: string[], available: string[] = sizes) => {
  const usual = sizes[Math.min(1, sizes.length - 1)];
  return available.includes(usual) ? usual : available[0] ?? usual;
};
