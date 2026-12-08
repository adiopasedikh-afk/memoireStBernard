'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { apiRequest } from '@/app/lib/api';
import { isPortraitItem, preparePortraits, type PortraitItem } from '@/app/lib/destinsPortraits';

interface PortraitCarouselProps {
    portraits: PortraitItem[];
}

export function PortraitCarousel({ portraits }: PortraitCarouselProps) {
    const [currentPortraits, setCurrentPortraits] = useState(portraits);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loadError, setLoadError] = useState('');
    const activePortrait = currentPortraits[currentIndex];
    const imageUrl = activePortrait?.image_url || activePortrait?.image;

    useEffect(() => {
        if (!isPlaying || currentPortraits.length < 2) return;

        const timer = window.setInterval(() => {
            setCurrentIndex((index) => (index + 1) % currentPortraits.length);
        }, 10000);

        return () => window.clearInterval(timer);
    }, [currentPortraits.length, isPlaying]);

    useEffect(() => {
        let active = true;

        async function refreshPortraits() {
            try {
                const result = await apiRequest<{ data: unknown }>('/api/destins', { cache: 'no-store' });
                if (!Array.isArray(result.data)) {
                    throw new Error('La réponse de l’API des portraits est invalide.');
                }

                if (active) {
                    setCurrentPortraits(preparePortraits(result.data.filter(isPortraitItem)));
                    setCurrentIndex(0);
                    setIsPlaying(false);
                    setLoadError('');
                }
            } catch (error) {
                if (active) {
                    setLoadError(error instanceof Error ? error.message : 'Impossible d’actualiser les portraits.');
                }
                console.error('Impossible d’actualiser les portraits depuis l’API.', error);
            }
        }

        void refreshPortraits();
        return () => {
            active = false;
        };
    }, []);

    const showPreviousPortrait = () => {
        setCurrentIndex((index) => (index - 1 + currentPortraits.length) % currentPortraits.length);
    };

    const showNextPortrait = () => {
        setCurrentIndex((index) => (index + 1) % currentPortraits.length);
    };

    if (!activePortrait) {
        return (
            <>
                {loadError && (
                    <p role="alert" className="mx-auto mb-4 max-w-4xl rounded-lg border border-amber-800 bg-amber-950/50 p-3 text-sm text-amber-200">
                        L’actualisation des portraits a échoué : {loadError}
                    </p>
                )}
                <p className="mx-auto max-w-4xl rounded-xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-400">
                    Aucun portrait n’est publié pour le moment.
                </p>
            </>
        );
    }

    return (
        <section aria-label="Carrousel des portraits" className="mx-auto max-w-6xl">
            {loadError && (
                <p role="alert" className="mb-4 rounded-lg border border-amber-800 bg-amber-950/50 p-3 text-sm text-amber-200">
                    Les portraits enregistrés restent affichés, mais leur actualisation a échoué : {loadError}
                </p>
            )}
            <nav aria-label="Navigation entre les portraits" className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={showPreviousPortrait}
                    disabled={currentPortraits.length < 2}
                    aria-label="Afficher le portrait précédent"
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    ← Précédent
                </button>
                <p aria-live="polite" aria-atomic="true" className="flex-1 text-center text-sm text-slate-300">
                    Portrait {currentIndex + 1} sur {currentPortraits.length}
                </p>
                <button
                    type="button"
                    onClick={showNextPortrait}
                    disabled={currentPortraits.length < 2}
                    aria-label="Afficher le portrait suivant"
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Suivant →
                </button>
            </nav>

            <article
                key={activePortrait.id || activePortrait.name}
                className="grid overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
            >
                <div className="relative flex h-[min(78vh,48rem)] min-h-[20rem] max-h-[48rem] items-center justify-center overflow-hidden bg-slate-950">
                    {imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt={`Portrait de ${activePortrait.name}`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 55vw"
                            unoptimized
                            loading="lazy"
                            className="object-contain"
                        />
                    ) : (
                        <p className="px-6 text-center text-sm text-slate-500">Aucune photo n’est associée à ce portrait.</p>
                    )}
                </div>

                <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-500">
                        Portrait {currentIndex + 1}
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-bold text-amber-400 sm:text-3xl">
                        {activePortrait.name}
                    </h2>
                    <p className="mt-3 text-base font-semibold leading-relaxed text-slate-200">
                        {activePortrait.role}
                    </p>
                    {activePortrait.bio && (
                        <p className="mt-5 whitespace-pre-line text-base leading-7 text-slate-300">
                            {activePortrait.bio}
                        </p>
                    )}
                    {activePortrait.additionalImageUrl && (
                        <figure className="mt-6">
                            <div className="relative h-48 w-full overflow-hidden rounded-xl bg-slate-950">
                                <Image
                                    src={activePortrait.additionalImageUrl}
                                    alt={`Visuel commémoratif en hommage à ${activePortrait.name}`}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    unoptimized
                                    loading="lazy"
                                    className="object-contain"
                                />
                            </div>
                            <figcaption className="mt-2 text-xs text-slate-500">
                                Visuel commémoratif « La défunte Madjiguène Cissé ».
                            </figcaption>
                        </figure>
                    )}
                </div>
            </article>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <button
                    type="button"
                    onClick={() => setIsPlaying((playing) => !playing)}
                    disabled={currentPortraits.length < 2}
                    aria-pressed={isPlaying}
                    className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {isPlaying ? 'Mettre en pause' : 'Lancer le défilement'}
                </button>
                <p className="text-xs text-slate-500">
                    Défilement facultatif : un portrait toutes les 10 secondes.
                </p>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Sélectionner un portrait">
                {currentPortraits.map((portrait, index) => (
                    <button
                        key={portrait.id || portrait.name}
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`Afficher le portrait ${index + 1} : ${portrait.name}`}
                        aria-current={index === currentIndex ? 'true' : undefined}
                        className={`h-2.5 rounded-full transition-all ${
                            index === currentIndex ? 'w-8 bg-amber-400' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                        }`}
                    />
                ))}
            </div>
        </section>
    );
}
