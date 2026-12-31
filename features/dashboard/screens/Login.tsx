'use client';

import { LangButton } from '@/components/Lang';
import { Logo } from '@/components/Logo';
import { api } from '../api';
import { Field, Form, useAction, useWords } from '../ui/kit';

export function Login() {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  return (
    <main className="dash login">
      <div className="login-top"><Logo /><LangButton /></div>
      <div className="login-box">
        <h1>{t('Log in to the shop', 'দোকানে ঢুকুন')}</h1>
        <Form save={busy ? t('Please wait…', 'একটু অপেক্ষা করুন…') : t('Log in', 'লগইন')} busy={busy} error={error} onSave={(v) => run(async () => {
          await api('POST', '/auth/login', { username: v.text('username'), password: v.text('password') });
          window.location.assign('/dashboard');
        }, null)}>
          <Field label={t('Username', 'ইউজারনেম')} name="username" autoComplete="username" autoCapitalize="none" required autoFocus />
          <Field label={t('Password', 'পাসওয়ার্ড')} name="password" type="password" autoComplete="current-password" required />
        </Form>
      </div>
    </main>
  );
}
