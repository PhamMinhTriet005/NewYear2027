export type PlateCategory = 'pyrotechnics' | 'celestial' | 'horology' | 'atmosphere';

export interface ArchivalPlate {
  readonly id: string;
  readonly src: string;
  readonly title: string;
  readonly creator: string;
  readonly origin: string;
  readonly year: string;
  readonly institution: string;
  readonly license: string;
  readonly sourceUrl: string;
  readonly category: PlateCategory;
  readonly caption: string;
  readonly note: string;
  readonly orientation: 'landscape' | 'portrait';
}

export interface ArchivalOrnament {
  readonly id: string;
  readonly src: string;
  readonly title: string;
  readonly creator: string;
  readonly year: string;
  readonly license: string;
  readonly sourceUrl: string;
}

export const ARCHIVAL_PLATES: readonly ArchivalPlate[] = [
  {
    id: 'whistler-falling-rocket',
    src: './assets/plates/whistler-falling-rocket.jpg',
    title: 'Nocturne in Black and Gold: The Falling Rocket',
    creator: 'James McNeill Whistler',
    origin: 'London, England',
    year: 'c. 1875',
    institution: 'Detroit Institute of Arts (via Wikimedia Commons)',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Whistler-Nocturne_in_black_and_gold.jpg',
    category: 'pyrotechnics',
    caption:
      'Cremorne Gardens pyrotechnics dissolved into smoke, nocturnal indigo, and ember gold.',
    note: 'Painted from memory along the Thames in Chelsea, Whistler treated falling firework embers not as spectacle but as a quiet chord of dark atmosphere and luminous gold.',
    orientation: 'portrait',
  },
  {
    id: 'hiroshige-ryogoku-hanabi',
    src: './assets/plates/hiroshige-ryogoku-hanabi.jpg',
    title: 'Fireworks at Ryogoku (No. 98, One Hundred Famous Views of Edo)',
    creator: 'Utagawa Hiroshige',
    origin: 'Edo (Tokyo), Japan',
    year: '1858',
    institution: 'Brooklyn Museum (via Wikimedia Commons)',
    license: 'Public Domain',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Fireworks_at_Ryogoku_(Ryogoku_Hanabi),_No._98_from_One_Hundred_Famous_Views_of_Edo.jpg',
    category: 'pyrotechnics',
    caption: 'Prussian-indigo bokeh sky and riverboats beneath a single ascending hanabi shell.',
    note: 'Hiroshige isolates a solitary arching chrysanthemum above the Sumida River, showing how restraint and deep dark water magnify the glow of a single burst.',
    orientation: 'portrait',
  },
  {
    id: 'piranesi-girandola',
    src: './assets/plates/piranesi-girandola.jpg',
    title: "The Girandola at the Castel Sant'Angelo, Rome",
    creator: 'Louis Jean Desprez & Francesco Piranesi',
    origin: 'Rome, Italy',
    year: 'c. 1781-1784',
    institution: 'The Metropolitan Museum of Art (Acc. 69.510)',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/335996',
    category: 'pyrotechnics',
    caption:
      'Hand-colored nocturnal aquatint of Rome erupting in golden volcanic rockets over the Tiber.',
    note: 'The Roman Girandola launched thousands of simultaneous rockets from Hadrian’s mausoleum, illuminating the river in a single incandescent crown.',
    orientation: 'portrait',
  },
  {
    id: 'royal-fireworks-thames',
    src: './assets/plates/royal-fireworks-thames.jpg',
    title: 'Royal Fireworks and Illuminations on the Thames at Whitehall',
    creator: 'British School',
    origin: 'London, England',
    year: '1749',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:RoyalFireworks.jpg',
    category: 'pyrotechnics',
    caption: 'Georgian hand-colored engraving of civic fireworks reflected across the Thames.',
    note: 'Staged the same spring as Handel’s Music for the Royal Fireworks, this riverfront display turned the water itself into a second luminous sky.',
    orientation: 'landscape',
  },
  {
    id: 'hague-water-fireworks',
    src: './assets/plates/hague-water-fireworks.jpg',
    title: 'Grand Theatre & Fireworks on the Water at The Hague',
    creator: 'Robert Laurie & James Whittle',
    origin: 'The Hague, Netherlands',
    year: '1794 (depicting 1749)',
    institution: 'The Metropolitan Museum of Art',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/351122',
    category: 'pyrotechnics',
    caption:
      'Floating architectural pavilion framed by symmetrical arcs of fire above the Hofvijver.',
    note: 'Eighteenth-century European festivals choreographed temporary timber pavilions directly on water so geometry and pyrotechnics mirrored each other.',
    orientation: 'landscape',
  },
  {
    id: 'manglard-rome-fireworks',
    src: './assets/plates/manglard-rome-fireworks.jpg',
    title: "Fireworks in Rome Over Castel Sant'Angelo",
    creator: 'Adriaen Manglard',
    origin: 'Rome, Italy',
    year: '18th century',
    institution: 'The Metropolitan Museum of Art',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/385484',
    category: 'pyrotechnics',
    caption: 'Fine crosshatched copperplate rendering of ascending parabolic fire trails.',
    note: 'Rendered strictly in black ink and burin lines, Manglard proves pyrotechnic brilliance is born from tonal contrast rather than garish color.',
    orientation: 'landscape',
  },
  {
    id: 'cellarius-copernicanum',
    src: './assets/plates/cellarius-copernicanum.jpg',
    title: 'Harmonia Macrocosmica: Planisphaerium Copernicanum',
    creator: 'Andreas Cellarius',
    origin: 'Amsterdam, Netherlands',
    year: '1660',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cellarius_Harmonia_Macrocosmica_-_Planisphaerium_Copernicanum.jpg',
    category: 'celestial',
    caption:
      'Gilded baroque heliocentric engraving charting Earth’s annual revolution around the Sun.',
    note: 'Each New Year marks another completed lap of Earth’s elliptical orbit — reaching perihelion, our closest point to the Sun, on January 3, 2027 at 02:33 UTC.',
    orientation: 'landscape',
  },
  {
    id: 'cellarius-northern-sky',
    src: './assets/plates/cellarius-northern-sky.jpg',
    title: 'Harmonia Macrocosmica: Haemisphaerium Stellatum Boreale',
    creator: 'Andreas Cellarius',
    origin: 'Amsterdam, Netherlands',
    year: '1660',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cellarius_Harmonia_Macrocosmica_-_Haemisphaerium_Stellatum_Boreale_cum_Subjecto_Haemisphaerio_Terrestri.jpg',
    category: 'celestial',
    caption: 'Northern celestial constellations projected directly above terrestrial meridians.',
    note: 'Cellarius fused earthly geography with the stellar vault, visually expressing how midnight glides across terrestrial longitudes beneath fixed stars.',
    orientation: 'landscape',
  },
  {
    id: 'jamieson-northern-sky',
    src: './assets/plates/jamieson-northern-sky.jpg',
    title: 'A Celestial Atlas — Plate 1: Northern Celestial Hemisphere',
    creator: 'Alexander Jamieson',
    origin: 'London, England',
    year: '1822',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Alexander_Jamieson_Celestial_Atlas-Plate_1.jpg',
    category: 'celestial',
    caption: 'Stereographic Regency star projection graduated in crisp right-ascension degrees.',
    note: 'Jamieson’s 1822 atlas refined celestial engraving into an observatory instrument where mythological figures defer to mathematical star positions.',
    orientation: 'landscape',
  },
  {
    id: 'bode-uranographia-gemini',
    src: './assets/plates/bode-uranographia-gemini.jpg',
    title: 'Uranographia — Gemini & Winter Ecliptic',
    creator: 'Johann Elert Bode',
    origin: 'Berlin, Germany',
    year: '1801',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gemini_(Uranographia_Bode).jpg',
    category: 'celestial',
    caption:
      'Monumental copperplate charting the bright winter constellations crowning January skies.',
    note: 'Directly north of Sirius and Orion, Gemini presides high overhead near midnight on January 1, anchoring the great Winter Hexagon.',
    orientation: 'landscape',
  },
  {
    id: 'met-mashhad-astrolabe',
    src: './assets/plates/met-mashhad-astrolabe.jpg',
    title: 'Planispheric Astrolabe',
    creator: 'Muhammad Zaman al-Munajjim al-Asturlabi',
    origin: 'Mashhad, Iran',
    year: '1654-1655 (1065 AH)',
    institution: 'The Metropolitan Museum of Art (Acc. 63.166a-j)',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/451699',
    category: 'horology',
    caption:
      'Pierced and engraved brass rete with stellar pointers calibrated for nocturnal timekeeping.',
    note: 'Long before atomic clocks, Safavid astronomers calculated local midnight by sighting bright winter stars like Sirius through finely pierced brass retes.',
    orientation: 'portrait',
  },
  {
    id: 'met-yemen-astrolabe',
    src: './assets/plates/met-yemen-astrolabe.jpg',
    title: "Astrolabe of 'Umar ibn Yusuf al-Muzaffari",
    creator: "'Umar ibn Yusuf ibn 'Umar ibn 'Ali ibn Rasul al-Muzaffari",
    origin: 'Taiz, Yemen',
    year: '1291 (690 AH)',
    institution: 'The Metropolitan Museum of Art (Acc. 91.1.535a-h)',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/444408',
    category: 'horology',
    caption: 'Thirteenth-century patinated brass and silver-inlaid celestial computer.',
    note: 'Constructed and signed by a Rasulid prince and master astronomer, this surviving instrument embodies centuries of shared mathematical timekeeping across latitudes.',
    orientation: 'portrait',
  },
  {
    id: 'met-augsburg-clock',
    src: './assets/plates/met-augsburg-clock.jpg',
    title: 'Astronomical Table Clock',
    creator: 'Augsburg Master Clockmaker',
    origin: 'Augsburg, Germany',
    year: '17th century',
    institution: 'The Metropolitan Museum of Art',
    license: 'CC0 1.0 (Met Open Access)',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/193624',
    category: 'horology',
    caption: 'Gilded brass table horologium displaying hours, lunar phases, and calendar gears.',
    note: 'Renaissance Augsburg workshops miniaturized cathedral astronomical clocks into brass tabletop instruments tracking both civic hours and celestial cycles.',
    orientation: 'portrait',
  },
  {
    id: 'diderot-horlogerie',
    src: './assets/plates/diderot-horlogerie.png',
    title: 'Encyclopedie: Recueil de Planches — Horlogerie (Plate 370)',
    creator: "Denis Diderot, Jean le Rond d'Alembert & Robert Benard",
    origin: 'Paris, France',
    year: '1763',
    institution: 'Wikimedia Commons Archive',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Encyclopedie_volume_3-370.png',
    category: 'horology',
    caption:
      'Enlightenment technical copperplate dissecting escapements, gear trains, and springs.',
    note: 'The mechanical escapement turns continuous mainspring torque into discrete rhythmic ticks — the acoustic heartbeat of midnight.',
    orientation: 'portrait',
  },
  {
    id: 'prague-orloj-1880',
    src: './assets/plates/prague-orloj-1880.jpg',
    title: 'Prague Astronomical Clock (Orloj) on the Old Town Hall',
    creator: 'Karel Ferdinand Bellmann',
    origin: 'Prague, Bohemia',
    year: 'c. 1880',
    institution: 'Polona National Library (via Wikimedia Commons)',
    license: 'Public Domain',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Karel_Ferdinand_Bellmann_-_Prague_Astronomical_Clock_(Orloj)_on_the_Old_Town_Hall,_ca._1880_archival_photograph_(Polona_F.16238-II).jpg',
    category: 'horology',
    caption:
      'Nineteenth-century sepia albumen photograph of the oldest operating astronomical clock.',
    note: 'Installed in 1410, the Orloj links solar time, sidereal time, and civic calendar wheels in stone and brass at the center of Europe.',
    orientation: 'portrait',
  },
  {
    id: 'milky-way-2mass',
    src: './assets/plates/milky-way-2mass.jpg',
    title: 'Full-Sky Near-Infrared Milky Way Panorama (2MASS)',
    creator: 'NASA / IPAC / Two Micron All-Sky Survey',
    origin: 'All-Sky Observatory Composite',
    year: '2003',
    institution: 'NASA / University of Massachusetts',
    license: 'Public Domain (PD-USGov-NASA)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Milky_Way_infrared.jpg',
    category: 'atmosphere',
    caption: 'Half a billion stars mapped across both hemispheres in near-infrared light.',
    note: 'Observed from twin telescopes in Arizona and Chile, this seamless panorama frames every human meridian inside one shared galactic plane.',
    orientation: 'landscape',
  },
];

export const ARCHIVAL_ORNAMENTS: readonly ArchivalOrnament[] = [
  {
    id: 'serlio-arabesque',
    src: './assets/ornaments/serlio-arabesque.svg',
    title: 'Arabesque Tailpiece (1551)',
    creator: 'Sebastiano Serlio',
    year: '1551',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arabesque_tailpiece_from_Serlio_1551.svg',
  },
  {
    id: 'fleuron-1909',
    src: './assets/ornaments/fleuron-1909.svg',
    title: 'Art Nouveau Printer Fleuron',
    creator: 'Annuaire graphique',
    year: '1909',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Art_Nouveau_fleuron.svg',
  },
  {
    id: 'aldus-leaf',
    src: './assets/ornaments/aldus-leaf.svg',
    title: 'Aldus Leaf Typographic Fleuron (U+2766)',
    creator: 'Aldine Press Heritage',
    year: '15th century / vector PD',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aldus_leaf_unicode2766.svg',
  },
  {
    id: 'compass-rose',
    src: './assets/ornaments/compass-rose.svg',
    title: 'Classic Compass Rose (Rose des vents)',
    creator: 'SyntaxTerror (Public Domain release)',
    year: 'Modern PD',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rose_des_vents.svg',
  },
  {
    id: 'astrolabe-psf',
    src: './assets/ornaments/astrolabe-psf.svg',
    title: 'Engraved Line-Art Astrolabe',
    creator: 'Pearson Scott Foresman Archive',
    year: '20th century (VRT PD)',
    license: 'Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Astrolabe_PSF.svg',
  },
  {
    id: 'armillary-sphere',
    src: './assets/ornaments/armillary-sphere.svg',
    title: 'Heraldic Armillary Sphere',
    creator: 'Felipeduquedeparma',
    year: 'Modern CC0',
    license: 'CC0 1.0 Universal',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Armillary_Sphere_(Heraldry).svg',
  },
];

export function getPlateById(id: string): ArchivalPlate | undefined {
  return ARCHIVAL_PLATES.find((plate) => plate.id === id);
}
