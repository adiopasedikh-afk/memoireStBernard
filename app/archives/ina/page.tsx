import Image from 'next/image';

const videos = [
    {
        id: 'DhXT0moKZHc',
        title: "L'histoire des sans-papiers de Saint-Bernard",
        description: 'Une rétrospective du mouvement et du parcours qui mène à Saint-Bernard.',
        source: 'INA Société · YouTube',
    },
    {
        id: 'aru3kVwuETs',
        title: "23 août 1996 : évacuation de l'église Saint-Bernard",
        description: 'Le reportage d’archives consacré à l’évacuation de l’église.',
        source: 'INA Société · YouTube',
    },
    {
        id: 'mCHtmUyj-eg',
        title: 'Les sans-papiers de Saint-Bernard retenus à Vincennes',
        description: 'Un reportage sur les suites de l’évacuation et le transfert à Vincennes.',
        source: 'INA Société · YouTube',
    },
];

const photographs = [
    {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Eglise_Saint-Ambroise%2C_Square_des_Moines_de_Tibhirine%2C_Paris_21_January_2017.jpg/960px-Eglise_Saint-Ambroise%2C_Square_des_Moines_de_Tibhirine%2C_Paris_21_January_2017.jpg',
        alt: 'Façade de l’église Saint-Ambroise à Paris',
        title: 'L’église Saint-Ambroise',
        date: 'Photographie prise en 2017',
        credit: 'Guilhem Vellut · CC BY 2.0',
        source: 'https://commons.wikimedia.org/wiki/File:Eglise_Saint-Ambroise,_Square_des_Moines_de_Tibhirine,_Paris_21_January_2017.jpg',
    },
    {
        src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Saint_Bernard_de_la_Chapelle.jpg/500px-Saint_Bernard_de_la_Chapelle.jpg',
        alt: 'L’église Saint-Bernard de la Chapelle, vue depuis la rue Saint-Mathieu',
        title: 'L’église Saint-Bernard de la Chapelle',
        date: 'Photographie prise en 2007',
        credit: 'Benchaum · CC BY-SA 3.0',
        source: 'https://commons.wikimedia.org/wiki/File:Saint_Bernard_de_la_Chapelle.jpg',
    },
];

export default function ArchivesInaPage() {
    return (
        <main className="mx-auto min-h-screen max-w-6xl space-y-12 bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
            <header className="max-w-4xl space-y-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                    Saint-Ambroise · Saint-Bernard · 1996
                </p>
                <h1 className="border-b border-slate-800 pb-4 font-serif text-3xl font-bold text-amber-500 sm:text-4xl">
                    Archives photographiques INA &amp; libres
                </h1>
                <p className="text-base leading-relaxed text-slate-300">
                    Reportages d’époque sur la lutte des sans-papiers, accompagnés de
                    photographies des deux églises. Les notices précisent la source
                    et les conditions de réutilisation de chaque document.
                </p>
            </header>

            <section
                aria-labelledby="emmanuelle-title"
                className="grid overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-xl md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
            >
                <a
                    href="https://www.ina.fr/ina-eclaire-actu/video/cab96044493/plateau-emmanuelle-beart"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Voir le témoignage d’Emmanuelle Béart sur le site de l’INA"
                    className="relative block min-h-64 bg-slate-950"
                >
                    <Image
                        src="https://cdn-hub.ina.fr/notice/690x517/32a/CAB96044493.jpeg"
                        alt="Emmanuelle Béart témoigne à la télévision le 23 août 1996"
                        width={690}
                        height={517}
                        sizes="(min-width: 768px) 55vw, 100vw"
                        className="h-full min-h-64 w-full object-cover"
                        unoptimized
                        loading="eager"
                    />
                    <span className="absolute bottom-4 left-4 rounded-full bg-slate-950/90 px-4 py-2 text-sm font-bold text-white">
                        ▶ Voir l’archive INA
                    </span>
                </a>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                        Archive INA · 23 août 1996 · 4 min 15
                    </p>
                    <h2 id="emmanuelle-title" className="mt-2 font-serif text-2xl font-bold text-white">
                        Emmanuelle Béart témoigne après l’évacuation
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-slate-200">
                        L’actrice raconte ce qu’elle a vu à Saint-Bernard le matin de
                        l’intervention policière. L’image ouvre la séquence vidéo
                        conservée par l’INA.
                    </p>
                    <p className="mt-4 text-sm text-slate-300">
                        Image et vidéo : INA · droits réservés. Consultation sur le
                        site de l’INA.
                    </p>
                    <a
                        href="https://www.ina.fr/ina-eclaire-actu/video/cab96044493/plateau-emmanuelle-beart"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex text-base font-semibold text-amber-300 underline underline-offset-4 hover:text-amber-200"
                    >
                        Consulter le témoignage sur INA.fr ↗
                    </a>
                </div>
            </section>

            <section aria-labelledby="videos-title" className="space-y-5">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Reportages et témoignages
                    </p>
                    <h2 id="videos-title" className="mt-1 font-serif text-2xl font-bold text-slate-100">
                        À voir : archives de l’INA
                    </h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
                        <a
                            href="https://www.ina.fr/ina-eclaire-actu/video/cac96044594/la-journee-des-evacues"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Voir le reportage La journée des évacués sur le site de l’INA"
                            className="block aspect-video bg-slate-950"
                        >
                            <Image
                                src="https://cdn-hub.ina.fr/notice/360x270/1de/CAC96044594.jpeg"
                                alt="Vignette INA du reportage La journée des évacués, 23 août 1996"
                                width={360}
                                height={270}
                                sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                                className="h-full w-full object-cover"
                                unoptimized
                                loading="eager"
                            />
                        </a>
                        <div className="space-y-2 p-5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                                France 3 · 19/20 · INA · 23 août 1996 · 2 min 17
                            </p>
                            <h3 className="font-semibold text-slate-100">
                                La journée des évacués
                            </h3>
                            <p className="text-sm leading-relaxed text-slate-300">
                                Une manifestante témoigne du tri des personnes
                                interpellées à Vincennes après l’évacuation.
                            </p>
                            <p className="text-xs text-slate-400">
                                Image et vidéo : INA · droits réservés.
                            </p>
                            <a
                                href="https://www.ina.fr/ina-eclaire-actu/video/cac96044594/la-journee-des-evacues"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex text-sm font-semibold text-amber-300 underline underline-offset-4 hover:text-amber-200"
                            >
                                Voir le témoignage sur INA.fr ↗
                            </a>
                        </div>
                    </article>
                    {videos.map((video) => (
                        <article
                            key={video.id}
                            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl"
                        >
                            <a
                                href={`https://www.youtube.com/watch?v=${video.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Regarder « ${video.title} » sur YouTube`}
                                className="relative block aspect-video bg-black"
                            >
                                <Image
                                    src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                                    alt={`Vignette INA Société : ${video.title}`}
                                    width={480}
                                    height={360}
                                    sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                                    className="h-full w-full object-cover"
                                    unoptimized
                                    loading="lazy"
                                />
                                <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/90 px-3 py-1.5 text-xs font-bold text-white">
                                    ▶ Regarder sur YouTube
                                </span>
                            </a>
                            <div className="space-y-2 p-5">
                                <h3 className="font-semibold text-slate-100">{video.title}</h3>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    {video.description}
                                </p>
                                <p className="text-xs text-slate-400">{video.source}</p>
                            </div>
                        </article>
                    ))}
                </div>
                <ul className="grid gap-3 text-sm text-amber-400 sm:grid-cols-2">
                    <li>
                        <a
                            href="https://www.ina.fr/ina-eclaire-actu/video/pac9603173450/saint-ambroise-evacuation-des-sans-papiers"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4 hover:text-amber-300"
                        >
                            INA · Évacuation de Saint-Ambroise, 22 mars 1996 ↗
                        </a>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="photos-title" className="space-y-5">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Lieux de mémoire
                    </p>
                    <h2 id="photos-title" className="mt-1 font-serif text-2xl font-bold text-slate-100">
                        Les deux églises en images
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                        Ces photographies documentent les édifices après les événements
                        de 1996 ; elles ne représentent pas les occupations elles-mêmes.
                    </p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    {photographs.map((photo) => (
                        <figure
                            key={photo.title}
                            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
                        >
                            <a
                                href={photo.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${photo.title} — ouvrir la source et la licence`}
                                className="block bg-slate-950"
                            >
                                <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    width={960}
                                    height={1440}
                                    sizes="(min-width: 768px) 50vw, 100vw"
                                    className="h-96 w-full object-contain"
                                    unoptimized
                                    loading="eager"
                                />
                            </a>
                            <figcaption className="space-y-1 p-4">
                                <h3 className="font-semibold text-slate-100">{photo.title}</h3>
                                <p className="text-sm text-slate-300">{photo.date}</p>
                                <a
                                    href={photo.source}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block text-sm font-medium text-amber-300 underline underline-offset-4 hover:text-amber-200"
                                >
                                    Photo : {photo.credit} · Source et licence ↗
                                </a>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            <aside className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm leading-relaxed text-slate-300">
                <h2 className="font-semibold text-slate-100">Affiches et documents de 1996</h2>
                <p className="mt-2">
                    Les affiches et tracts d’époque pourront compléter cette sélection
                    dès qu’un exemplaire numérisé, sa provenance et ses droits de
                    diffusion auront été vérifiés. Les vidéos INA sont intégrées depuis
                    la chaîne officielle « INA Société » ; les photographies sont
                    publiées sous les licences indiquées dans leurs crédits.
                </p>
            </aside>
        </main>
    );
}