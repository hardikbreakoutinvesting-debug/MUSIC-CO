/**
 * Showroom categories and their art direction.
 *
 * PHOTOGRAPHY: set `image` to a file in /public/showroom/ (e.g. '/showroom/pianos.jpg').
 * Until then an art-directed placeholder is rendered from `light` + `silhouette`,
 * clearly tagged as a placeholder. `brief` is the shot brief for the photographer
 * so every category is lit as its own scene while sharing the night-showroom mood.
 */

/** Lighting setup — drives the placeholder render and the image grade. */
export type LightSetup =
  | 'top-back' // single overhead beam from behind, glowing wall, reflective floor
  | 'raking-right' // low hard side light grazing across the surface
  | 'overhead' // tight top-down pool, deep surrounding shadow
  | 'window' // tall soft side source, long falloff across the room
  | 'rim'; // twin back rims, subject in silhouette with edge highlights

export type Silhouette = 'piano' | 'grand' | 'synth' | 'guitar' | 'drums' | 'wind' | 'strings' | 'studio' | 'accessories';

/** How the image is treated in its layout slot. */
export type Treatment = 'cinema' | 'grade' | 'clean' | 'low-key';

export type Category = {
  slug: string;
  name: string;
  kicker: string;
  blurb: string;
  image: string | null;
  /** CSS object-position — keeps the instrument framed when cropped responsively. */
  focal: string;
  light: LightSetup;
  silhouette: Silhouette;
  treatment: Treatment;
  brief: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: 'guitars',
    name: 'Guitars',
    kicker: 'Electric, acoustic, bass',
    blurb: 'You have already met the Meridian. Meet the rest of the family.',
    image: null,
    focal: '50% 50%',
    light: 'rim',
    silhouette: 'guitar',
    treatment: 'cinema',
    brief: 'Guitar on a floor stand, 50mm, slight low angle. Rim lights from behind both sides; one soft key on the lacquer.',
  },
  {
    slug: 'pianos',
    name: 'Pianos',
    kicker: 'Uprights & grands',
    blurb: 'Hand-voiced hammers, spruce soundboards, and a finish deep enough to get lost in.',
    image: null,
    focal: '50% 55%',
    light: 'top-back',
    silhouette: 'grand',
    treatment: 'cinema',
    brief: 'Front-on, 50mm at piano height. One overhead blue beam from behind, haze in the room, gloss floor reflection. Low key.',
  },
  {
    slug: 'keyboards',
    name: 'Keyboards & Synths',
    kicker: 'Stage & studio',
    blurb: 'Weighted actions and analogue voices, built for the long set and the late session.',
    image: null,
    focal: '40% 60%',
    light: 'raking-right',
    silhouette: 'synth',
    treatment: 'grade',
    brief: '3/4 from the left, 85mm, low angle. Hard raking light from camera-right skims the keys and knobs; background falls to navy.',
  },
  {
    slug: 'drums',
    name: 'Drums & Percussion',
    kicker: 'Kits, snares, cymbals',
    blurb: 'Steam-bent shells and hand-hammered bronze. Every strike, accounted for.',
    image: null,
    focal: '50% 50%',
    light: 'overhead',
    silhouette: 'drums',
    treatment: 'low-key',
    brief: 'Slightly elevated, 35mm. A tight overhead pool on the kit; cymbals catch specular edges; everything beyond the pool in shadow.',
  },
  {
    slug: 'strings',
    name: 'Strings',
    kicker: 'Violin, viola, cello, bass',
    blurb: 'Tonewoods aged for decades, carved by hand, varnished in thin, patient layers.',
    image: null,
    focal: '55% 45%',
    light: 'window',
    silhouette: 'strings',
    treatment: 'clean',
    brief: 'Instrument upright on a stand, 100mm. Tall soft source camera-left like moonlight through a window; long falloff across the varnish.',
  },
  {
    slug: 'wind',
    name: 'Wind',
    kicker: 'Brass & woodwind',
    blurb: 'Hand-lapped valves and keywork that answers the lightest touch.',
    image: null,
    focal: '50% 50%',
    light: 'rim',
    silhouette: 'wind',
    treatment: 'grade',
    brief: 'Profile, 90mm macro-capable. Twin blue rims from behind outline the bell and keys; front fill barely there.',
  },
  {
    slug: 'studio',
    name: 'Studio',
    kicker: 'Microphones, monitors, interfaces',
    blurb: 'The quiet half of the instrument. Capture exactly what you played.',
    image: null,
    focal: '50% 40%',
    light: 'top-back',
    silhouette: 'studio',
    treatment: 'low-key',
    brief: 'Microphone on stand, 85mm, eye level. Overhead beam behind the capsule with visible haze; grille catches a cool rim.',
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    kicker: 'Cases, cables, care',
    blurb: 'Details made with the same care as the instrument they serve.',
    image: null,
    focal: '50% 50%',
    light: 'raking-right',
    silhouette: 'accessories',
    treatment: 'clean',
    brief: 'Still-life on dark navy felt, 100mm macro. Raking light from the right for leather and metal texture.',
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug)!;
