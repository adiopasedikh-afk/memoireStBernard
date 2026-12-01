'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dossierGroups } from '@/app/lib/navigation';

export function Navbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDossier, setActiveDossier] = useState<string | null>(null);

    const closeMenus = () => {
        setActiveDossier(null);
        setMobileMenuOpen(false);
    };

    const toggleDossier = (dossierId: string) => {
        setActiveDossier((current) => current === dossierId ? null : dossierId);
    };

    return (
        <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link href="/" onClick={closeMenus} className="group flex shrink-0 items-center gap-3">
                    <span className="text-3xl transition-transform group-hover:scale-110">🏛️</span>
                    <div>
                        <h1 className="font-serif text-base font-bold tracking-wide text-amber-500">
                            Mémoires de Saint-Bernard
                        </h1>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">
                            1996 • La Goutte d&apos;Or
                        </p>
                    </div>
                </Link>

                <nav aria-label="Navigation principale" className="hidden text-xs font-medium lg:block">
                    <ul className="flex items-center gap-1">
                        <li>
                            <Link
                                href="/"
                                className="whitespace-nowrap rounded-lg px-2.5 py-2 text-slate-300 transition-colors hover:text-amber-400"
                            >
                                Accueil
                            </Link>
                        </li>
                        {dossierGroups.map((dossier) => {
                            const isOpen = activeDossier === dossier.id;

                            return (
                                <li
                                    key={dossier.id}
                                    className="relative"
                                    onMouseEnter={() => setActiveDossier(dossier.id)}
                                    onMouseLeave={() => setActiveDossier((current) => current === dossier.id ? null : current)}
                                >
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={isOpen ? `desktop-dossier-${dossier.id}` : undefined}
                                        onClick={() => setActiveDossier(dossier.id)}
                                        className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-800 hover:text-amber-400 ${
                                            isOpen ? 'bg-slate-800 text-amber-400' : 'text-slate-300'
                                        }`}
                                    >
                                        {dossier.label}
                                        <span aria-hidden="true" className="text-[10px]">▾</span>
                                    </button>
                                    {isOpen && (
                                        <ul
                                            id={`desktop-dossier-${dossier.id}`}
                                            className="absolute left-0 top-full z-50 w-72 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl"
                                        >
                                            {dossier.links.map((link) => (
                                                <li key={`${dossier.id}-${link.href}`}>
                                                    <Link
                                                        href={link.href}
                                                        onClick={closeMenus}
                                                        className="block rounded-lg px-3 py-2.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-amber-400"
                                                    >
                                                        {link.label}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <button
                    type="button"
                    aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                    aria-expanded={mobileMenuOpen}
                    onClick={() => {
                        setMobileMenuOpen((isOpen) => !isOpen);
                        setActiveDossier(null);
                    }}
                    className="p-2 text-2xl text-slate-300 focus:outline-none lg:hidden"
                >
                    {mobileMenuOpen ? '✕' : '☰'}
                </button>
            </div>

            {mobileMenuOpen && (
                <nav aria-label="Navigation mobile" className="border-t border-slate-800 bg-slate-900 px-4 py-4 lg:hidden">
                    <ul className="mx-auto max-w-7xl space-y-1">
                        <li>
                            <Link href="/" onClick={closeMenus} className="block rounded-lg px-3 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-amber-400">
                                Accueil
                            </Link>
                        </li>
                        {dossierGroups.map((dossier) => {
                            const isOpen = activeDossier === dossier.id;

                            return (
                                <li key={dossier.id}>
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={isOpen ? `mobile-dossier-${dossier.id}` : undefined}
                                        onClick={() => toggleDossier(dossier.id)}
                                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-slate-300 transition-colors hover:bg-slate-800 hover:text-amber-400"
                                    >
                                        {dossier.label}
                                        <span aria-hidden="true" className="text-xs">{isOpen ? '▴' : '▾'}</span>
                                    </button>
                                    {isOpen && (
                                        <ul id={`mobile-dossier-${dossier.id}`} className="ml-3 border-l border-slate-700 py-1 pl-3">
                                            {dossier.links.map((link) => (
                                                <li key={`${dossier.id}-${link.href}`}>
                                                    <Link
                                                        href={link.href}
                                                        onClick={closeMenus}
                                                        className="block rounded-lg px-3 py-2.5 text-sm text-slate-400 transition-colors hover:bg-slate-800 hover:text-amber-400"
                                                    >
                                                        {link.label}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
        </header>
    );
}
