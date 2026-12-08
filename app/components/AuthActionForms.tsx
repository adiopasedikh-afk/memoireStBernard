'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { apiRequest } from '@/app/lib/api';

function useClearAuthTokenFromAddressBar(token: string) {
  useEffect(() => {
    if (token && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [token]);
}

function AuthPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <section className="w-full max-w-md space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <h1 className="text-center font-serif text-2xl font-bold text-slate-100">{title}</h1>
        {children}
        <p className="text-center text-sm text-slate-400">
          <Link href="/login" className="text-amber-400 hover:text-amber-300">
            Retour à la connexion
          </Link>
        </p>
      </section>
    </main>
  );
}

function Feedback({ message, error = false }: { message: string; error?: boolean }) {
  if (!message) return null;
  return (
    <p role="status" className={`rounded-xl border p-3 text-sm ${error
      ? 'border-rose-800 bg-rose-950/60 text-rose-300'
      : 'border-emerald-800 bg-emerald-950/40 text-emerald-300'}`}>
      {message}
    </p>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const result = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'La demande n’a pas pu être traitée.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPanel title="Mot de passe oublié">
      <p className="text-sm text-slate-400">
        Indiquez l’adresse associée à votre compte. Si un compte actif existe, un lien de réinitialisation pourra être envoyé.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-semibold text-slate-300">
          Adresse e-mail
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100"
          />
        </label>
        <Feedback message={error} error />
        <Feedback message={message} />
        <button
          type="submit"
          disabled={loading || !email}
          className="w-full rounded-xl bg-amber-600 py-3 font-bold text-white transition hover:bg-amber-500 disabled:opacity-50"
        >
          {loading ? 'Envoi en cours…' : 'Envoyer le lien'}
        </button>
      </form>
    </AuthPanel>
  );
}

export function VerifyEmailForm({ token }: { token: string }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useClearAuthTokenFromAddressBar(token);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const result = await apiRequest<{ message: string }>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'La confirmation a échoué.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPanel title="Confirmer votre adresse e-mail">
      <p className="text-sm text-slate-400">
        Confirmez que vous avez accès à cette boîte de réception pour activer votre compte.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {!token && <Feedback message="Le lien de confirmation est incomplet ou invalide." error />}
        <Feedback message={error} error />
        <Feedback message={message} />
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full rounded-xl bg-amber-600 py-3 font-bold text-white transition hover:bg-amber-500 disabled:opacity-50"
        >
          {loading ? 'Confirmation en cours…' : 'Confirmer mon adresse'}
        </button>
      </form>
    </AuthPanel>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useClearAuthTokenFromAddressBar(token);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      const result = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setMessage(result.message);
      setPassword('');
      setConfirmation('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'La réinitialisation a échoué.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPanel title="Choisir un nouveau mot de passe">
      <p className="text-sm text-slate-400">
        Choisissez un mot de passe d’au moins 12 caractères. Le lien reçu expire après une heure.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-semibold text-slate-300">
          Nouveau mot de passe
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={1024}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100"
          />
        </label>
        <label className="block text-xs font-semibold text-slate-300">
          Confirmer le mot de passe
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={1024}
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100"
          />
        </label>
        {!token && <Feedback message="Le lien de réinitialisation est incomplet ou invalide." error />}
        <Feedback message={error} error />
        <Feedback message={message} />
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full rounded-xl bg-amber-600 py-3 font-bold text-white transition hover:bg-amber-500 disabled:opacity-50"
        >
          {loading ? 'Modification en cours…' : 'Réinitialiser le mot de passe'}
        </button>
      </form>
    </AuthPanel>
  );
}
