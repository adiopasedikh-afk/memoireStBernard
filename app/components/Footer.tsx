import Link from 'next/link';
import { dossierGroups } from '@/app/lib/navigation';

export function Footer() {
    return (
        <footer className="relative z-10 border-t border-slate-900 bg-slate-950 py-12 text-sm text-slate-400">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 sm:px-6 md:grid-cols-3 xl:grid-cols-6 lg:px-8">
                <section className="space-y-3">
                    <h2 className="font-serif text-base font-bold text-amber-500">
                        <Link href="/" className="hover:text-amber-400">Mémoires de Saint-Bernard</Link>
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-500">
                        Espace de transmission historique, culturelle et citoyenne dédié aux luttes pour la dignité des personnes sans-papiers de 1996 à nos jours.
                    </p>
                    <Link href="/" className="inline-block py-0.5 text-xs transition hover:text-amber-400">
                        Accueil
                    </Link>
                </section>

                {dossierGroups.map((dossier) => (
                    <section key={dossier.id} aria-labelledby={`footer-dossier-${dossier.id}`} className="space-y-2">
                        <h2 id={`footer-dossier-${dossier.id}`} className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                            {dossier.label}
                        </h2>
                        <ul className="space-y-1.5 text-xs">
                            {dossier.links.map((link) => (
                                <li key={`${dossier.id}-${link.href}`}>
                                    <Link href={link.href} className="inline-block py-0.5 transition hover:text-amber-400">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {dossier.id === 'association' && (
                            <div className="space-y-3 pt-3">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                                    Rejoindre & Suivre
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 transition hover:border-amber-500/50 hover:text-amber-400">
                                        𝕏
                                    </a>
                                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 transition hover:border-amber-500/50 hover:text-amber-400">
                                        f
                                    </a>
                                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 transition hover:border-amber-500/50 hover:text-amber-400">
                                        📷
                                    </a>
                                    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 transition hover:border-amber-500/50 hover:text-amber-400">
                                        ▶
                                    </a>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                    Association Mémoires de Saint-Bernard • Paris 18ᵉ
                                </p>
                            </div>
                        )}
                    </section>
                ))}
            </div>

            <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-slate-900/80 px-4 pt-8 text-xs text-slate-600 sm:flex-row sm:px-6 lg:px-8">
                <p>© 1996 - 2026 Association Mémoires des Sans-Papiers de Saint-Bernard.</p>
                <div className="flex gap-4">
                    <Link href="/mentions-legales" className="transition hover:text-slate-400">Mentions Légales</Link>
                    <Link href="/confidentialite" className="transition hover:text-slate-400">Politique de confidentialité</Link>
                </div>
            </div>
        </footer>
    );
}