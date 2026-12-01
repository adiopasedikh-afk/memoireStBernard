import Image from 'next/image';

interface PortraitItem {
    id?: string;
    name: string;
    role: string;
    bio?: string | null;
    image_url?: string;
    image?: string;
    additionalImageUrl?: string;
}

const MADJIGUENE_HOMMAGE_IMAGE = '/images/destins/madjiguene-cisse-hommage.webp';

const PORTRAIT_IMAGES: Record<string, string> = {
    'madjiguene cisse': '/images/destins/madjiguene-cisse.webp',
    'pere henri coinde': '/images/destins/pere-henri-coinde.jpg',
    'ababacar diop': '/images/destins/ababacar-diop.jpg',
    'vice president doro traore': '/images/destins/doro-traore.jpg',
};

const FALLBACK_PORTRAITS: PortraitItem[] = [
    {
        name: "Madjiguène Cissé",
        role: "Porte-parole emblématique des Sans-Papiers de Saint-Bernard",
        bio: "Pionnière de l'auto-organisation des femmes et des travailleurs sans-papiers, elle a donné une voix internationale au mouvement de 1996.",
        image_url: PORTRAIT_IMAGES['madjiguene cisse']
    },
    {
        name: "Père Henri Coindé",
        role: "Curé de la paroisse Saint-Bernard (1996)",
        bio: "Acteur de paix et de conscience, il a ouvert les portes de l'église et défendu le droit d'asile au péril de ses relations avec l'administration.",
        image_url: PORTRAIT_IMAGES['pere henri coinde']
    },
    {
        name: "Ababacar Diop",
        role: "Porte-parole du collectif de Saint-Bernard",
        bio: "Auteur et figure de la lutte, il a défendu la régularisation des 300 et documenté les coulisses du mouvement.",
        image_url: PORTRAIT_IMAGES['ababacar diop']
    },
    {
        name: "Vice Président Doro Traoré",
        role: "Ancien porte-parole de Saint-Bernard",
        bio: "Figure du collectif des sans-papiers de Saint-Bernard.",
        image_url: PORTRAIT_IMAGES['vice president doro traore']
    }
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isPortraitItem(value: unknown): value is PortraitItem {
    return isRecord(value)
        && typeof value.name === 'string'
        && typeof value.role === 'string'
        && (value.bio === undefined || value.bio === null || typeof value.bio === 'string')
        && (value.image_url === undefined || typeof value.image_url === 'string')
        && (value.image === undefined || typeof value.image === 'string');
}

function preparePortraits(items: PortraitItem[]) {
    const seenNames = new Set<string>();
    const seenImages = new Set<string>();

    return items.flatMap((portrait) => {
        const name = portrait.name.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (name.includes('test') || seenNames.has(name)) return [];

        const storedImageUrl = portrait.image_url || portrait.image;
        const imageUrl = PORTRAIT_IMAGES[name] || (
            storedImageUrl?.toLowerCase().includes('images.unsplash.com') ? undefined : storedImageUrl
        );
        const imageKey = imageUrl?.split(/[?#]/, 1)[0].toLocaleLowerCase();
        if (imageKey && seenImages.has(imageKey)) return [];

        seenNames.add(name);
        if (imageKey) seenImages.add(imageKey);
        return [{
            ...portrait,
            image_url: imageUrl,
            additionalImageUrl: name === 'madjiguene cisse' ? MADJIGUENE_HOMMAGE_IMAGE : undefined,
        }];
    });
}

async function loadPortraits(): Promise<PortraitItem[]> {
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8098').replace(/\/+$/, '');
    try {
        const response = await fetch(`${apiBaseUrl}/api/destins`);
        if (!response.ok) {
            throw new Error(`L’API des portraits a répondu avec le statut ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (!isRecord(payload) || !Array.isArray(payload.data)) {
            throw new Error('La réponse de l’API des portraits est invalide.');
        }

        const apiPortraits = payload.data.filter(isPortraitItem);
        return preparePortraits([...apiPortraits, ...FALLBACK_PORTRAITS]);
    } catch (error) {
        console.error('Impossible de charger les portraits depuis l’API; affichage des portraits locaux.', error);
        return preparePortraits(FALLBACK_PORTRAITS);
    }
}

export default async function DestinsPage() {
    const portraits = await loadPortraits();

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16">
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

            <div className="grid md:grid-cols-3 gap-8">
                {portraits.map((p) => {
                    const imageUrl = p.image_url || p.image;
                    return (
                        <div
                            key={p.id || p.name}
                            className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between hover:border-amber-500/40 transition shadow-xl"
                        >
                            <div>
                                <div className="relative h-48 w-full rounded-xl overflow-hidden mb-5 bg-slate-950">
                                    {imageUrl && (
                                        <Image
                                            src={imageUrl}
                                            alt={`Portrait de ${p.name}`}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 33vw"
                                            unoptimized
                                            loading="lazy"
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                                <h3 className="text-xl font-serif font-bold text-amber-400 mb-1">{p.name}</h3>
                                <p className="text-xs font-semibold text-slate-300 mb-3">{p.role}</p>
                                <p className="text-xs text-slate-400 leading-relaxed mb-4">{p.bio}</p>
                                {p.additionalImageUrl && (
                                    <figure className="mt-4">
                                        <div className="relative h-36 w-full overflow-hidden rounded-xl bg-slate-950">
                                            <Image
                                                src={p.additionalImageUrl}
                                                alt="Visuel commémoratif en hommage à Madjiguène Cissé"
                                                fill
                                                sizes="(max-width: 768px) 100vw, 33vw"
                                                unoptimized
                                                loading="lazy"
                                                className="object-contain"
                                            />
                                        </div>
                                        <figcaption className="mt-2 text-[11px] text-slate-500">
                                            Visuel commémoratif « La défunte Madjiguène Cissé ».
                                        </figcaption>
                                    </figure>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
    );
}