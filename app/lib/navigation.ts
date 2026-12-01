export const dossierGroups = [
    {
        id: 'avant',
        label: 'Avant',
        links: [
            { href: '/goutte-dor', label: "La Goutte d'Or" },
            { href: '/chronologie-lois', label: 'Chronologie des lois Pasqua-Debré' },
        ],
    },
    {
        id: 'saint-ambroise-saint-bernard',
        label: 'Saint-Ambroise / Saint-Bernard',
        links: [
            { href: '/eglise-saint-ambroise', label: "L'église Saint-Ambroise" },
            { href: '/eglise-saint-bernard', label: "L'église Saint-Bernard" },
            { href: '/galerie', label: 'Galerie des Sans-Papiers' },
            { href: '/destins', label: 'Portraits & Destins' },
            { href: '/videos', label: 'Vidéos & Archives' },
        ],
    },
    {
        id: 'apres',
        label: 'Après',
        links: [
            { href: '/galerie', label: 'Archives visuelles et documents' },
            { href: '/videos', label: 'Témoignages audio et vidéo' },
            { href: '/archives/ina', label: 'Archives INA et fonds libres' },
            { href: '/espace-chercheurs', label: 'Espace chercheurs & étudiants' },
        ],
    },
    {
        id: 'immigration-actualites',
        label: 'Immigration / Actualités',
        links: [
            { href: '/politiques-immigration', label: "Politiques d'immigration" },
            { href: '/chronologie-lois', label: 'Chronologie des lois Pasqua-Debré' },
            { href: '/contributions', label: 'Contributions publiées' },
        ],
    },
    {
        id: 'association',
        label: 'Association',
        links: [
            { href: '/a-propos', label: 'À propos' },
            { href: '/contact', label: 'Contact & Presse' },
            { href: '/faire-un-don', label: 'Faire un don' },
            { href: '/login', label: 'Espace Association' },
        ],
    },
] as const;
