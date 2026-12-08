import { FALLBACK_PORTRAITS, isPortraitItem, preparePortraits, type PortraitItem } from '@/app/lib/destinsPortraits';
import { PortraitCarousel } from './PortraitCarousel';

async function loadPortraits(): Promise<PortraitItem[]> {
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8098').replace(/\/+$/, '');
    try {
        const response = await fetch(`${apiBaseUrl}/api/destins`);
        if (!response.ok) {
            throw new Error(`L’API des portraits a répondu avec le statut ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (typeof payload !== 'object' || payload === null || !('data' in payload) || !Array.isArray(payload.data)) {
            throw new Error('La réponse de l’API des portraits est invalide.');
        }

        const apiPortraits = payload.data.filter(isPortraitItem);
        return preparePortraits(apiPortraits);
    } catch (error) {
        console.error('Impossible de charger les portraits depuis l’API; affichage des portraits locaux.', error);
        return preparePortraits(FALLBACK_PORTRAITS);
    }
}

export default async function DestinsPage() {
    const portraits = await loadPortraits();

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
                <span className="text-xs font-semibold text-amber-500 uppercase tracking-widest block mb-2">
                    Visages, Voix et Engagements
                </span>
                <h1 className="text-4xl font-serif font-bold text-stone-100 mb-4">
                    Destins & Parcours
                </h1>
                <p className="text-slate-400 text-sm leading-relaxed">
                    Portrait des acteurs, porte-paroles, anonymes et soutiens qui ont façonné l&apos;histoire de Saint-Bernard et des collectifs de sans-papiers à travers la France.
                </p>
            </div>
            <PortraitCarousel portraits={portraits} />
        </main>
    );
}