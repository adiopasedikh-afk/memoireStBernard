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
                            onClick={() => setFilter(type)}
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

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((item) => {
                    const imageHref = item.actionUrl || item.sourceUrl || item.url;
                    return (
                        <div
                            key={item.id}
                            className="group rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition shadow-xl"
                        >
                            <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                                {item.url ? (
                                    <a
                                        href={imageHref || item.url}
                                        target={imageHref?.startsWith('/') ? undefined : '_blank'}
                                        rel={imageHref?.startsWith('/') ? undefined : 'noreferrer'}
                                        aria-label={item.actionLabel || item.sourceLabel || `Ouvrir la source : ${item.title}`}
                                    >
                                        <Image
                                            src={item.url}
                                            alt={item.title}
                                            width={360}
                                            height={270}
                                            unoptimized
                                            loading="lazy"
                                            className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                                        />
                                    </a>
                                ) : (
                                    <div className="flex h-full flex-col justify-center px-6 text-center">
                                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
                                            Texte documenté
                                        </span>
                                        <span className="mt-2 font-serif text-lg text-stone-200">{item.category}</span>
                                    </div>
                                )}
                                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/80 backdrop-blur text-amber-400 border border-amber-500/30">
                                    {item.category}
                                </span>
                            </div>
                            <div className="p-5">
                                <h2 className="font-serif font-bold text-stone-100 text-base mb-2 group-hover:text-amber-400 transition">
                                    {item.title}
                                </h2>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    {item.description}
                                </p>
                                {item.credit && (
                                    <p className="text-[11px] text-slate-500 mt-3">{item.credit}</p>
                                )}
                                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4">
                                    {item.actionUrl && item.actionLabel && (
                                        <a
                                            href={item.actionUrl}
                                            className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4"
                                        >
                                            {item.actionLabel}
                                        </a>
                                    )}
                                    {item.sourceUrl && item.sourceLabel && (
                                        <a
                                            href={item.sourceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4"
                                        >
                                            {item.sourceLabel}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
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
