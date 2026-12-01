import Link from 'next/link';

const chronology = [
    {
        date: '18 mars 1996',
        place: 'Église Saint-Ambroise, Paris 11e',
        title: 'Une occupation pour demander la régularisation',
        description:
            'Près de 300 personnes étrangères en situation irrégulière, dont des familles, occupent l’église. Cette action ouvre une séquence publique décisive de la lutte des sans-papiers en 1996.',
        archive: {
            href: 'https://www.ina.fr/ina-eclaire-actu/23-aout-1996-evacuation-de-sans-papiers-de-l-eglise-saint-bernard',
            label: 'Lire le récit historique de l’INA',
        },
    },
    {
        date: '22 mars 1996',
        place: 'Saint-Ambroise',
        title: 'L’évacuation de l’église',
        description:
            'Quatre jours après le début de l’occupation, la police évacue les lieux. Les images d’archives de l’INA montrent les familles rassemblées sur le trottoir après l’intervention.',
        archive: {
            href: 'https://www.ina.fr/ina-eclaire-actu/video/pac9603173450/saint-ambroise-evacuation-des-sans-papiers',
            label: 'Voir le reportage INA du 22 mars 1996',
        },
    },
    {
        date: 'Fin mars – juin 1996',
        place: 'Gymnase Japy, locaux syndicaux, Cartoucherie de Vincennes, halle Pajol',
        title: 'De lieu en lieu, le collectif s’organise',
        description:
            'Après Saint-Ambroise, le groupe traverse plusieurs lieux d’accueil et de mobilisation. À la Cartoucherie, Ariane Mnouchkine accueille les personnes et contribue à la mise en place d’un collège de médiateurs. La halle Pajol, dans le 18e arrondissement, précède l’installation à Saint-Bernard.',
        archive: {
            href: 'https://www.ina.fr/ina-eclaire-actu/23-aout-1996-evacuation-eglise-saint-bernard-combat-des-sans-papiers-expulsion',
            label: 'Consulter la chronologie de l’INA',
        },
    },
    {
        date: '28 juin 1996',
        place: 'Église Saint-Bernard, Paris 18e',
        title: 'Le collectif s’installe à Saint-Bernard',
        description:
            'Après plusieurs semaines de déplacements et de démarches, les sans-papiers occupent l’église Saint-Bernard. L’occupation dure 56 jours et donne une visibilité nationale à leur revendication.',
        archive: {
            href: '/eglise-saint-bernard',
            label: 'Découvrir la page de Saint-Bernard',
            internal: true,
        },
    },
    {
        date: '23 août 1996',
        place: 'Église Saint-Bernard',
        title: 'L’évacuation et ses conséquences',
        description:
            'L’évacuation policière met fin à l’occupation, mais pas à la mobilisation. Les images diffusées à la télévision font de Saint-Bernard un symbole durable de la lutte pour les droits des personnes sans papiers.',
        archive: {
            href: 'https://www.ina.fr/ina-eclaire-actu/video/cab96044489/evacuation-saint-bernard',
            label: 'Voir les images INA de l’évacuation',
        },
    },
];

export default function EgliseSaintAmbroisePage() {
    return (
        <main className="mx-auto min-h-screen max-w-5xl space-y-10 px-4 py-12 text-slate-100 sm:px-6 lg:px-8">
            <header className="max-w-3xl space-y-4">
                <span className="block text-xs font-semibold uppercase tracking-widest text-amber-500">
                    Saint-Ambroise / Saint-Bernard · 1996
                </span>
                <h1 className="font-serif text-4xl font-bold text-stone-100 sm:text-5xl">
                    De Saint-Ambroise à Saint-Bernard
                </h1>
                <p className="text-base leading-relaxed text-slate-300">
                    Le 18 mars 1996, l’occupation de l’église Saint-Ambroise lance une
                    séquence de mobilisations qui mènera, de lieu en lieu, jusqu’à
                    l’église Saint-Bernard. Cette page retrace les principales étapes
                    et rassemble des archives audiovisuelles de l’INA.
                </p>
            </header>

            <section
                aria-labelledby="chronologie-title"
                className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8"
            >
                <div className="mb-8 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Le parcours du collectif
                    </p>
                    <h2 id="chronologie-title" className="font-serif text-2xl font-bold text-amber-400">
                        Repères chronologiques
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-400">
                        Les étapes et dates ci-dessous s’appuient sur les notices et
                        récits de l’Institut national de l’audiovisuel (INA). Les
                        déplacements intermédiaires sont présentés dans l’ordre
                        rapporté par l’INA, sans leur attribuer de dates non établies
                        ici.
                    </p>
                </div>

                <ol className="space-y-0">
                    {chronology.map((event) => (
                        <li
                            key={event.date}
                            className="relative border-l border-amber-500/40 pb-9 pl-6 last:border-transparent last:pb-0 sm:pl-8"
                        >
                            <span
                                aria-hidden="true"
                                className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-4 ring-slate-900"
                            />
                            <p className="text-xs font-bold uppercase tracking-wide text-amber-400">
                                {event.date}
                            </p>
                            <h3 className="mt-1 font-serif text-xl font-bold text-slate-100">
                                {event.title}
                            </h3>
                            <p className="mt-1 text-xs font-medium text-slate-400">
                                {event.place}
                            </p>
                            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
                                {event.description}
                            </p>
                            {event.archive.internal ? (
                                <Link
                                    href={event.archive.href}
                                    className="mt-3 inline-flex text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                                >
                                    {event.archive.label} →
                                </Link>
                            ) : (
                                <a
                                    href={event.archive.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-flex text-sm font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                                >
                                    {event.archive.label} ↗
                                </a>
                            )}
                        </li>
                    ))}
                </ol>
            </section>

            <section
                aria-labelledby="archives-title"
                className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]"
            >
                <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Sources en ligne
                    </p>
                    <h2 id="archives-title" className="mt-2 font-serif text-2xl font-bold text-slate-100">
                        Archives et récit historique
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        Les liens ci-dessous ouvrent des ressources de l’INA : un
                        reportage tourné lors de l’évacuation de Saint-Ambroise et
                        des récits accompagnés d’images d’archives sur la suite du
                        parcours jusqu’à Saint-Bernard.
                    </p>
                    <ul className="mt-5 space-y-3 text-sm">
                        <li>
                            <a
                                href="https://www.ina.fr/ina-eclaire-actu/video/pac9603173450/saint-ambroise-evacuation-des-sans-papiers"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                            >
                                INA · Saint-Ambroise : évacuation des sans-papiers, 22 mars 1996 ↗
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://www.ina.fr/ina-eclaire-actu/23-aout-1996-evacuation-de-sans-papiers-de-l-eglise-saint-bernard"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                            >
                                INA · 23 août 1996 : évacuation de Saint-Bernard ↗
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://www.ina.fr/ina-eclaire-actu/23-aout-1996-evacuation-eglise-saint-bernard-combat-des-sans-papiers-expulsion"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-amber-400 underline underline-offset-4 hover:text-amber-300"
                            >
                                INA · De Saint-Ambroise à Saint-Bernard : le parcours du mouvement ↗
                            </a>
                        </li>
                    </ul>
                </div>

                <aside className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/60 p-6 sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Archives à enrichir
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-bold text-slate-100">
                        Une page ouverte aux prochaines traces
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        Cette première version pose le parcours et ses repères.
                        D’autres documents pourront venir compléter le dossier :
                        photographies, tracts, coupures de presse, témoignages et
                        archives des étapes à Japy, à la Cartoucherie ou à Pajol.
                    </p>
                </aside>
            </section>
        </main>
    );
}
