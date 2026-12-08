'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiRequest, getApiBaseUrl } from '@/app/lib/api';

interface MemberMessageReply {
  id: string;
  admin_email: string;
  body: string;
  sent_at: string;
}

interface MemberMessage {
  id: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  created_at: string;
  replies: MemberMessageReply[];
}

interface MemberUpload {
  id: string;
  email: string;
  title: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  status: 'new' | 'reviewed';
  created_at: string;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function MemberPrivateInbox() {
  const [messages, setMessages] = useState<MemberMessage[]>([]);
  const [uploads, setUploads] = useState<MemberUpload[]>([]);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchInbox = useCallback(() => Promise.all([
      apiRequest<{ data: MemberMessage[] }>('/api/admin/member/messages'),
      apiRequest<{ data: MemberUpload[] }>('/api/admin/member/uploads'),
  ]), []);

  const load = useCallback(async () => {
    const [messageResult, uploadResult] = await fetchInbox();
    setMessages(messageResult.data);
    setUploads(uploadResult.data);
  }, [fetchInbox]);

  useEffect(() => {
    let active = true;
    void fetchInbox()
      .then(([messageResult, uploadResult]) => {
        if (!active) return;
        setMessages(messageResult.data);
        setUploads(uploadResult.data);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError, 'Impossible de charger les échanges membres.'));
      });
    return () => {
      active = false;
    };
  }, [fetchInbox]);

  const runAction = async (
    actionKey: string,
    operation: () => Promise<unknown>,
    successMessage?: string,
    refreshAfter = true,
  ) => {
    if (busyAction) return;
    setBusyAction(actionKey);
    setError('');
    setNotice('');

    try {
      await operation();
      if (successMessage) setNotice(successMessage);
      if (refreshAfter) {
        try {
          await load();
        } catch (loadError) {
          setError(`L’action a réussi, mais la liste n’a pas pu être actualisée : ${getErrorMessage(loadError, 'erreur inconnue')}`);
        }
      }
    } catch (actionError) {
      setError(getErrorMessage(actionError, 'L’opération a échoué.'));
    } finally {
      setBusyAction(null);
    }
  };

  const markRead = (id: string) => {
    void runAction(
      `read:${id}`,
      () => apiRequest(`/api/admin/member/messages/${id}`, { method: 'PATCH' }),
      'Le message a été marqué comme lu.',
    );
  };

  const markReviewed = (id: string) => {
    void runAction(
      `review:${id}`,
      () => apiRequest(`/api/admin/member/uploads/${id}`, { method: 'PATCH' }),
      'Le fichier a été marqué comme revu.',
    );
  };

  const deleteMessage = (item: MemberMessage) => {
    if (!window.confirm(`Supprimer définitivement le message « ${item.subject} » et son historique de réponses ? Cette action est irréversible.`)) {
      return;
    }
    void runAction(
      `delete-message:${item.id}`,
      () => apiRequest(`/api/admin/member/messages/${item.id}`, { method: 'DELETE' }),
      'Le message et son historique ont été supprimés.',
    );
  };

  const deleteUpload = (item: MemberUpload) => {
    if (!window.confirm(`Supprimer définitivement « ${item.original_filename} » et le fichier stocké sur le serveur ? Cette action est irréversible.`)) {
      return;
    }
    void runAction(
      `delete-upload:${item.id}`,
      () => apiRequest(`/api/admin/member/uploads/${item.id}`, { method: 'DELETE' }),
      'Le fichier a été supprimé.',
    );
  };

  const download = async (item: MemberUpload) => {
    await runAction(
      `download:${item.id}`,
      async () => {
        const baseUrl = getApiBaseUrl();
        const response = await fetch(`${baseUrl}/api/admin/member/uploads/${item.id}/download`, {
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Le téléchargement a échoué.');
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = item.original_filename;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      },
      undefined,
      false,
    );
  };

  const sendReply = (event: React.FormEvent<HTMLFormElement>, item: MemberMessage) => {
    event.preventDefault();
    const reply = (replyDrafts[item.id] || '').trim();
    if (!reply) {
      setError('Saisissez une réponse avant de l’envoyer.');
      return;
    }

    void runAction(
      `reply:${item.id}`,
      async () => {
        await apiRequest(`/api/admin/member/messages/${item.id}/replies`, {
          method: 'POST',
          body: JSON.stringify({ message: reply }),
        });
        setReplyDrafts((drafts) => ({ ...drafts, [item.id]: '' }));
        setReplyingToId(null);
      },
      'La réponse a été envoyée et enregistrée.',
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Messages et fichiers privés des membres</h2>
        <button
          type="button"
          onClick={() => void runAction('refresh', async () => undefined)}
          disabled={busyAction !== null}
          className="rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          {busyAction === 'refresh' ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold">Messages ({messages.length})</h3>
          <div className="mt-2 space-y-3">
            {messages.map((item) => (
              <article key={item.id} className="rounded-xl border p-3 text-sm">
                <div className="flex justify-between gap-2">
                  <strong>{item.subject}</strong>
                  <span className="text-xs text-slate-500">{item.status}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {item.email} — {new Date(item.created_at).toLocaleString('fr-FR')}
                </p>
                <p className="mt-2 whitespace-pre-wrap">{item.message}</p>

                {item.replies?.length > 0 && (
                  <div className="mt-3 space-y-2 border-l-2 border-indigo-200 pl-3">
                    {item.replies.map((reply) => (
                      <div key={reply.id} className="rounded-lg bg-indigo-50 p-3">
                        <p className="text-xs font-semibold text-indigo-900">
                          Réponse envoyée par {reply.admin_email} — {new Date(reply.sent_at).toLocaleString('fr-FR')}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-slate-800">{reply.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {replyingToId === item.id ? (
                  <form onSubmit={(event) => sendReply(event, item)} className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Réponse par e-mail à {item.email}
                      <textarea
                        value={replyDrafts[item.id] || ''}
                        onChange={(event) => setReplyDrafts((drafts) => ({ ...drafts, [item.id]: event.target.value }))}
                        rows={5}
                        maxLength={10000}
                        required
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                      />
                    </label>
                    <p className="text-xs text-slate-500">
                      Le sujet du message sera repris avec « Re: » si nécessaire. Votre réponse sera conservée dans cet historique.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        disabled={busyAction !== null || !(replyDrafts[item.id] || '').trim()}
                        className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                      >
                        {busyAction === `reply:${item.id}` ? 'Envoi...' : 'Envoyer la réponse'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyingToId(null)}
                        disabled={busyAction !== null}
                        className="rounded border px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setReplyingToId(item.id);
                      }}
                      disabled={busyAction !== null}
                      className="rounded bg-indigo-100 px-2 py-1 text-xs font-bold text-indigo-800 disabled:opacity-50"
                    >
                      Répondre par e-mail
                    </button>
                    {item.status === 'unread' && (
                      <button
                        type="button"
                        onClick={() => markRead(item.id)}
                        disabled={busyAction !== null}
                        className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800 disabled:opacity-50"
                      >
                        Marquer lu
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteMessage(item)}
                      disabled={busyAction !== null}
                      className="rounded bg-rose-100 px-2 py-1 text-xs font-bold text-rose-800 disabled:opacity-50"
                    >
                      Supprimer
                    </button>
                  </div>
                )}

                {replyingToId === item.id && (
                  <button
                    type="button"
                    onClick={() => deleteMessage(item)}
                    disabled={busyAction !== null}
                    className="mt-2 rounded bg-rose-100 px-2 py-1 text-xs font-bold text-rose-800 disabled:opacity-50"
                  >
                    Supprimer le message
                  </button>
                )}
              </article>
            ))}
            {!messages.length && <p className="text-sm text-slate-500">Aucun message reçu.</p>}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold">Fichiers ({uploads.length})</h3>
          <div className="mt-2 space-y-3">
            {uploads.map((item) => (
              <article key={item.id} className="rounded-xl border p-3 text-sm">
                <div className="flex justify-between gap-2">
                  <strong>{item.title}</strong>
                  <span className="text-xs text-slate-500">{item.status}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {item.email} — {item.original_filename} — {Math.ceil(item.file_size / 1024)} Ko
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void download(item)}
                    disabled={busyAction !== null}
                    className="rounded bg-indigo-100 px-2 py-1 text-xs font-bold text-indigo-800 disabled:opacity-50"
                  >
                    {busyAction === `download:${item.id}` ? 'Téléchargement...' : 'Télécharger'}
                  </button>
                  {item.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => markReviewed(item.id)}
                      disabled={busyAction !== null}
                      className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800 disabled:opacity-50"
                    >
                      Marquer revu
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteUpload(item)}
                    disabled={busyAction !== null}
                    className="rounded bg-rose-100 px-2 py-1 text-xs font-bold text-rose-800 disabled:opacity-50"
                  >
                    Supprimer
                  </button>
                </div>
              </article>
            ))}
            {!uploads.length && <p className="text-sm text-slate-500">Aucun fichier reçu.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
