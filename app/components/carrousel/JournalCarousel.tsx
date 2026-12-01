'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const journalPages = [
    { src: '/images/journal-saint-bernard/page-01.png', title: 'Numéro 5 — 10 mois de lutte' },
    { src: '/images/journal-saint-bernard/page-02.png', title: 'Expulsions intolérables' },
    { src: '/images/journal-saint-bernard/page-03.png', title: 'Création de collectifs — extension du mouvement' },
    { src: '/images/journal-saint-bernard/page-04.png', title: 'État des lieux des régularisations' },
    { src: '/images/journal-saint-bernard/page-05.png', title: 'Numéro 7 — 12 mois de lutte' },
    { src: '/images/journal-saint-bernard/page-06.png', title: 'Témoignages — expulsions' },
    { src: '/images/journal-saint-bernard/page-07.png', title: 'Un an hors de l’ombre' },
    { src: '/images/journal-saint-bernard/page-08.png', title: 'La loi Debré' },
];

export function JournalCarousel() {
    const [currentPage, setCurrentPage] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const activePage = journalPages[currentPage];

    useEffect(() => {
        if (!isPlaying) return;

        const timer = window.setInterval(() => {
            setCurrentPage((page) => (page + 1) % journalPages.length);
        }, 10000);

        return () => window.clearInterval(timer);
    }, [isPlaying]);

    const showPreviousPage = () => {
        setCurrentPage((page) => (page - 1 + journalPages.length) % journalPages.length);
    };

    const showNextPage = () => {
        setCurrentPage((page) => (page + 1) % journalPages.length);
    };

    return (
        <section
            aria-labelledby="journal-carousel-title"
            className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
            <header className="mb-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
                    Archives numérisées
                </p>
                <h2 id="journal-carousel-title" className="mt-2 font-serif text-2xl font-bold text-stone-100 sm:text-3xl">
                    Le Papier des Saint-Bernard
                </h2>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
                    Parcourez les huit pages numérisées du journal. Le défilement automatique est facultatif pour vous laisser le temps de lire.
                </p>
            </header>

            <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900 p-3 shadow-2xl sm:p-5">
                <div className="max-h-[72vh] overflow-auto rounded-2xl bg-slate-950 p-2 sm:p-4">
                    <Image
                        key={activePage.src}
                        src={activePage.src}
                        alt={`Page ${currentPage + 1} du journal Le Papier des Saint-Bernard : ${activePage.title}`}
                        width={850}
                        height={1170}
                        priority={currentPage === 0}
                        className="mx-auto h-auto w-full max-w-[850px] object-contain"
                    />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={showPreviousPage}
                        aria-label="Afficher la page précédente du journal"
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300"
                    >
                        ← Précédente
                    </button>
                    <p aria-live="polite" className="text-center text-sm text-slate-300">
                        Page {currentPage + 1} sur {journalPages.length}
                        <span className="block text-xs text-slate-500">{activePage.title}</span>
                    </p>
                    <button
                        type="button"
                        onClick={showNextPage}
                        aria-label="Afficher la page suivante du journal"
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-amber-500 hover:text-amber-300"
                    >
                        Suivante →
                    </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                    <button
                        type="button"
                        onClick={() => setIsPlaying((playing) => !playing)}
                        aria-pressed={isPlaying}
                        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                    >
                        {isPlaying ? 'Mettre en pause' : 'Lancer le défilement'}
                    </button>
                    <a
                        href={activePage.src}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                    >
                        Ouvrir cette page en taille réelle
                    </a>
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Navigation entre les pages du journal">
                    {journalPages.map((page, index) => (
                        <button
                            key={page.src}
                            type="button"
                            onClick={() => setCurrentPage(index)}
                            aria-label={`Afficher la page ${index + 1} : ${page.title}`}
                            aria-current={index === currentPage ? 'true' : undefined}
                            className={`h-2.5 rounded-full transition-all ${
                                index === currentPage ? 'w-8 bg-amber-400' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                            }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
