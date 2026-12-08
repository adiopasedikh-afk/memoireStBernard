import Image from 'next/image';

export default function EgliseSaintBernardPage() {
    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
            <div>
                <span className="text-xs font-semibold text-amber-500 uppercase tracking-widest block mb-2">
                    Patrimoine & Histoire
                </span>
                <h1 className="text-4xl font-serif font-bold text-stone-100">
                    L&apos;Église Saint-Bernard de la Goutte d&apos;Or
                </h1>
            </div>

            <figure className="space-y-2">
                <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
                    <Image
                        src="/images/carousel/9ebca66a14a4f2c175f6abb0d8b0cb18.jpg"
                        alt="Façade et clocher de l’église Saint-Bernard de la Chapelle, Paris 18e"
                        fill
                        sizes="(min-width: 1024px) 896px, 100vw"
                        className="object-cover object-[50%_30%]"
                    />
                </div>
                <figcaption className="text-xs text-slate-400">
                    Source :{' '}
                    <a
                        href="https://p.monumentum.fr/galerie/maxi/00505/505159-francais-eglise-saint-bernard-de-la-chapelle-paris.jpg"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 hover:text-amber-300"
                    >
                        Monumentum ↗
                    </a>
                </figcaption>
            </figure>

            {/* HISTORIQUE */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 text-slate-300 text-sm leading-relaxed">
                <h2 className="text-xl font-serif font-bold text-amber-400">Historique de l&apos;édifice</h2>
                <p>
                    Construite au XIXᵉ siècle dans un style néo-gothique au cœur du quartier de la Goutte d&apos;Or (Paris 18ᵉ), l&apos;Église Saint-Bernard a toujours été un point d&apos;ancrage spirituel et social majeur du quartier.
                </p>
                <p>
                    En août 1996, elle devient un symbole international du droit d&apos;asile et de la dignité humaine lors de l&apos;occupation par les 300 personnes sans-papiers, soutenues par le Père Henri Coindé et de nombreuses personnalités.
                </p>
            </div>
        </main>
    );
}