'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError, apiRequest } from '@/app/lib/api';

interface ManagedUser {
  id: number;
  email: string;
  role: 'admin' | 'member';
  is_active: boolean | number;
  email_verified_at: string | null;
  created_at: string;
  is_online: boolean;
}

export default function UsersManager() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('member');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [editRole, setEditRole] = useState<'admin' | 'member'>('member');
  const [isAdding, setIsAdding] = useState(false);

  const loadUsers = useCallback(async () => {
    const result = await apiRequest<{ data: ManagedUser[] }>('/api/admin/users');
    return result.data;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function refreshUsers() {
      try {
        const result = await loadUsers();
        if (!cancelled) setUsers(result);
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : 'Impossible de charger les comptes.');
        }
      }
    }

    void refreshUsers();
    const refreshInterval = window.setInterval(() => {
      void refreshUsers();
    }, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshInterval);
    };
  }, [loadUsers]);

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const result = await apiRequest<{ message: string }>('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ email, password, role }),
      });
      setEmail('');
      setPassword('');
      setRole('member');
      setSuccessMessage(result.message);
      setIsAdding(false);
      setSelectedUserId(null);
      setEditRole('member');
      setUsers(await loadUsers());
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Impossible de créer le compte.');
      if (error instanceof ApiError && error.status === 502) {
        try {
          const refreshedUsers = await loadUsers();
          setUsers(refreshedUsers);
          const createdUser = refreshedUsers.find((user) => user.email === email.trim().toLowerCase());
          if (createdUser) {
            setSelectedUserId(createdUser.id);
            setIsAdding(false);
          }
        } catch (refreshError) {
          setErrorMessage(
            `${error.message} ${refreshError instanceof Error ? refreshError.message : 'La liste des comptes n’a pas pu être actualisée.'}`,
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (user: ManagedUser, changes: { role?: 'admin' | 'member'; isActive?: boolean }) => {
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);
    try {
      await apiRequest(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify(changes),
      });
      setSelectedUserId(null);
      setEditRole('member');
      setSuccessMessage('Le compte a été mis à jour.');
      setUsers(await loadUsers());
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Impossible de modifier le compte.');
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async (user: ManagedUser) => {
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const result = await apiRequest<{ message: string }>(`/api/admin/users/${user.id}/verification`, {
        method: 'POST',
      });
      setSuccessMessage(result.message);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Impossible de renvoyer le lien de confirmation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white">
      <div>
        <h2 className="text-lg font-bold">Gestion des comptes</h2>
        <p className="mt-1 text-xs text-slate-400">Créez des comptes avec un mot de passe temporaire d’au moins 12 caractères.</p>
      </div>

      {isAdding && <form onSubmit={handleCreateUser} className="grid gap-3 rounded-xl border border-amber-500/30 p-4 md:grid-cols-4">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Adresse e-mail"
          aria-label="Adresse e-mail"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          type="password"
          required
          minLength={12}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Mot de passe temporaire"
          aria-label="Mot de passe temporaire"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as 'admin' | 'member')}
          aria-label="Rôle du compte"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="member">Membre</option>
          <option value="admin">Administrateur</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50"
        >
          {loading ? 'Création...' : 'Créer le compte'}
        </button>
        <div className="flex justify-end md:col-span-4">
          <button type="button" onClick={() => setIsAdding(false)} className="rounded-lg border border-slate-700 px-3 py-2 text-xs">Annuler</button>
        </div>
      </form>}

      {(errorMessage || successMessage) && (
        <p role="status" className={`text-sm ${errorMessage ? 'text-rose-300' : 'text-emerald-300'}`}>
          {errorMessage || successMessage}
        </p>
      )}

      <ul className="divide-y divide-slate-800">
        {users.map((user) => {
          const isActive = user.is_active === true || user.is_active === 1;
          const isOnline = user.is_online === true;
          return (
            <li key={user.id} className="py-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedUserId(user.id);
                  setEditRole(user.role);
                  setIsAdding(false);
                }}
                aria-pressed={selectedUserId === user.id}
                className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                  selectedUserId === user.id ? 'bg-slate-800 ring-1 ring-amber-500' : 'hover:bg-slate-800/60'
                }`}
              >
                <span>
                <p className="font-medium">{user.email}</p>
                <p className="text-xs text-slate-400">
                  {isActive ? 'Actif' : 'Désactivé'} · {user.email_verified_at ? 'E-mail confirmé' : 'E-mail à confirmer'} ·{' '}
                  <span className={`inline-flex items-center gap-1 ${isOnline ? 'text-emerald-300' : 'text-slate-400'}`}>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`}
                    />
                    {isOnline ? 'En ligne' : 'Hors ligne'}
                  </span>
                </p>
                </span>
                <span className="text-xs text-slate-400">{user.role === 'admin' ? 'Administrateur' : 'Membre'}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {users.find((user) => user.id === selectedUserId) ? (() => {
        const selectedUser = users.find((user) => user.id === selectedUserId)!;
        const isActive = selectedUser.is_active === true || selectedUser.is_active === 1;
        return (
          <div className="space-y-4 rounded-xl border border-amber-500/30 bg-slate-950 p-4">
            <h3 className="font-semibold">{selectedUser.email}</h3>
            <label className="block text-xs font-semibold text-slate-300">
              Rôle
              <select value={editRole} onChange={(event) => setEditRole(event.target.value as 'admin' | 'member')} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white sm:max-w-xs">
                <option value="member">Membre</option>
                <option value="admin">Administrateur</option>
              </select>
            </label>
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-3">
              {!selectedUser.email_verified_at && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => resendVerification(selectedUser)}
                  className="rounded-lg border border-amber-500/60 px-3 py-2 text-xs text-amber-200 disabled:opacity-50"
                >
                  Renvoyer le lien de confirmation
                </button>
              )}
              <button type="button" onClick={() => { setSelectedUserId(null); setEditRole('member'); }} className="rounded-lg border border-slate-700 px-3 py-2 text-xs">Fermer</button>
              <button type="button" disabled={loading} onClick={() => updateUser(selectedUser, { isActive: !isActive })} className="rounded-lg border border-slate-700 px-3 py-2 text-xs disabled:opacity-50">{isActive ? 'Suspendre le compte' : 'Réactiver le compte'}</button>
              <button type="button" disabled={loading || selectedUser.role === editRole} onClick={() => updateUser(selectedUser, { role: editRole })} className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">Enregistrer le rôle</button>
            </div>
          </div>
        );
      })() : !isAdding && (
        <div className="flex justify-end">
          <button type="button" onClick={() => { setSelectedUserId(null); setIsAdding(true); }} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950">Ajouter un compte</button>
        </div>
      )}
    </section>
  );
}
