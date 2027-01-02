'use client';

import { photo } from '@/lib/asset';
import { api } from '../api';
import { shrink } from '../shrink';
import { Button, useAction, useWords } from './kit';

/** Sends one picture to the server and gives back its address. */
export async function uploadPhoto(file: File) {
  const form = new FormData();
  form.set('photo', await shrink(file), file.name);
  return (await api<{ url: string }>('POST', '/admin/uploads', form)).url;
}

/** One photo: choose, replace or remove. */
export function PhotoField({ label, value, onChange, tint }: { label: string; value: string; onChange: (url: string) => void; tint?: string }) {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  return (
    <div className="field"><label>{label}</label>
      <div className="photos">
        {value && <span className="photo-box" style={{ background: tint }}><img src={photo(value)} alt="" /><Button onClick={() => onChange('')} aria-label={t('Remove photo', 'ছবি বাদ দিন')}>✕</Button></span>}
        <label className="photo-box photo-add">{busy ? t('Uploading…', 'উঠছে…') : value ? t('Another photo', 'অন্য ছবি') : t('+ Photo', '+ ছবি')}<input className="sr" type="file" accept="image/*" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void run(async () => onChange(await uploadPhoto(file)), null); e.target.value = ''; }} /></label>
      </div>
      {error && <small className="red" role="alert">{error}</small>}
    </div>
  );
}
