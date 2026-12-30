'use client';

type Props = { name: string; label: string; sizes: string[]; value: string; onChange: (size: string) => void };

export function SizePicker({ name, label, sizes, value, onChange }: Props) {
  return (
    <fieldset className="sizes">
      <legend className="sr">Size, {label}</legend>
      {sizes.map((s) => (
        <label key={s}>
          <input type="radio" name={name} value={s} checked={s === value} onChange={() => onChange(s)} />
          <span>{s}</span>
        </label>
      ))}
    </fieldset>
  );
}

export const defaultSize = (sizes: string[]) => sizes[Math.min(1, sizes.length - 1)];
