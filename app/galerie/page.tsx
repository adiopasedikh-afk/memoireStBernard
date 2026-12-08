'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { apiRequest } from '@/app/lib/api';

interface ArchiveItem {
    id: string;
    title: string;
    type: 'photo' | 'video' | 'document' | string;
    category: string;
    url?: string | null;
    description?: string | null;
    sourceUrl?: string;
    sourceLabel?: string;
    actionUrl?: string;
    actionLabel?: string;
    credit?: string;
}

const DEMO_ARCHIVE_IDS = new Set([
    'a1b2c3d4-e5f6-7890-abcd-111111111111',
    'a1b2c3d4-e5f6-7890-abcd-222222222222',
    'a1b2c3d4-e5f6-7890-abcd-333333333333',
    'a1b2c3d4-e5f6-7890-abcd-444444444444',
]);

const ARCHIVAL_ITEMS: ArchiveItem[] = [
    {
        id: 'ina-journee-des-evacues',
        title: 'La journée des évacués',
        type: 'photo',
        category: 'Photogramme INA · 23 août 1996',
        url: 'https://cdn-hub.ina.fr/notice/360x270/1de/CAC96044594.jpeg',
        description: "Vignette d'un reportage de France 3 après l'évacuation, avec le témoignage d'une manifestante.",
        sourceUrl: 'https://www.ina.fr/ina-eclaire-actu/video/cac96044594/la-journee-des-evacues',
        sourceLabel: "Voir l'archive à l'INA",
        credit: 'Photogramme : INA / France 3. Droits réservés.',
    },
    {
        id: 'ina-decision-gouvernement',
        title: "La décision du gouvernement après l'évacuation",
        type: 'photo',
        category: 'Photogramme INA · 1996',
        url: 'https://cdn-hub.ina.fr/notice/360x270/202/CAB96044490.jpeg',
        description: "Image d'archive liée au reportage de France 2 sur les suites de l'évacuation.",
        sourceUrl: 'https://www.ina.fr/ina-eclaire-actu/video/cab96044490/evacuation-de-l-eglise-saint-bernard-jean-louis-debre-explique-la-decision-du-gouvernement',
        sourceLabel: "Voir l'archive à l'INA",
        credit: 'Photogramme : INA / France 2. Droits réservés.',
    },
    {
        id: 'ina-video-evacuation-saint-bernard',
        type: 'video',
        title: "Le reportage du journal de France 2 sur l'évacuation",
        category: 'Reportage INA · 23 août 1996',
        url: 'https://cdn-hub.ina.fr/notice/360x270/38f/CAB96044489.jpeg',
        description: "Archive de 3 min 31 consacrée à l'intervention à Saint-Bernard et au sort des occupants.",
        sourceUrl: 'https://www.ina.fr/ina-eclaire-actu/video/cab96044489/evacuation-saint-bernard',
        sourceLabel: "Voir le reportage à l'INA",
        actionUrl: '/videos',
        actionLabel: 'Voir les vidéos déjà présentes sur le site',
        credit: 'Vignette : INA / France 2. Droits réservés.',
    },
    {
        id: 'ina-chronologie-saint-ambroise-saint-bernard',
        type: 'document',
        title: 'De Saint-Ambroise à Saint-Bernard : la chronologie du mouvement',
        category: 'Article historique · INA',
        description: "Un article documente le parcours par le gymnase Japy, la Cartoucherie et la halle Pajol, puis les 56 jours d'occupation de Saint-Bernard.",
        sourceUrl: 'https://www.ina.fr/ina-eclaire-actu/23-aout-1996-evacuation-eglise-saint-bernard-combat-des-sans-papiers-expulsion',
        sourceLabel: "Lire l'article de l'INA",
    },
    {
        id: 'bnf-parole-de-sans-papiers',
        type: 'document',
        title: 'Parole de sans-papiers — Madjiguène Cissé',
        category: 'Livre-témoignage · 1999',
        description: "Récit publié par La Dispute en 1999. La notice BnF décrit un ouvrage de 254 pages comprenant en appendice un choix de textes et de documents.",
        sourceUrl: 'https://catalogue.bnf.fr/ark:/12148/cb37053435v',
        sourceLabel: 'Consulter la notice bibliographique de la BnF',
        credit: "Notice de catalogue : Bibliothèque nationale de France. L'ouvrage n'est pas présenté ici comme un tract.",
    },
];

export default function GaleriePage() {
    const [filter, setFilter] = useState('all');
    const [items, setItems] = useState<ArchiveItem[]>(ARCHIVAL_ITEMS);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        let active = true;
        async function fetchGallery() {
            try {
                const res = await apiRequest<{ data: ArchiveItem[] }>('/api/gallery');
                if (active && res.data && res.data.length > 0) {
                    setItems([
                        ...ARCHIVAL_ITEMS,
                        ...res.data.filter(item => !DEMO_ARCHIVE_IDS.has(item.id)),
                    ]);
                }
            } catch (error) {
                console.error('Impossible de charger les contributions de la galerie.', error);
            }
        }
        fetchGallery();
        return () => { active = false; };
    }, []);

    const filtered = filter === 'all' ? items : items.filter(a => a.type === filter);
    const activeItem = filtered[currentIndex];
    const activeItemHref = activeItem?.actionUrl || activeItem?.sourceUrl || activeItem?.url || undefined;

    useEffect(() => {
        if (!isPlaying || filtered.length < 2) return;

        const timer = window.setInterval(() => {
            setCurrentIndex((index) => (index + 1) % filtered.length);
        }, 10000);

        return () => window.clearInterval(timer);
    }, [filtered.length, isPlaying]);

    const showPreviousItem = () => {
        setCurrentIndex((index) => (index - 1 + filtered.length) % filtered.length);
    };

    const showNextItem = () => {
        setCurrentIndex((index) => (index + 1) % filtered.length);
    };

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-xs font-semibold text-amber-500 uppercase tracking-widest block mb-2">
                    Archives documentées
                </span>
                <h1 className="text-4xl font-serif font-bold text-stone-100 mb-4">
                    La Galerie des Sans-Papiers
                </h1>
                <p className="text-slate-400 text-sm leading-relaxed">
                    Images d&apos;archives, reportages et textes documentaires autour de la lutte des sans-papiers de 1996. Chaque document est légendé et relié à sa source.
                </p>

                <div className="flex flex-wrap justify-center gap-2 mt-8">
                    {['all', 'photo', 'video', 'document'].map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => {
                                setFilter(type);
                                setCurrentIndex(0);
                                setIsPlaying(false);
                            }}
                            aria-pressed={filter === type}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${filter === type
                                    ? 'bg-amber-500 text-slate-950 shadow-md'
                                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                                }`}
                        >
                            {type === 'all' && 'Tous les documents'}
                            {type === 'photo' && 'Images d’archives'}
                            {type === 'video' && 'Vidéos & émissions'}
                            {type === 'document' && 'Textes & documents'}
                        </button>
                    ))}
                </div>
            </div>

            {activeItem ? (
                <section aria-label="Carrousel des archives de la galerie" className="mx-auto max-w-4xl">
                    <nav aria-label="Navigation entre les archives" className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={showPreviousItem}
                            disabled={filtered.length < 2}
                            aria-label="Afficher l’archive précédente"
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ← Précédente
                        </button>
                        <p aria-live="polite" aria-atomic="true" className="flex-1 text-center text-sm text-slate-300">
                            Archive {currentIndex + 1} sur {filtered.length}
                        </p>
                        <button
                            type="button"
                            onClick={showNextItem}
                            disabled={filtered.length < 2}
                            aria-label="Afficher l’archive suivante"
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Suivante →
                        </button>
                    </nav>

                    <article key={activeItem.id} className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl transition hover:border-amber-500/40">
                        <div className="relative flex h-[min(78vh,48rem)] min-h-[20rem] max-h-[48rem] w-full items-center justify-center overflow-hidden bg-slate-950">
                            {activeItem.url ? (
                                <a
                                    href={activeItemHref}
                                    target={activeItemHref?.startsWith('/') ? undefined : '_blank'}
                                    rel={activeItemHref?.startsWith('/') ? undefined : 'noreferrer'}
                                    aria-label={activeItem.actionLabel || activeItem.sourceLabel || `Ouvrir la source : ${activeItem.title}`}
                                    className="absolute inset-0"
                                >
                                    <Image
                                        src={activeItem.url}
                                        alt={activeItem.title}
                                        fill
                                        unoptimized
                                        loading="lazy"
                                        sizes="(max-width: 640px) 100vw, 896px"
                                        className="object-contain"
                                    />
                                </a>
                            ) : (
                                <div className="flex h-full flex-col justify-center px-6 text-center">
                                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
                                        Texte documenté
                                    </span>
                                    <span className="mt-2 font-serif text-lg text-stone-200">{activeItem.category}</span>
                                </div>
                            )}
                            <span className="absolute right-3 top-3 rounded-full border border-amber-500/30 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-amber-400 backdrop-blur">
                                {activeItem.category}
                            </span>
                        </div>

                        <div className="p-5 sm:p-7">
                            <h2 className="mb-2 font-serif text-lg font-bold text-stone-100 group-hover:text-amber-400">
                                {activeItem.title}
                            </h2>
                            {activeItem.description && (
                                <p className="text-sm leading-relaxed text-slate-400">{activeItem.description}</p>
                            )}
                            {activeItem.credit && (
                                <p className="mt-3 text-xs text-slate-500">{activeItem.credit}</p>
                            )}
                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                                {activeItem.actionUrl && activeItem.actionLabel && (
                                    <a
                                        href={activeItem.actionUrl}
                                        className="text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                                    >
                                        {activeItem.actionLabel}
                                    </a>
                                )}
                                {activeItem.sourceUrl && activeItem.sourceLabel && (
                                    <a
                                        href={activeItem.sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                                    >
                                        {activeItem.sourceLabel}
                                    </a>
                                )}
                            </div>
                        </div>
                    </article>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsPlaying((playing) => !playing)}
                            disabled={filtered.length < 2}
                            aria-pressed={isPlaying}
                            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {isPlaying ? 'Mettre en pause' : 'Lancer le défilement'}
                        </button>
                        <p className="text-xs text-slate-500">
                            Défilement facultatif : une archive toutes les 10 secondes.
                        </p>
                    </div>

                    <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Sélectionner une archive">
                        {filtered.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setCurrentIndex(index)}
                                aria-label={`Afficher l’archive ${index + 1} : ${item.title}`}
                                aria-current={index === currentIndex ? 'true' : undefined}
                                className={`h-2.5 rounded-full transition-all ${
                                    index === currentIndex ? 'w-8 bg-amber-400' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                                }`}
                            />
                        ))}
                    </div>
                </section>
            ) : (
                <p className="mx-auto max-w-4xl rounded-xl border border-slate-800 bg-slate-900 p-4 text-center text-sm text-slate-400">
                    Aucun élément dans cette catégorie.
                </p>
            )}
            {(filter === 'all' || filter === 'document') && (
                <aside className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                    <h2 className="font-serif text-lg font-bold text-stone-100">À propos des tracts d’époque</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        Aucun tract original numérisé dont la date et la provenance puissent être vérifiées n&apos;a été identifié dans les sources consultées. Pour ne pas fabriquer une archive, cette rubrique propose des textes et références documentés en attendant de retrouver un exemplaire authentifié.
                    </p>
                </aside>
            )}
        </main>
    );
}
