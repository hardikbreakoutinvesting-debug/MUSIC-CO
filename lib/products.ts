import type { LightSetup, Silhouette } from './catalog';
import { PRODUCT_IMAGES } from './productImages';

/**
 * Demo product catalogue. All products are fictional sample models.
 * PHOTOGRAPHY: set `image` (e.g. '/products/nocturne-u1.jpg') to replace the
 * art-directed placeholder.
 */

export type ProductFinish = { name: string; swatch: string };

type RawProduct = {
  id: string;
  category: string;
  sub: string;
  name: string;
  subtitle: string;
  price: number;
  badge?: 'New' | 'Limited' | 'Flagship' | 'Bestseller';
  availability: string;
  description: string;
  finishes: ProductFinish[];
  specs: [string, string][];
  silhouette: Silhouette;
  light: LightSetup;
  image: string | null;
  /** Links to the interactive 3D experience on the home page. */
  has3D?: boolean;
  featured?: number;
};

/* Finish palettes — small product swatches (UI chips). */
const F = {
  ebony: { name: 'Polished Ebony', swatch: 'linear-gradient(140deg,#2b3440,#07090d 55%,#11161d)' },
  walnut: { name: 'Satin Walnut', swatch: 'radial-gradient(circle at 40% 35%,#7a5a42,#2a1d14 75%)' },
  white: { name: 'Polished White', swatch: 'linear-gradient(140deg,#ffffff,#cfd9e2 60%,#a9b6c2)' },
  midnight: { name: 'Midnight Gloss', swatch: 'linear-gradient(140deg,#2b3440,#07090d 55%,#11161d)' },
  abyss: { name: 'Abyss Burst', swatch: 'radial-gradient(circle at 45% 40%,#6d9cc2,#0b1b2b 72%)' },
  ash: { name: 'Smoked Ash', swatch: 'radial-gradient(circle at 45% 40%,#a69a8c,#2a2723 75%)' },
  pearl: { name: 'Arctic Pearl', swatch: 'linear-gradient(140deg,#ffffff,#cfd9e2 60%,#a9b6c2)' },
  natural: { name: 'Natural Spruce', swatch: 'radial-gradient(circle at 45% 40%,#e2c9a2,#8a6a44 80%)' },
  amber: { name: 'Amber Varnish', swatch: 'radial-gradient(circle at 45% 40%,#c98a4a,#4a2310 78%)' },
  lacquer: { name: 'Gold Lacquer', swatch: 'radial-gradient(circle at 40% 35%,#e8cf9a,#8f6d34 75%)' },
  silver: { name: 'Silver Plate', swatch: 'radial-gradient(circle at 40% 35%,#ffffff,#8d99a5 75%)' },
  black: { name: 'Black Nickel', swatch: 'radial-gradient(circle at 40% 35%,#59616b,#0c0f13 75%)' },
  graphite: { name: 'Graphite', swatch: 'radial-gradient(circle at 40% 35%,#58626e,#151a20 75%)' },
  navy: { name: 'Night Blue', swatch: 'radial-gradient(circle at 40% 35%,#4a83a8,#0b1b2b 75%)' },
  bronze: { name: 'Raw Bronze', swatch: 'radial-gradient(circle at 40% 35%,#d1b27c,#5e4523 75%)' },
};

const IN_STOCK = 'In stock · ships in 2–4 days';
const MADE = (w: number) => `Made to order · ${w} weeks`;

const RAW: RawProduct[] = [
  /* ------------------------------- Guitars ------------------------------- */
  {
    id: 'meridian-s1', category: 'guitars', sub: 'Electric', name: 'Meridian S-1', subtitle: 'Handcrafted solid-body electric',
    price: 239900, badge: 'Flagship', availability: IN_STOCK, has3D: true, featured: 1,
    description: 'Chambered swamp-ash body under eleven coats of hand-polished lacquer, a quartersawn roasted maple neck and our own SN-90 humbuckers. Built to disappear in your hands — and to be heard.',
    finishes: [F.midnight, F.abyss, F.ash, F.pearl],
    specs: [['Body', 'Chambered swamp ash'], ['Neck', 'Roasted maple, modern C'], ['Fretboard', 'Ebony, 22 stainless frets'], ['Pickups', 'SN-90 humbuckers'], ['Scale', '25.5" / 648 mm'], ['Weight', '3.2 kg']],
    silhouette: 'guitar', light: 'top-back', image: null,
  },
  {
    id: 'meridian-t2', category: 'guitars', sub: 'Electric', name: 'Meridian T-2', subtitle: 'Single-cut electric, P-90 voiced',
    price: 206900, badge: 'New', availability: IN_STOCK,
    description: 'A carved single-cut with a pair of hand-wound P-90s. Raw, vocal and quick — the Meridian’s louder sibling.',
    finishes: [F.midnight, F.ash, F.pearl],
    specs: [['Body', 'Mahogany, carved maple top'], ['Neck', 'Mahogany, rounded D'], ['Fretboard', 'Rosewood, 22 frets'], ['Pickups', 'SP-90 single coils'], ['Scale', '24.75" / 629 mm'], ['Weight', '3.6 kg']],
    silhouette: 'guitar', light: 'rim', image: null,
  },
  {
    id: 'meridian-jr', category: 'guitars', sub: 'Electric', name: 'Meridian Jr.', subtitle: 'One pickup. No compromises.',
    price: 123900, availability: IN_STOCK,
    description: 'Everything you need and nothing you don’t: a slab body, one bridge humbucker and a volume knob.',
    finishes: [F.midnight, F.abyss],
    specs: [['Body', 'Swamp ash slab'], ['Neck', 'Maple, slim C'], ['Fretboard', 'Maple, 22 frets'], ['Pickups', 'SN-90 bridge'], ['Scale', '25.5" / 648 mm'], ['Weight', '2.9 kg']],
    silhouette: 'guitar', light: 'raking-right', image: null,
  },
  {
    id: 'cascade-a1', category: 'guitars', sub: 'Acoustic', name: 'Cascade A-1', subtitle: 'Dreadnought, solid spruce & walnut',
    price: 164900, availability: IN_STOCK,
    description: 'Solid Sitka spruce over figured walnut back and sides. Big, warm and focused, with a neck that feels broken-in from day one.',
    finishes: [F.natural, F.walnut],
    specs: [['Top', 'Solid Sitka spruce'], ['Back & sides', 'Solid walnut'], ['Neck', 'Mahogany'], ['Fretboard', 'Ebony, 20 frets'], ['Scale', '25.4" / 645 mm'], ['Finish', 'Thin satin lacquer']],
    silhouette: 'guitar', light: 'window', image: null,
  },
  {
    id: 'cascade-a3', category: 'guitars', sub: 'Acoustic', name: 'Cascade A-3', subtitle: 'Grand auditorium with cutaway',
    price: 222900, badge: 'Limited', availability: MADE(6),
    description: 'Torrefied spruce top, rosewood body and a soft cutaway. Balanced from the lowest strum to the twelfth-fret harmonics.',
    finishes: [F.natural, F.ebony],
    specs: [['Top', 'Torrefied Adirondack spruce'], ['Back & sides', 'Indian rosewood'], ['Neck', 'Mahogany'], ['Electronics', 'Air under-saddle'], ['Scale', '25.4" / 645 mm'], ['Finish', 'Gloss nitro']],
    silhouette: 'guitar', light: 'top-back', image: null,
  },
  {
    id: 'undertow-b4', category: 'guitars', sub: 'Bass', name: 'Undertow B-4', subtitle: 'Four-string bass, active/passive',
    price: 189900, availability: IN_STOCK,
    description: 'A lightweight ash body, a five-piece neck and an onboard preamp you can switch off for pure passive tone.',
    finishes: [F.midnight, F.abyss, F.ash],
    specs: [['Body', 'Swamp ash'], ['Neck', '5-piece maple/wenge'], ['Pickups', 'UB-J pair'], ['Preamp', '3-band, passive switch'], ['Scale', '34" / 864 mm'], ['Weight', '3.7 kg']],
    silhouette: 'guitar', light: 'rim', image: null,
  },

  /* -------------------------------- Pianos ------------------------------- */
  {
    id: 'nocturne-u1', category: 'pianos', sub: 'Upright', name: 'Nocturne U1', subtitle: '121 cm acoustic upright',
    price: 655900, badge: 'Bestseller', availability: IN_STOCK, featured: 2,
    description: 'Our most-loved upright. A solid spruce soundboard, hand-voiced felt hammers and a polished finish deep enough to get lost in.',
    finishes: [F.ebony, F.walnut, F.white],
    specs: [['Height', '121 cm'], ['Soundboard', 'Solid spruce'], ['Action', 'Precision upright'], ['Hammers', 'Hand-voiced wool felt'], ['Pedals', '3 (soft, practice, sustain)'], ['Weight', '228 kg']],
    silhouette: 'piano', light: 'top-back', image: null,
  },
  {
    id: 'nocturne-u3', category: 'pianos', sub: 'Upright', name: 'Nocturne U3', subtitle: '131 cm professional upright',
    price: 945900, availability: MADE(8),
    description: 'Taller strings, a larger soundboard and a grand-like bass. The upright for players who outgrew uprights.',
    finishes: [F.ebony, F.walnut],
    specs: [['Height', '131 cm'], ['Soundboard', 'Solid spruce, tapered'], ['Action', 'Precision Pro'], ['Hammers', 'Hand-voiced wool felt'], ['Pedals', '3 (soft, practice, sustain)'], ['Weight', '252 kg']],
    silhouette: 'piano', light: 'overhead', image: null,
  },
  {
    id: 'aria-g2', category: 'pianos', sub: 'Grand', name: 'Aria G2', subtitle: '167 cm baby grand',
    price: 2057900, badge: 'New', availability: MADE(12),
    description: 'A baby grand with the voice of something much larger. Fits a living room; fills a recital hall.',
    finishes: [F.ebony, F.white],
    specs: [['Length', '167 cm'], ['Rim', 'Hard maple, continuous'], ['Action', 'Grand Precision'], ['Soundboard', 'Solid spruce, crowned'], ['Pedals', '3 (una corda, sostenuto, damper)'], ['Weight', '310 kg']],
    silhouette: 'grand', light: 'window', image: null,
  },
  {
    id: 'aria-g5', category: 'pianos', sub: 'Grand', name: 'Aria G5', subtitle: '212 cm studio grand',
    price: 3195900, badge: 'Flagship', availability: MADE(16),
    description: 'Built for studios and stages. Long bass strings, a responsive grand action and a tone that records beautifully.',
    finishes: [F.ebony],
    specs: [['Length', '212 cm'], ['Rim', 'Hard maple, continuous'], ['Action', 'Grand Precision'], ['Soundboard', 'Solid spruce, crowned'], ['Pedals', '3 (una corda, sostenuto, damper)'], ['Weight', '395 kg']],
    silhouette: 'grand', light: 'rim', image: null,
  },
  {
    id: 'lumen-dp9', category: 'pianos', sub: 'Digital', name: 'Lumen DP-9', subtitle: 'Digital upright, wooden-key action',
    price: 181900, availability: IN_STOCK,
    description: 'Sampled from our own concert grand, with wooden keys and escapement. Headphone practice at 2am, grand piano feel.',
    finishes: [F.ebony, F.white],
    specs: [['Keys', '88 wooden, escapement'], ['Sound', 'Aria G5 multi-sampled'], ['Polyphony', '256 notes'], ['Speakers', '4 × 40 W'], ['Connectivity', 'USB-MIDI, Bluetooth audio'], ['Weight', '58 kg']],
    silhouette: 'piano', light: 'raking-right', image: null,
  },
  {
    id: 'lumen-dp5', category: 'pianos', sub: 'Digital', name: 'Lumen DP-5', subtitle: 'Compact digital piano',
    price: 106900, availability: IN_STOCK,
    description: 'A slim digital piano with a graded hammer action — the honest way to start.',
    finishes: [F.ebony, F.white],
    specs: [['Keys', '88 graded hammer'], ['Sound', 'Aria G5 sampled'], ['Polyphony', '192 notes'], ['Speakers', '2 × 20 W'], ['Connectivity', 'USB-MIDI'], ['Weight', '38 kg']],
    silhouette: 'piano', light: 'top-back', image: null,
  },

  /* ------------------------------ Keyboards ------------------------------ */
  {
    id: 'polaris-8', category: 'keyboards', sub: 'Synthesizers', name: 'Polaris 8', subtitle: '8-voice analogue polysynth',
    price: 289900, badge: 'Flagship', availability: IN_STOCK, featured: 3,
    description: 'Eight discrete analogue voices, two oscillators each, and a ladder filter that sings. A knob for everything that matters.',
    finishes: [F.graphite, F.navy],
    specs: [['Voices', '8 analogue'], ['Oscillators', '2 VCO + noise per voice'], ['Filter', '4-pole ladder'], ['Keys', '61, velocity & aftertouch'], ['Effects', 'Stereo chorus, delay, reverb'], ['Weight', '12 kg']],
    silhouette: 'synth', light: 'raking-right', image: null,
  },
  {
    id: 'tide-mono', category: 'keyboards', sub: 'Synthesizers', name: 'Tide Mono', subtitle: 'Monophonic bass & lead synth',
    price: 73900, availability: IN_STOCK,
    description: 'One voice, three oscillators and a sequencer you’ll lose evenings to.',
    finishes: [F.graphite],
    specs: [['Voices', '1 analogue'], ['Oscillators', '3 VCO'], ['Filter', '2-pole state-variable'], ['Keys', '37, velocity'], ['Sequencer', '64 steps'], ['Weight', '4.2 kg']],
    silhouette: 'synth', light: 'overhead', image: null,
  },
  {
    id: 'halo-fm', category: 'keyboards', sub: 'Synthesizers', name: 'Halo FM', subtitle: 'Desktop FM synthesizer',
    price: 56900, badge: 'New', availability: IN_STOCK,
    description: 'Six-operator FM, reimagined with a screen that finally makes sense of it.',
    finishes: [F.graphite, F.navy],
    specs: [['Engine', '6-operator FM'], ['Polyphony', '16 voices'], ['Format', 'Desktop / Eurorack'], ['Display', '2.4" OLED'], ['I/O', 'USB-C, MIDI, stereo out'], ['Weight', '1.4 kg']],
    silhouette: 'synth', light: 'top-back', image: null,
  },
  {
    id: 'stage-88', category: 'keyboards', sub: 'Stage pianos', name: 'Stage 88', subtitle: 'Weighted stage piano',
    price: 156900, availability: IN_STOCK,
    description: 'Grand piano, electric piano and organ engines in one road-ready chassis. Plays like an acoustic, packs like a keyboard.',
    finishes: [F.graphite],
    specs: [['Keys', '88 hammer action'], ['Engines', 'Piano, EP, organ, synth'], ['Polyphony', '256 notes'], ['Outputs', 'Balanced XLR & TRS'], ['Controls', 'Drawbars & 4 knobs'], ['Weight', '16 kg']],
    silhouette: 'synth', light: 'rim', image: null,
  },
  {
    id: 'orbit-61', category: 'keyboards', sub: 'Controllers', name: 'Orbit 61', subtitle: 'MIDI controller keyboard',
    price: 40900, availability: IN_STOCK,
    description: 'Semi-weighted keys, sixteen pads and deep DAW integration.',
    finishes: [F.graphite, F.navy],
    specs: [['Keys', '61 semi-weighted, aftertouch'], ['Pads', '16 RGB, velocity'], ['Controls', '8 encoders, 9 faders'], ['Connectivity', 'USB-C, MIDI out'], ['Power', 'USB bus'], ['Weight', '5.8 kg']],
    silhouette: 'synth', light: 'window', image: null,
  },
  {
    id: 'drift-49', category: 'keyboards', sub: 'Controllers', name: 'Drift 49', subtitle: 'Compact controller',
    price: 23900, availability: IN_STOCK,
    description: 'Small enough for a backpack, good enough for the studio.',
    finishes: [F.graphite],
    specs: [['Keys', '49 velocity'], ['Pads', '8'], ['Controls', '8 encoders'], ['Connectivity', 'USB-C'], ['Power', 'USB bus'], ['Weight', '2.6 kg']],
    silhouette: 'synth', light: 'raking-right', image: null,
  },

  /* -------------------------------- Drums -------------------------------- */
  {
    id: 'tempest-5', category: 'drums', sub: 'Kits', name: 'Tempest 5-Piece', subtitle: 'Steam-bent maple shell pack',
    price: 272900, badge: 'Flagship', availability: MADE(6), featured: 4,
    description: 'Single-ply steam-bent maple shells with reinforcement rings. Open, musical and loud only when you ask.',
    finishes: [F.midnight, F.walnut, F.pearl],
    specs: [['Shells', 'Steam-bent maple, 6 mm'], ['Sizes', '22", 10", 12", 16", 14" snare'], ['Hardware', 'Low-mass lugs'], ['Hoops', 'Die-cast'], ['Heads', 'Coated / clear'], ['Hardware pack', 'Not included']],
    silhouette: 'drums', light: 'overhead', image: null,
  },
  {
    id: 'tempest-4', category: 'drums', sub: 'Kits', name: 'Tempest Bop', subtitle: '4-piece jazz kit',
    price: 206900, availability: IN_STOCK,
    description: 'An 18" kick and small toms tuned high — the sound of late-night trios.',
    finishes: [F.midnight, F.walnut],
    specs: [['Shells', 'Steam-bent maple, 6 mm'], ['Sizes', '18", 12", 14", 14" snare'], ['Hardware', 'Low-mass lugs'], ['Hoops', 'Wood (kick)'], ['Heads', 'Coated'], ['Hardware pack', 'Not included']],
    silhouette: 'drums', light: 'top-back', image: null,
  },
  {
    id: 'forge-snare', category: 'drums', sub: 'Snares', name: 'Forge 14 × 6.5', subtitle: 'Seamless steel snare',
    price: 56900, badge: 'New', availability: IN_STOCK,
    description: 'Seamless rolled steel with a black-nickel finish. Crack on top, body underneath.',
    finishes: [F.black, F.silver],
    specs: [['Shell', 'Seamless steel'], ['Size', '14" × 6.5"'], ['Strainer', 'Glide'], ['Wires', '20-strand'], ['Hoops', 'Die-cast'], ['Weight', '4.9 kg']],
    silhouette: 'drums', light: 'raking-right', image: null,
  },
  {
    id: 'ember-ride', category: 'drums', sub: 'Cymbals', name: 'Ember 21" Ride', subtitle: 'Hand-hammered B20 bronze',
    price: 42900, availability: IN_STOCK,
    description: 'Dark, dry stick definition with a wash that blooms when you dig in. Every one hammered by hand.',
    finishes: [F.bronze],
    specs: [['Alloy', 'B20 bronze'], ['Size', '21"'], ['Weight class', 'Medium-thin'], ['Finish', 'Raw, hand-hammered'], ['Character', 'Dark, dry'], ['Origin', 'Hand-made']],
    silhouette: 'drums', light: 'rim', image: null,
  },
  {
    id: 'ember-hats', category: 'drums', sub: 'Cymbals', name: 'Ember 14" Hi-Hats', subtitle: 'Hand-hammered B20 pair',
    price: 36900, availability: IN_STOCK,
    description: 'A crisp chick and a soft, breathy open sound.',
    finishes: [F.bronze],
    specs: [['Alloy', 'B20 bronze'], ['Size', '14" pair'], ['Weight class', 'Medium'], ['Finish', 'Raw, hand-hammered'], ['Character', 'Warm, crisp'], ['Origin', 'Hand-made']],
    silhouette: 'drums', light: 'window', image: null,
  },
  {
    id: 'noir-cajon', category: 'drums', sub: 'Percussion', name: 'Noir Cajón', subtitle: 'Birch cajón with adjustable snare',
    price: 23900, availability: IN_STOCK,
    description: 'Deep bass, a crisp adjustable snare and a playing surface that feels good under bare hands.',
    finishes: [F.midnight, F.natural],
    specs: [['Body', 'Baltic birch'], ['Face', 'Thin-ply birch'], ['Snare', 'Adjustable wires'], ['Size', '30 × 30 × 48 cm'], ['Seat', 'Rubber top'], ['Weight', '5.4 kg']],
    silhouette: 'drums', light: 'overhead', image: null,
  },

  /* ------------------------------- Strings ------------------------------- */
  {
    id: 'atelier-violin', category: 'strings', sub: 'Violin', name: 'Atelier Violin', subtitle: '4/4, hand-carved',
    price: 153900, badge: 'Bestseller', availability: IN_STOCK, featured: 5,
    description: 'Aged spruce and flamed maple, carved and graduated by hand, finished in thin oil varnish.',
    finishes: [F.amber, F.natural],
    specs: [['Size', '4/4'], ['Top', 'Aged spruce'], ['Back', 'Flamed maple, one-piece'], ['Fittings', 'Ebony'], ['Varnish', 'Hand-applied oil'], ['Setup', 'Luthier setup included']],
    silhouette: 'strings', light: 'window', image: null,
  },
  {
    id: 'maestro-violin', category: 'strings', sub: 'Violin', name: 'Maestro Violin', subtitle: 'Master-grade, Stradivari model',
    price: 464900, badge: 'Limited', availability: MADE(10),
    description: 'Made start to finish by a single maker in our atelier. Tonewood aged for over twenty years.',
    finishes: [F.amber],
    specs: [['Size', '4/4'], ['Top', 'Alpine spruce, 20+ years aged'], ['Back', 'Bosnian maple, two-piece'], ['Fittings', 'Boxwood'], ['Varnish', 'Hand-applied oil'], ['Certificate', 'Maker-signed']],
    silhouette: 'strings', light: 'top-back', image: null,
  },
  {
    id: 'atelier-viola', category: 'strings', sub: 'Viola', name: 'Atelier Viola', subtitle: '16", hand-carved',
    price: 189900, availability: IN_STOCK,
    description: 'A dark, round C-string and a voice that carries through an orchestra without forcing.',
    finishes: [F.amber],
    specs: [['Size', '16" / 406 mm'], ['Top', 'Aged spruce'], ['Back', 'Flamed maple'], ['Fittings', 'Ebony'], ['Varnish', 'Hand-applied oil'], ['Setup', 'Luthier setup included']],
    silhouette: 'strings', light: 'rim', image: null,
  },
  {
    id: 'atelier-cello', category: 'strings', sub: 'Cello', name: 'Atelier Cello', subtitle: '4/4, hand-carved',
    price: 406900, availability: MADE(8),
    description: 'Deep, even and quick to respond. Supplied with an adjustable endpin and a padded case.',
    finishes: [F.amber, F.walnut],
    specs: [['Size', '4/4'], ['Top', 'Aged spruce'], ['Back', 'Flamed maple'], ['Fittings', 'Ebony'], ['Endpin', 'Carbon, adjustable'], ['Case', 'Padded, included']],
    silhouette: 'strings', light: 'window', image: null,
  },
  {
    id: 'atelier-bass', category: 'strings', sub: 'Double bass', name: 'Atelier Double Bass', subtitle: '3/4, carved top',
    price: 613900, availability: MADE(14),
    description: 'A carved spruce top over laminated back and sides — the stability of a hybrid with the voice of a carved bass.',
    finishes: [F.amber, F.walnut],
    specs: [['Size', '3/4'], ['Top', 'Carved spruce'], ['Back & sides', 'Laminated maple'], ['Fittings', 'Ebony'], ['Adjusters', 'Bridge height wheels'], ['Weight', '10.5 kg']],
    silhouette: 'strings', light: 'overhead', image: null,
  },
  {
    id: 'carbon-bow', category: 'strings', sub: 'Bows', name: 'Carbon Violin Bow', subtitle: 'Braided carbon, ebony frog',
    price: 27900, availability: IN_STOCK,
    description: 'The balance of fine pernambuco, the stability of carbon.',
    finishes: [F.black],
    specs: [['Stick', 'Braided carbon'], ['Frog', 'Ebony, silver mounted'], ['Hair', 'Natural horsehair'], ['Weight', '60 g'], ['Size', '4/4'], ['Balance', 'Pernambuco-like']],
    silhouette: 'strings', light: 'raking-right', image: null,
  },

  /* --------------------------------- Wind -------------------------------- */
  {
    id: 'velvet-alto', category: 'wind', sub: 'Saxophone', name: 'Velvet Alto', subtitle: 'Professional alto saxophone',
    price: 206900, badge: 'Bestseller', availability: IN_STOCK, featured: 6,
    description: 'Hand-hammered bell, rolled tone holes and keywork that answers the lightest touch.',
    finishes: [F.lacquer, F.black, F.silver],
    specs: [['Key', 'E♭'], ['Body', 'Brass, hand-hammered bell'], ['Tone holes', 'Rolled'], ['Pads', 'Leather, metal resonators'], ['Neck', 'Two necks included'], ['Case', 'Hardshell, included']],
    silhouette: 'wind', light: 'rim', image: null,
  },
  {
    id: 'velvet-tenor', category: 'wind', sub: 'Saxophone', name: 'Velvet Tenor', subtitle: 'Professional tenor saxophone',
    price: 264900, availability: MADE(4),
    description: 'Big, dark and flexible — from ballads to the back of the club.',
    finishes: [F.lacquer, F.black],
    specs: [['Key', 'B♭'], ['Body', 'Brass, hand-hammered bell'], ['Tone holes', 'Rolled'], ['Pads', 'Leather, metal resonators'], ['Neck', 'Two necks included'], ['Case', 'Hardshell, included']],
    silhouette: 'wind', light: 'top-back', image: null,
  },
  {
    id: 'aurora-trumpet', category: 'wind', sub: 'Brass', name: 'Aurora Trumpet', subtitle: 'B♭ trumpet, hand-lapped valves',
    price: 114900, badge: 'New', availability: IN_STOCK,
    description: 'Hand-lapped monel valves and a one-piece bell. Bright when you push it, sweet when you don’t.',
    finishes: [F.lacquer, F.silver],
    specs: [['Key', 'B♭'], ['Bore', '.460" ML'], ['Bell', '4.8", one-piece'], ['Valves', 'Hand-lapped monel'], ['Mouthpiece', '3C included'], ['Case', 'Hardshell, included']],
    silhouette: 'wind', light: 'raking-right', image: null,
  },
  {
    id: 'aurora-flugel', category: 'wind', sub: 'Brass', name: 'Aurora Flugelhorn', subtitle: 'B♭ flugelhorn',
    price: 139900, availability: IN_STOCK,
    description: 'Dark, round and lyrical, with a third-valve trigger for perfect intonation.',
    finishes: [F.lacquer, F.silver],
    specs: [['Key', 'B♭'], ['Bore', '.413"'], ['Bell', '6.3"'], ['Valves', 'Hand-lapped monel'], ['Trigger', '3rd valve'], ['Case', 'Hardshell, included']],
    silhouette: 'wind', light: 'window', image: null,
  },
  {
    id: 'solstice-flute', category: 'wind', sub: 'Woodwind', name: 'Solstice Flute', subtitle: 'Solid silver headjoint',
    price: 81900, availability: IN_STOCK,
    description: 'A hand-cut solid silver headjoint on a plated body. Quick response, clear and centred.',
    finishes: [F.silver],
    specs: [['Headjoint', 'Solid silver, hand-cut'], ['Body', 'Silver plated'], ['Mechanism', 'Open-hole, offset G'], ['Footjoint', 'B'], ['Pads', 'Straubinger-style'], ['Case', 'Included']],
    silhouette: 'wind', light: 'overhead', image: null,
  },
  {
    id: 'grenadilla-clarinet', category: 'wind', sub: 'Woodwind', name: 'Grenadilla Clarinet', subtitle: 'B♭ professional clarinet',
    price: 106900, availability: IN_STOCK,
    description: 'Seasoned grenadilla, hand-finished bore and silver-plated keys.',
    finishes: [F.black],
    specs: [['Key', 'B♭'], ['Body', 'Grenadilla'], ['Keys', 'Silver plated'], ['Barrels', '65 & 66 mm'], ['Pads', 'Leather'], ['Case', 'Included']],
    silhouette: 'wind', light: 'rim', image: null,
  },

  /* -------------------------------- Studio ------------------------------- */
  {
    id: 'capsule-one', category: 'studio', sub: 'Microphones', name: 'Capsule One', subtitle: 'Large-diaphragm condenser',
    price: 65900, badge: 'Bestseller', availability: IN_STOCK, featured: 7,
    description: 'A transformer-balanced condenser with a gentle presence lift. Vocals, guitars, room — it does them all.',
    finishes: [F.graphite, F.silver],
    specs: [['Type', 'Condenser, 1" capsule'], ['Patterns', 'Cardioid, omni, figure-8'], ['Output', 'Transformer balanced'], ['Self-noise', '7 dB-A'], ['Max SPL', '138 dB'], ['Includes', 'Shock mount, case']],
    silhouette: 'studio', light: 'top-back', image: null,
  },
  {
    id: 'capsule-r', category: 'studio', sub: 'Microphones', name: 'Capsule R', subtitle: 'Active ribbon microphone',
    price: 81900, badge: 'New', availability: IN_STOCK,
    description: 'Velvet highs and the natural figure-8 of a ribbon, with enough output for any preamp.',
    finishes: [F.graphite],
    specs: [['Type', 'Active ribbon'], ['Pattern', 'Figure-8'], ['Ribbon', '2.5 µm aluminium'], ['Output', 'Active, phantom powered'], ['Max SPL', '135 dB'], ['Includes', 'Shock mount, case']],
    silhouette: 'studio', light: 'rim', image: null,
  },
  {
    id: 'horizon-m5', category: 'studio', sub: 'Monitors', name: 'Horizon M5', subtitle: 'Active studio monitors (pair)',
    price: 73900, availability: IN_STOCK,
    description: 'Honest, detailed nearfields with room correction you’ll actually use.',
    finishes: [F.graphite, F.pearl],
    specs: [['Woofer', '5"'], ['Tweeter', '1" silk dome'], ['Power', '2 × 50 W per side'], ['Response', '48 Hz – 22 kHz'], ['Inputs', 'XLR, TRS'], ['Sold as', 'Pair']],
    silhouette: 'studio', light: 'raking-right', image: null,
  },
  {
    id: 'horizon-m8', category: 'studio', sub: 'Monitors', name: 'Horizon M8', subtitle: 'Active studio monitors (pair)',
    price: 123900, availability: IN_STOCK,
    description: 'More low end, more headroom, the same honesty.',
    finishes: [F.graphite],
    specs: [['Woofer', '8"'], ['Tweeter', '1" silk dome'], ['Power', '2 × 100 W per side'], ['Response', '36 Hz – 22 kHz'], ['Inputs', 'XLR, TRS'], ['Sold as', 'Pair']],
    silhouette: 'studio', light: 'overhead', image: null,
  },
  {
    id: 'bridge-2', category: 'studio', sub: 'Interfaces', name: 'Bridge 2', subtitle: '2-in / 2-out USB audio interface',
    price: 23900, availability: IN_STOCK,
    description: 'Two clean preamps, zero-latency monitoring and a big, satisfying volume knob.',
    finishes: [F.graphite, F.navy],
    specs: [['Inputs', '2 mic/line/inst'], ['Outputs', '2 line, 1 headphone'], ['Resolution', '24-bit / 192 kHz'], ['Connection', 'USB-C'], ['Power', 'USB bus'], ['Includes', 'Recording software']],
    silhouette: 'studio', light: 'window', image: null,
  },
  {
    id: 'bridge-8', category: 'studio', sub: 'Interfaces', name: 'Bridge 8', subtitle: '8-in / 8-out audio interface',
    price: 73900, availability: IN_STOCK,
    description: 'Eight preamps and ADAT expansion for recording full bands.',
    finishes: [F.graphite],
    specs: [['Inputs', '8 mic/line, 2 inst'], ['Outputs', '8 line, 2 headphone'], ['Resolution', '24-bit / 192 kHz'], ['Expansion', 'ADAT in/out'], ['Connection', 'USB-C'], ['Format', '1U rack']],
    silhouette: 'studio', light: 'top-back', image: null,
  },

  /* ----------------------------- Accessories ----------------------------- */
  {
    id: 'monitor-headphones', category: 'accessories', sub: 'Headphones', name: 'Monitor Headphones', subtitle: 'Closed-back studio headphones',
    price: 20900, badge: 'Bestseller', availability: IN_STOCK, featured: 8,
    description: 'Flat, detailed and comfortable for twelve-hour sessions.',
    finishes: [F.graphite, F.navy],
    specs: [['Type', 'Closed-back, over-ear'], ['Drivers', '45 mm'], ['Impedance', '38 Ω'], ['Response', '5 Hz – 40 kHz'], ['Cable', 'Detachable, 3 m'], ['Weight', '285 g']],
    silhouette: 'accessories', light: 'raking-right', image: null,
  },
  {
    id: 'voyager-case', category: 'accessories', sub: 'Cases', name: 'Voyager Hardshell Case', subtitle: 'For Meridian & most solid-body electrics',
    price: 23900, availability: IN_STOCK,
    description: 'A plywood shell wrapped in navy leather, plush-lined and humidity-buffered.',
    finishes: [F.navy, F.black],
    specs: [['Shell', '5-ply wood'], ['Covering', 'Leather-look vinyl'], ['Lining', 'Plush'], ['Latches', '4, one lockable'], ['Fits', 'Solid-body electrics'], ['Weight', '4.1 kg']],
    silhouette: 'accessories', light: 'overhead', image: null,
  },
  {
    id: 'nomad-gig-bag', category: 'accessories', sub: 'Cases', name: 'Nomad Gig Bag', subtitle: 'Padded electric guitar bag',
    price: 11900, availability: IN_STOCK,
    description: '25 mm padding, backpack straps and a pocket for everything else.',
    finishes: [F.navy, F.black],
    specs: [['Padding', '25 mm'], ['Shell', 'Water-resistant nylon'], ['Straps', 'Backpack, padded'], ['Pockets', '2 external'], ['Fits', 'Electric guitars'], ['Weight', '1.6 kg']],
    silhouette: 'accessories', light: 'window', image: null,
  },
  {
    id: 'braided-cable', category: 'accessories', sub: 'Cables', name: 'Braided Instrument Cable', subtitle: '3 m, straight to angled',
    price: 3199, availability: IN_STOCK,
    description: 'Low-capacitance copper with gold contacts and a lifetime warranty.',
    finishes: [F.navy, F.black],
    specs: [['Length', '3 m'], ['Conductor', 'Oxygen-free copper'], ['Plugs', 'Gold, straight/angled'], ['Jacket', 'Braided'], ['Capacitance', 'Low'], ['Warranty', 'Lifetime']],
    silhouette: 'accessories', light: 'rim', image: null,
  },
  {
    id: 'atelier-stand', category: 'accessories', sub: 'Stands', name: 'Atelier Guitar Stand', subtitle: 'Walnut & steel',
    price: 7399, availability: IN_STOCK,
    description: 'A stand good-looking enough to leave in the living room.',
    finishes: [F.walnut, F.black],
    specs: [['Frame', 'Powder-coated steel'], ['Cradle', 'Solid walnut'], ['Padding', 'Lacquer-safe'], ['Fits', 'Electric & acoustic'], ['Folds', 'Yes'], ['Weight', '1.9 kg']],
    silhouette: 'accessories', light: 'top-back', image: null,
  },
  {
    id: 'care-kit', category: 'accessories', sub: 'Picks', name: 'Session Pick Set', subtitle: 'Tin of 18 celluloid picks, mixed gauges',
    price: 899, availability: IN_STOCK,
    description: 'Eighteen hand-bevelled celluloid picks in six gauges, from a flexible strummer to a firm lead pick, in a pocket tin.',
    finishes: [F.pearl, F.black],
    specs: [['Quantity', '18 picks'], ['Gauges', '0.46 – 1.14 mm'], ['Material', 'Celluloid'], ['Edge', 'Hand-bevelled'], ['Case', 'Pocket tin'], ['Weight', '40 g']],
    silhouette: 'accessories', light: 'raking-right', image: null,
  },
];

export type Product = RawProduct & {
  /** List price before discount (only on discounted items). */
  mrp?: number;
  /** Percentage off MRP, rounded. */
  off?: number;
  /** SAMPLE rating data for the demo — replace with real review data. */
  rating: number;
  reviews: number;
  inStock: boolean;
};

/** Small deterministic hash so the demo data is stable between builds. */
const hash = (str: string) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};
const DISCOUNTS = [0, 0, 8, 0, 10, 12, 0, 15, 0, 18, 0, 20];

export const PRODUCTS: Product[] = RAW.map((p) => {
  const h = hash(p.id);
  const d = p.badge === 'Limited' ? 0 : DISCOUNTS[h % DISCOUNTS.length];
  const mrp = d ? Math.round(p.price / (1 - d / 100) / 100) * 100 : undefined;
  return {
    ...p,
    image: p.image ?? PRODUCT_IMAGES[p.id] ?? null,
    mrp,
    off: mrp ? Math.round((1 - p.price / mrp) * 100) : undefined,
    rating: 4.2 + ((h >>> 4) % 8) / 10,
    reviews: 14 + ((h >>> 8) % 340),
    inStock: p.availability.startsWith('In stock'),
  };
});

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
export const productsByCategory = (slug: string) => PRODUCTS.filter((p) => p.category === slug);
export const subcategories = (slug: string) => [...new Set(productsByCategory(slug).map((p) => p.sub))];
export const fromPrice = (slug: string) => Math.min(...productsByCategory(slug).map((p) => p.price));
export const deals = () => PRODUCTS.filter((p) => p.mrp).sort((a, b) => (b.off ?? 0) - (a.off ?? 0));

export const searchProducts = (q: string) => {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return PRODUCTS.filter((p) => {
    const hay = `${p.name} ${p.subtitle} ${p.sub} ${p.category} ${p.description}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
};

/** Prices are in Indian rupees, shown with Indian digit grouping (₹2,39,900). */
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (n: number) => inr.format(n);
