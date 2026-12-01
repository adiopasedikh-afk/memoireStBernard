'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { JournalCarousel } from '@/app/components/carrousel/JournalCarousel';
import { apiRequest } from '@/app/lib/api';

interface CarouselSlide {
  id: string | number;
  title?: string | null;
  description?: string | null;
  subtitle?: string | null;
  image_url?: string;
  image?: string;
  image_position?: string;
  link_url?: string | null;
  badge?: string;
}

// Photos par défaut reflétant exactement la base de données du backend
const FALLBACK_HERO_SLIDES: CarouselSlide[] = [
  {
    id: "98efa417-587b-4c66-a97a-09cbbad207e5",
    title: "EGLISE SAINT-BERNARD DE LA CHAPELLE(GOUTTE D'OR)",
    description: "UN PATRIMOINE A DOUBLE TITRE : REFUGE ET SOLIDARITE",
    image_url: "/images/carousel/9ebca66a14a4f2c175f6abb0d8b0cb18.jpg",
    link_url: "https://p.monumentum.fr/galerie/maxi/00505/505159-francais-eglise-saint-bernard-de-la-chapelle-paris.jpg",
    image_position: "50% 30%",
    badge: "Patrimoine & Mémoire",
  },
  {
    id: "5e2e9af1-9fbf-4626-9120-aa00989c06a2",
    title: "MADJIGUENE CISSE",
    description: "PORTE PAROLE DE SAINT-BERNARD",
    image_url: "/images/carousel/e004853cef6b4856d12ce8dcb0148066.webp",
    link_url: null,
    image_position: "50% 60%",
    badge: "Porte-Parole",
  },
  {
    id: "e88321d1-6dc0-4368-9274-5fd3018f8ab9",
    title: "Ancien site de pajol",
    description: "Dans l'église, en marge du culte",
    image_url: "/images/carousel/de9b1751c51ab93e7849a787d7c70e4c.png",
    link_url: "https://www.bok.net/pajol/",
    image_position: "50% 30%",
    badge: "Archives Pajol",
  },
  {
    id: "396b02f5-f6bd-4dcf-8693-f3f16e21cf73",
    title: "Maimouna NDIAYE DIOP",
    description: "Fille d'un ex-sanspapiers de St-Bernard",
    image_url: "/images/carousel/d7588525086d600201b8c0dedd21db39.jpg",
    link_url: "https://youandme.cloud",
    image_position: "50% 25%",
    badge: "Photo publiée",
  },
  {
    id: "160bd41e-4e34-4b83-b2de-11d22b7f0218",
    title: "Le désastre",
    description: "L'expulsion",
    image_url: "/images/carousel/48e04a670acd971e379742743062c693.jpg",
    link_url: "http://bok.net/pajol",
    image_position: "50% 25%",
    badge: "23 Août 1996",
  },
  {
    id: "69fcd8bc-67a3-4d99-a494-98d54d276ab8",
    title: "Sénégal- terre de la Teranga(solidarité)",
    description: "Sénégal",
    image_url: "/images/carousel/98fb93963ca29ea1e459356cf86bdf4b.jpg",
    link_url: null,
    image_position: "50% 25%",
    badge: "Terre de Teranga",
  },
  {
    id: "44c9e457-3b6b-473a-a45e-a487a66ae7ee",
    title: "DORO TRAORE",
    description: "PORTE-PAROLE DES SANS PAPIERS DE ST-BERNARD",
    image_url: "/images/carousel/db460485f0d43e1ab8670353fbae0ba8.jpg",
    link_url: null,
    image_position: "50% 30%",
    badge: "Porte-Parole",
  },
  {
    id: "6c7846e8-9ab6-413a-8ef2-9cdf975cd189",
    title: "ABABACAR DIOP",
    description: "PORTE-PAROLE DE ST-BERNARD",
    image_url: "/images/carousel/3b166c85c60b9c32f860deb1361adf9c.jpg",
    link_url: null,
    image_position: "50% 25%",
    badge: "Porte-Parole",
  },
  {
    id: "3b666e4e-15ea-47d9-9581-b9a4befcc12b",
    title: "NDEYE KHADY DIOP",
    description: "Fille d'un ex-sans papiers de St-Bernard",
    image_url: "/images/carousel/e1f9567f1d87011631eabe7ea3f86889.jpg",
    link_url: null,
    image_position: "50% 30%",
    badge: "Témoignage",
  },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [heroSlides, setHeroSlides] = useState<CarouselSlide[]>(FALLBACK_HERO_SLIDES);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadCarousel() {
      try {
        const result = await apiRequest<{ data: CarouselSlide[]; is_paused: boolean }>('/api/carousel-slides');
        if (!cancelled) {
          const slides = result.data.length > 0 ? result.data : FALLBACK_HERO_SLIDES;
          setHeroSlides(slides);
          setCarouselPaused(result.is_paused);
          setCurrentSlide((index) => index % slides.length);
        }
      } catch {
        // Les visuels de secours restent affichés si l'API du carrousel est indisponible.
      }
    }
    void loadCarousel();
    const refresh = window.setInterval(() => void loadCarousel(), 30000);
    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, []);

  useEffect(() => {
    if (heroSlides.length < 2 || carouselPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length, carouselPaused]);

  const activeSlide = heroSlides[currentSlide % heroSlides.length] || FALLBACK_HERO_SLIDES[0];
  const activeSlideImage = activeSlide.image_url || activeSlide.image || '';
  const activeSlideTitle = activeSlide.title || 'Mémoires de Saint-Bernard';
  const activeSlideSubtitle = activeSlide.description || activeSlide.subtitle || '';
  const activeSlideBadge = activeSlide.badge || 'Photo publiée';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500 selection:text-slate-950">

      {/* 1. CARROUSEL PRINCIPAL */}
      <section className="relative w-full h-[58vh] min-h-[360px] max-h-[620px] overflow-hidden bg-slate-900 border-y border-slate-800 sm:h-[62vh] sm:min-h-[420px] sm:max-h-[720px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0 scale-110 bg-cover bg-center opacity-45 blur-2xl"
              style={{
                backgroundImage: `url(${activeSlideImage})`,
              }}
            />
            <div
              role="img"
              aria-label={activeSlideTitle}
              className="absolute inset-0 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${activeSlideImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-slate-950/5" />

            <div className="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col items-start justify-end pb-10 sm:pb-12">
              <motion.span
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-block w-fit px-2.5 py-0.5 text-[10px] font-semibold bg-amber-500/20 text-amber-400 rounded-full border border-amber-500/30 mb-1"
              >
                {activeSlideBadge}
              </motion.span>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="w-fit max-w-[min(100%,42rem)] text-lg sm:text-xl md:text-2xl font-serif font-bold text-white leading-tight mb-1 [text-shadow:0_2px_8px_rgb(0_0_0_/_90%)]"
              >
                {activeSlideTitle}
              </motion.h2>

              {activeSlideSubtitle && (
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mb-2 line-clamp-2 w-fit max-w-[min(100%,36rem)] rounded-md border-l-2 border-amber-400 bg-slate-950/55 px-2.5 py-1 text-xs leading-snug text-white shadow-sm sm:text-sm [text-shadow:0_1px_4px_rgb(0_0_0_/_65%)]"
                >
                  {activeSlideSubtitle}
                </motion.p>
              )}

              <motion.div
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex gap-4"
              >
                <Link
                  href={activeSlide.link_url || '/galerie'}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] hover:bg-amber-400 transition shadow-lg flex items-center gap-2"
                >
                  <span>✨</span> {activeSlide.link_url ? 'Découvrir' : 'Explorer la Galerie des Sans-Papiers'}
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-4 right-6 flex gap-2 z-20">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${idx === currentSlide ? 'w-6 bg-amber-500' : 'w-2 bg-slate-600/80 hover:bg-slate-400'
                }`}
            />
          ))}
        </div>
      </section>

      <JournalCarousel />

    </main>
  );
}