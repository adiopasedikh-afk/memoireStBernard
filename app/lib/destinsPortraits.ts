export interface PortraitItem {
    id?: string;
    name: string;
    role: string;
    bio?: string | null;
    image_url?: string;
    image?: string;
    additionalImageUrl?: string;
}

export const MADJIGUENE_HOMMAGE_IMAGE = '/images/destins/madjiguene-cisse-hommage.webp';

const PORTRAIT_IMAGES: Record<string, string> = {
    'madjiguene cisse': '/images/destins/madjiguene-cisse.webp',
    'pere henri coinde': '/images/destins/pere-henri-coinde.jpg',
    'ababacar diop': '/images/destins/ababacar-diop.jpg',
    'vice president doro traore': '/images/destins/doro-traore.jpg',
};

export const FALLBACK_PORTRAITS: PortraitItem[] = [
    {
        name: 'Madjiguène Cissé',
        role: 'Porte-parole emblématique des Sans-Papiers de Saint-Bernard',
        bio: "Pionnière de l'auto-organisation des femmes et des travailleurs sans-papiers, elle a donné une voix internationale au mouvement de 1996.",
        image_url: PORTRAIT_IMAGES['madjiguene cisse'],
    },
    {
        name: 'Père Henri Coindé',
        role: 'Curé de la paroisse Saint-Bernard (1996)',
        bio: "Acteur de paix et de conscience, il a ouvert les portes de l'église et défendu le droit d'asile au péril de ses relations avec l'administration.",
        image_url: PORTRAIT_IMAGES['pere henri coinde'],
    },
    {
        name: 'Ababacar Diop',
        role: 'Porte-parole du collectif de Saint-Bernard',
        bio: 'Auteur et figure de la lutte, il a défendu la régularisation des 300 et documenté les coulisses du mouvement.',
        image_url: PORTRAIT_IMAGES['ababacar diop'],
    },
    {
        name: 'Vice Président Doro Traoré',
        role: 'Ancien porte-parole de Saint-Bernard',
        bio: 'Figure du collectif des sans-papiers de Saint-Bernard.',
        image_url: PORTRAIT_IMAGES['vice president doro traore'],
    },
];

export function isPortraitItem(value: unknown): value is PortraitItem {
    if (typeof value !== 'object' || value === null) return false;
    const portrait = value as Record<string, unknown>;
    return typeof portrait.name === 'string'
        && typeof portrait.role === 'string'
        && (portrait.bio === undefined || portrait.bio === null || typeof portrait.bio === 'string')
        && (portrait.image_url === undefined || typeof portrait.image_url === 'string')
        && (portrait.image === undefined || typeof portrait.image === 'string');
}

export function preparePortraits(items: PortraitItem[]): PortraitItem[] {
    const seenNames = new Set<string>();
    const seenImages = new Set<string>();

    return items.flatMap((portrait) => {
        const name = portrait.name.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (name.includes('test') || seenNames.has(name)) return [];

        const storedImageUrl = portrait.image_url || portrait.image;
        const imageUrl = storedImageUrl?.toLowerCase().includes('images.unsplash.com')
            ? PORTRAIT_IMAGES[name]
            : storedImageUrl || PORTRAIT_IMAGES[name];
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
