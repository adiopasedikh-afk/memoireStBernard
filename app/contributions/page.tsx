'use client';

import { useEffect, useState } from 'react';
import ContributionContent from '@/app/components/ContributionContent';
import { apiRequest } from '@/app/lib/api';
import {
  FALLBACK_PUBLISHED_CONTRIBUTIONS,
  type PublishedContribution,
} from '@/app/lib/publishedContributions';

export default function ContributionsPage() {
  const [contributions, setContributions] = useState<PublishedContribution[]>(FALLBACK_PUBLISHED_CONTRIBUTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const activeContribution = contributions[currentIndex];

  useEffect(() => {
    if (!isPlaying || contributions.length < 2) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % contributions.length);
    }, 10000);

    return () => window.clearInterval(timer);
  }, [contributions.length, isPlaying]);

  useEffect(() => {
    let cancelled = false;

    async function loadContributions() {
      try {
        const result = await apiRequest<{ data: PublishedContribution[] }>('/api/contributions');
        if (!cancelled) {
          setContributions(result.data.length > 0 ? result.data : FALLBACK_PUBLISHED_CONTRIBUTIONS);
          setCurrentIndex(0);
          setIsPlaying(false);
          setLoadError('');
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : 'Impossible de charger les contributions publiées.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadContributions();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 bg-slate-950 px-4 py-12 text-slate-100 sm:px-6 lg:px-8">
      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
          Immigration / Actualités
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-amber-400 sm:text-4xl">
          Contributions publiées
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
          Articles, témoignages et documents transmis à l’association et publiés après validation.
        </p>
      </header>

      {loadError && (
        <p role="alert" className="rounded-lg border border-amber-800 bg-amber-950/50 p-3 text-sm text-amber-200">
          Les contributions enregistrées localement sont affichées, mais la mise à jour du service a échoué : {loadError}
        </p>
      )}

      {loading && (
        <p role="status" className="text-sm text-slate-400">
          Chargement des contributions — le contenu disponible reste affiché.
        </p>
      )}

      {!loading && contributions.length === 0 ? (
        <p className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
          Aucune contribution n’a encore été publiée.
        </p>
      ) : (
        <section className="mx-auto max-w-4xl space-y-4">
          <nav aria-label="Navigation entre les contributions" className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((index) => (index - 1 + contributions.length) % contributions.length)}
              disabled={contributions.length < 2}
              aria-label="Afficher la contribution précédente"
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Précédente
            </button>
            <div className="min-w-48 flex-1 text-center">
              <p aria-live="polite" aria-atomic="true" className="text-sm text-slate-300">
                Contribution {currentIndex + 1} sur {contributions.length}
              </p>
              <label htmlFor="contribution-selector" className="sr-only">Choisir une contribution</label>
              <select
                id="contribution-selector"
                value={currentIndex}
                onChange={(event) => setCurrentIndex(Number(event.target.value))}
                className="mt-1 max-w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-300"
              >
                {contributions.map((contribution, index) => (
                  <option key={contribution.id} value={index}>
                    {index + 1}. {contribution.title}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setCurrentIndex((index) => (index + 1) % contributions.length)}
              disabled={contributions.length < 2}
              aria-label="Afficher la contribution suivante"
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Suivante →
            </button>
          </nav>

          {activeContribution && (
            <article key={activeContribution.id} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
              <div>
                <h2 className="font-serif text-xl font-bold text-stone-100">{activeContribution.title}</h2>
                <time dateTime={activeContribution.created_at} className="mt-1 block text-xs text-slate-500">
                  {activeContribution.created_at}
                </time>
              </div>
              <ContributionContent content={activeContribution.content} className="space-y-3 text-sm text-slate-300" />
              {activeContribution.file_url && (
                <a
                  href={activeContribution.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                >
                  Consulter le document associé
                </a>
              )}
            </article>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setIsPlaying((playing) => !playing)}
              disabled={contributions.length < 2}
              aria-pressed={isPlaying}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPlaying ? 'Mettre en pause' : 'Lancer le défilement'}
            </button>
            <p className="text-xs text-slate-500">
              Défilement facultatif : une contribution toutes les 10 secondes.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
