import { EncyclopediaArticle } from '../types/encyclopedia';

export type ObjectOfTheDayArticle = Pick<
  EncyclopediaArticle,
  | 'id'
  | 'category'
  | 'name'
  | 'scientificDesignation'
  | 'objectType'
  | 'image'
  | 'imageCaption'
  | 'imageAttribution'
  | 'raHours'
  | 'decDeg'
  | 'raFormatted'
  | 'decFormatted'
  | 'constellationId'
  | 'constellationName'
  | 'distanceLabel'
  | 'distanceLySort'
  | 'apparentMag'
  | 'visibleInBresser130'
  | 'nakedEyeVisible'
>;

export const OBJECT_OF_THE_DAY_CATALOG: Record<string, ObjectOfTheDayArticle> = {
  "m42": {
    "id": "m42-orion",
    "category": "hmloviny",
    "name": {
      "sk": "Veľká hmlovina v Orióne (M42)",
      "en": "Great Orion Nebula (M42)"
    },
    "scientificDesignation": "M42 · NGC 1976 · LBN 974",
    "objectType": {
      "sk": "Emisná a reflexná hmlovina",
      "en": "Diffuse Emission Nebula"
    },
    "image": "https://esahubble.org/media/archives/images/screen/heic0601a.jpg",
    "imageCaption": {
      "sk": "Veľká hmlovina v Orióne (M42) – najpodrobnejší portrét hmloviny z Hubblovho ďalekohľadu.",
      "en": "Great Orion Nebula (M42) – sharpest optical mosaic from the Hubble Space Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0601a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble&#39;s sharpest view of the Orion Nebula"
    },
    "raHours": 5.59,
    "decDeg": -5.39,
    "raFormatted": "05h 35m 17s",
    "decFormatted": "-05° 23′ 28″",
    "constellationId": "ori",
    "constellationName": {
      "sk": "Orión",
      "en": "Orion"
    },
    "distanceLabel": {
      "sk": "1 344 ± 20 svetelných rokov",
      "en": "1,344 ± 20 light-years"
    },
    "distanceLySort": 1344,
    "apparentMag": 4,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "pleiades-m45": {
    "id": "pleiades-m45",
    "category": "hviezdokopy",
    "name": {
      "sk": "Plejády (M45)",
      "en": "Pleiades (M45)"
    },
    "scientificDesignation": "M45 · Melotte 22 · Sedem sestier",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Star Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/960px-Pleiades_large.jpg",
    "imageCaption": {
      "sk": "Plejády (M45 / Kuriatka) – mladá otvorená hviezdokopa s modrou reflexnou hmlovinou.",
      "en": "The Pleiades (M45) – young open cluster enveloped in blue reflection nebulosity."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pleiades_large.jpg",
      "author": "NASA, ESA, AURA/Caltech, Palomar Observatory The science team consists of: D. Soderblom and E. Nelan (STScI), F. Benedict and B. Arthur (U. ",
      "license": "Public domain",
      "originalDescription": "The Pleiades , an open cluster consisting of approximately 3,000 stars at a distance of 400 light-years (120 parsecs) from Earth in the constellation of Taurus . It is also known as ‘The Seven Sisters’, or the astronomical designations NGC 1432/35 and M 45."
    },
    "raHours": 3.79,
    "decDeg": 24.12,
    "raFormatted": "03h 47m 24s",
    "decFormatted": "+24° 07′ 00″",
    "constellationId": "tau",
    "constellationName": {
      "sk": "Býk",
      "en": "Taurus"
    },
    "distanceLabel": {
      "sk": "444 svetelných rokov",
      "en": "444 light-years"
    },
    "distanceLySort": 444,
    "apparentMag": 1.6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "jupiter": {
    "id": "jupiter",
    "category": "slnecna-sustava",
    "name": {
      "sk": "Jupiter",
      "en": "Jupiter"
    },
    "scientificDesignation": "Sol V · Jupiter",
    "objectType": {
      "sk": "Plynný obor",
      "en": "Gas Giant"
    },
    "image": "https://esahubble.org/media/archives/images/large/heic1410a.jpg",
    "imageCaption": {
      "sk": "Planéta Jupiter – detailný portrét oblačných pásov a Veľkej červenej škvrny z Hubblovho ďalekohľadu.",
      "en": "Planet Jupiter – full-disk portrait of cloud belts and Great Red Spot by Hubble Space Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1410a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Jupiter and its shrunken Great Red Spot"
    },
    "raHours": 5.2,
    "decDeg": 22.4,
    "raFormatted": "05h 12m (ekliptika)",
    "decFormatted": "+22° 24′",
    "constellationId": "tau",
    "constellationName": {
      "sk": "Býk / Blíženci",
      "en": "Taurus / Gemini"
    },
    "distanceLabel": {
      "sk": "5,204 AU (778,5 mil. km)",
      "en": "5.204 AU (778.5M km)"
    },
    "distanceLySort": 0.000082,
    "apparentMag": -2.6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m1": {
    "id": "m1",
    "category": "hmloviny",
    "name": {
      "sk": "Krabia hmlovina (M1)",
      "en": "Crab Nebula (M1)"
    },
    "scientificDesignation": "M1 · NGC 1952",
    "objectType": {
      "sk": "Pozostatok supernovy",
      "en": "Supernova Remnant"
    },
    "image": "https://esahubble.org/media/archives/images/large/heic0515a.jpg",
    "imageCaption": {
      "sk": "Krabia hmlovina (M1) – pozostatok supernovy z roku 1054 zachytený Hubblovým teleskopom.",
      "en": "Crab Nebula (M1) – supernova remnant of 1054 CE imaged by the Hubble Space Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0515a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Most detailed image of the Crab Nebula"
    },
    "raHours": 5.58,
    "decDeg": 22.01,
    "raFormatted": "05h 34m 48s",
    "decFormatted": "+22° 00′ 36″",
    "constellationName": {
      "sk": "Býk",
      "en": "Taurus"
    },
    "distanceLabel": {
      "sk": "6 500 ly",
      "en": "6,500 ly"
    },
    "distanceLySort": 6500,
    "apparentMag": 8.4,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "betelgeuse": {
    "id": "betelgeuse",
    "category": "hviezdy",
    "name": {
      "sk": "Betelgeuze (α Orionis)",
      "en": "Betelgeuse (α Orionis)"
    },
    "scientificDesignation": "HD 39801 · HIP 27989 · α Ori",
    "objectType": {
      "sk": "Červený nadobor (M1–M2 Ia-ab)",
      "en": "Red Supergiant (M1–M2 Ia-ab)"
    },
    "image": "https://cdn.eso.org/images/screen/eso2003a.jpg",
    "imageCaption": {
      "sk": "Betelgeuze (α Ori) – priamy pohľad na fotosféru červeného nadobra prístrojom ESO VLT SPHERE.",
      "en": "Betelgeuse (Alpha Orionis) – resolved surface imaging by ESO VLT SPHERE."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso2003a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "SPHERE&#39;s view of Betelgeuse in December 2019 — Image Archive"
    },
    "raHours": 5.92,
    "decDeg": 7.41,
    "raFormatted": "05h 55m 10s",
    "decFormatted": "+07° 24′ 25″",
    "constellationId": "ori",
    "constellationName": {
      "sk": "Orión",
      "en": "Orion"
    },
    "distanceLabel": {
      "sk": "cca 548 svetelných rokov",
      "en": "~548 light-years"
    },
    "distanceLySort": 548,
    "apparentMag": 0.42,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "sirius": {
    "id": "sirius",
    "category": "hviezdy",
    "name": {
      "sk": "Sírius (α Canis Majoris)",
      "en": "Sirius (α Canis Majoris)"
    },
    "scientificDesignation": "HD 48915 · HIP 32349 · α CMa",
    "objectType": {
      "sk": "Dvojhviezda (A1V + DA2)",
      "en": "Binary Star (A1V + DA2)"
    },
    "image": "https://esahubble.org/media/archives/images/screen/heic0516a.jpg",
    "imageCaption": {
      "sk": "Sírius (α CMa) – najjasnejšia hviezda nočnej oblohy so spoločníkom bielym trpaslíkom Síriom B (Hubble).",
      "en": "Sirius (Alpha Canis Majoris) – night sky’s brightest star with white dwarf Sirius B (Hubble)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0516a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The Dog Star, Sirius A, and its tiny companion"
    },
    "raHours": 6.75,
    "decDeg": -16.72,
    "raFormatted": "06h 45m 09s",
    "decFormatted": "-16° 42′ 58″",
    "constellationId": "cma",
    "constellationName": {
      "sk": "Veľký pes",
      "en": "Canis Major"
    },
    "distanceLabel": {
      "sk": "8,60 svetelného roka (2,64 pc)",
      "en": "8.60 light-years (2.64 pc)"
    },
    "distanceLySort": 8.6,
    "apparentMag": -1.46,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m35": {
    "id": "m35",
    "category": "hviezdokopy",
    "name": {
      "sk": "Otvorená hviezdokopa M35",
      "en": "Open Cluster M35"
    },
    "scientificDesignation": "M35 · NGC 2168",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/M35_and_NGC_2158.png/960px-M35_and_NGC_2158.png",
    "imageCaption": {
      "sk": "Otvorená hviezdokopa M35 – overený archívny záber (Wikimedia Commons).",
      "en": "Open Cluster M35 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M35_and_NGC_2158.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "M35 (Shoe-Buckle Cluster) left-center. To its lower right is the open cluster NGC 2158. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 2158 and M35 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6"
    },
    "raHours": 6.15,
    "decDeg": 24.33,
    "raFormatted": "06h 09m 00s",
    "decFormatted": "+24° 19′ 48″",
    "constellationName": {
      "sk": "Blíženci",
      "en": "Gemini"
    },
    "distanceLabel": {
      "sk": "2 800 ly",
      "en": "2,800 ly"
    },
    "distanceLySort": 2800,
    "apparentMag": 5.3,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m36": {
    "id": "m36",
    "category": "hviezdokopy",
    "name": {
      "sk": "Otvorená hviezdokopa Veterník (M36)",
      "en": "Pinwheel Cluster (M36)"
    },
    "scientificDesignation": "M36 · NGC 1960",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/M36-pinwheel-cluster.png/960px-M36-pinwheel-cluster.png",
    "imageCaption": {
      "sk": "Otvorená hviezdokopa Veterník (M36) – overený archívny záber (Wikimedia Commons).",
      "en": "Pinwheel Cluster (M36) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M36-pinwheel-cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M36 - the Pinwheel Cluster showing bright, young B-type stars. Captured by amateur astronomer Chuck Ayoub. Target: Messier 36 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2.17 hours"
    },
    "raHours": 5.6,
    "decDeg": 34.13,
    "raFormatted": "05h 36m 00s",
    "decFormatted": "+34° 07′ 48″",
    "constellationName": {
      "sk": "Povozník",
      "en": "Auriga"
    },
    "distanceLabel": {
      "sk": "4 100 ly",
      "en": "4,100 ly"
    },
    "distanceLySort": 4100,
    "apparentMag": 6.3,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m37": {
    "id": "m37",
    "category": "hviezdokopy",
    "name": {
      "sk": "Otvorená hviezdokopa M37",
      "en": "Open Cluster M37"
    },
    "scientificDesignation": "M37 · NGC 2099",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/M37_Star_Cluster.png/960px-M37_Star_Cluster.png",
    "imageCaption": {
      "sk": "Otvorená hviezdokopa M37 – overený archívny záber (Wikimedia Commons).",
      "en": "Open Cluster M37 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M37_Star_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 37. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M37 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2.5 hours"
    },
    "raHours": 5.87,
    "decDeg": 32.55,
    "raFormatted": "05h 52m 12s",
    "decFormatted": "+32° 32′ 60″",
    "constellationName": {
      "sk": "Povozník",
      "en": "Auriga"
    },
    "distanceLabel": {
      "sk": "4 500 ly",
      "en": "4,500 ly"
    },
    "distanceLySort": 4500,
    "apparentMag": 5.6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m38": {
    "id": "m38",
    "category": "hviezdokopy",
    "name": {
      "sk": "Hviezdokopa Grécky kríž (M38)",
      "en": "Starfish / Greek Cross (M38)"
    },
    "scientificDesignation": "M38 · NGC 1912",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg/960px-IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg",
    "imageCaption": {
      "sk": "Hviezdokopa Grécky kríž (M38) – overený archívny záber (Wikimedia Commons).",
      "en": "Starfish / Greek Cross (M38) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "IC 405 - NGC 1893/IC 410 - IC 417 - NGC 1912 in Auriga Credit: Giuseppe Donatiello J2000.0 RA 05h 16m 05s Dec +34° 27′ 49″ IC 405 (SH 2-229, Caldwell 31) is an emission/reflection nebula in Auriga at about 1,500 light-years known as the Flaming Star Nebula. It surrounds the irregular variable star AE Aurigae and is loc"
    },
    "raHours": 5.48,
    "decDeg": 35.85,
    "raFormatted": "05h 28m 48s",
    "decFormatted": "+35° 51′ 00″",
    "constellationName": {
      "sk": "Povozník",
      "en": "Auriga"
    },
    "distanceLabel": {
      "sk": "4 200 ly",
      "en": "4,200 ly"
    },
    "distanceLySort": 4200,
    "apparentMag": 7.4,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "ngc-869": {
    "id": "ngc-869-884",
    "category": "hviezdokopy",
    "name": {
      "sk": "Dvojitá hviezdokopa v Perzeovi (h+χ)",
      "en": "Double Cluster in Perseus (h+χ Persei)"
    },
    "scientificDesignation": "NGC 869 / 884 · Caldwell 14",
    "objectType": {
      "sk": "Dvojitá otvorená hviezdokopa",
      "en": "Double Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Double_Cluster.jpg/960px-Double_Cluster.jpg",
    "imageCaption": {
      "sk": "Dvojitá hviezdokopa v Perzeovi (h+χ) – overený archívny záber (Wikimedia Commons).",
      "en": "Double Cluster in Perseus (h+χ Persei) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Double_Cluster.jpg",
      "author": "Genuson",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Caldwell 14 - The Double Cluster taken by /u/ItFrightensMe"
    },
    "raHours": 2.33,
    "decDeg": 57.13,
    "raFormatted": "02h 19m 48s",
    "decFormatted": "+57° 07′ 48″",
    "constellationName": {
      "sk": "Perzeus",
      "en": "Perseus"
    },
    "distanceLabel": {
      "sk": "7 500 ly",
      "en": "7,500 ly"
    },
    "distanceLySort": 7500,
    "apparentMag": 3.7,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "rigel": {
    "id": "rigel",
    "category": "hviezdy",
    "name": {
      "sk": "Rigel",
      "en": "Rigel"
    },
    "scientificDesignation": "β Orionis",
    "objectType": {
      "sk": "Modrý nadobor (B8Ia)",
      "en": "Blue supergiant (B8Ia)"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg/960px-Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg",
    "imageCaption": {
      "sk": "Rigel (β Ori) a reflexná hmlovina Hlava čarodejnice (IC 2118) v súhvezdí Orión.",
      "en": "Rigel (Beta Orionis) illuminating the Witch Head Reflection Nebula (IC 2118)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg",
      "author": "Giuseppe Donatiello from Oria (Brindisi), Italy",
      "license": "CC0",
      "originalDescription": "Rigel & IC2118 The Witch Head Nebula (Orion - Eridanus) Credit: Giuseppe Donatiello RA 05h 02m Dec −07° 54′ IC 2118 is a faint reflection nebula illuminated by nearby supergiant star Rigel in Orion. I"
    },
    "raHours": 5.24,
    "decDeg": -8.2,
    "raFormatted": "05h 14m 24s",
    "decFormatted": "-08° 11′ 60″",
    "constellationName": {
      "sk": "Orión",
      "en": "Orion"
    },
    "distanceLabel": {
      "sk": "863,0 ly",
      "en": "863.0 ly"
    },
    "distanceLySort": 863,
    "apparentMag": 0.13,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "moon": {
    "id": "moon-luna",
    "category": "slnecna-sustava",
    "name": {
      "sk": "Mesiac (Luna)",
      "en": "The Moon (Luna)"
    },
    "scientificDesignation": "Earth I (Mesiac)",
    "objectType": {
      "sk": "Jediný prirodzený satelit Zeme",
      "en": "Earth’s natural satellite"
    },
    "image": "https://images-assets.nasa.gov/image/PIA00405/PIA00405~medium.jpg",
    "imageCaption": {
      "sk": "Mesiac – detailná multispektrálna mozaika mesačných morí a kráterov zo sondy Galileo.",
      "en": "The Moon – multispectral mosaic showing lunar maria and impact craters by Galileo."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA00405",
      "author": "NASA/JPL/USGS",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Earth Moon — NASA Galileo spacecraft took this image of Earth moon on December 7, 1992 on its way to explore the Jupiter system in 1995-97. The distinct bright ray crater at the bottom of the image is the Tycho impact basin. https://science.nasa.gov/photojournal/earths-moon/"
    },
    "raHours": 6,
    "decDeg": 22,
    "raFormatted": "06h 00m 00s",
    "decFormatted": "+22° 00′ 00″",
    "distanceLabel": {
      "sk": "384 400 km",
      "en": "384,400 km"
    },
    "distanceLySort": 0.000001,
    "apparentMag": -12.7,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m51": {
    "id": "m51",
    "category": "galaxie",
    "name": {
      "sk": "Vírová galaxia (M51)",
      "en": "Whirlpool Galaxy (M51)"
    },
    "scientificDesignation": "M51 · NGC 5194",
    "objectType": {
      "sk": "Špirálová galaxia (SA(s)bc pec)",
      "en": "Grand-design Spiral Galaxy"
    },
    "image": "https://esahubble.org/media/archives/images/large/heic0506a.jpg",
    "imageCaption": {
      "sk": "Vírová galaxia (M51) – špirálová galaxia interagujúca s NGC 5195 (Hubble).",
      "en": "Whirlpool Galaxy (M51) – grand-design spiral interacting with companion NGC 5195 (Hubble)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0506a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Out of this whirl: The Whirlpool Galaxy (M51) and companion galaxy"
    },
    "raHours": 13.5,
    "decDeg": 47.2,
    "raFormatted": "13h 30m 00s",
    "decFormatted": "+47° 12′ 00″",
    "constellationName": {
      "sk": "Poľovné psy",
      "en": "Canes Venatici"
    },
    "distanceLabel": {
      "sk": "23 mil. ly",
      "en": "23M ly"
    },
    "distanceLySort": 23000000,
    "apparentMag": 8.4,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m81": {
    "id": "m81",
    "category": "galaxie",
    "name": {
      "sk": "Bodeho galaxia (M81)",
      "en": "Bode’s Galaxy (M81)"
    },
    "scientificDesignation": "M81 · NGC 3031",
    "objectType": {
      "sk": "Špirálová galaxia (SA(s)ab)",
      "en": "Grand-design Spiral Galaxy"
    },
    "image": "https://esahubble.org/media/archives/images/screen/heic0710a.jpg",
    "imageCaption": {
      "sk": "Bodeho galaxia (M81) – veľkolepá špirálová galaxia vo Veľkej medvedici (Hubble).",
      "en": "Bode’s Galaxy (M81) – grand-design spiral galaxy in Ursa Major imaged by Hubble."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0710a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble photographs grand design spiral galaxy M81"
    },
    "raHours": 9.93,
    "decDeg": 69.07,
    "raFormatted": "09h 55m 48s",
    "decFormatted": "+69° 04′ 12″",
    "constellationName": {
      "sk": "Veľká medvedica",
      "en": "Ursa Major"
    },
    "distanceLabel": {
      "sk": "11,8 mil. ly",
      "en": "11.8M ly"
    },
    "distanceLySort": 11800000,
    "apparentMag": 6.9,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m82": {
    "id": "m82",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Cigara (M82)",
      "en": "Cigar Galaxy (M82)"
    },
    "scientificDesignation": "M82 · NGC 3034",
    "objectType": {
      "sk": "Hviezdotvorná galaxia (I0)",
      "en": "Starburst Galaxy"
    },
    "image": "https://esahubble.org/media/archives/images/large/heic0604a.jpg",
    "imageCaption": {
      "sk": "Galaxia Cigara (M82) – hviezdotvorná galaxia s výtryskami vodíka zachytená Hubblovým ďalekohľadom.",
      "en": "Cigar Galaxy (M82) – starburst galaxy with hydrogen filaments imaged by Hubble."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0604a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The magnificent starburst galaxy Messier 82"
    },
    "raHours": 9.93,
    "decDeg": 69.68,
    "raFormatted": "09h 55m 48s",
    "decFormatted": "+69° 40′ 48″",
    "constellationName": {
      "sk": "Veľká medvedica",
      "en": "Ursa Major"
    },
    "distanceLabel": {
      "sk": "11,5 mil. ly",
      "en": "11.5M ly"
    },
    "distanceLySort": 11500000,
    "apparentMag": 8.4,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m104": {
    "id": "m104",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Sombrero (M104)",
      "en": "Sombrero Galaxy (M104)"
    },
    "scientificDesignation": "M104 · NGC 4594",
    "objectType": {
      "sk": "Špirálová galaxia (SA(s)a)",
      "en": "Unbarred Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Sombrero_Galaxy_%28heic2506a%29.jpg/960px-Sombrero_Galaxy_%28heic2506a%29.jpg",
    "imageCaption": {
      "sk": "Galaxia Sombrero (M104) – prachový prstenec a jasné jadro zachytené Hubblovým teleskopom.",
      "en": "Sombrero Galaxy (M104) – bright bulge and dark dust ring imaged by the Hubble Space Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sombrero_Galaxy_(heic2506a).jpg",
      "author": "ESA/Hubble & NASA, K. Noll",
      "license": "CC BY 4.0",
      "originalDescription": "Located around 30 million light-years away in the constellation Virgo , the Sombrero Galaxy is instantly recognisable. Viewed nearly edge on, the galaxy’s softly luminous bulge and sharply outlined disc resemble the rounded crown and broad brim of the Mexican hat from which the galaxy gets its name.Though the Sombrero "
    },
    "raHours": 12.67,
    "decDeg": -11.62,
    "raFormatted": "12h 40m 12s",
    "decFormatted": "-11° 37′ 12″",
    "constellationName": {
      "sk": "Panna",
      "en": "Virgo"
    },
    "distanceLabel": {
      "sk": "29,3 mil. ly",
      "en": "29.3M ly"
    },
    "distanceLySort": 29300000,
    "apparentMag": 8,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m3": {
    "id": "m3",
    "category": "hviezdokopy",
    "name": {
      "sk": "Guľová hviezdokopa M3",
      "en": "Globular Cluster M3"
    },
    "scientificDesignation": "M3 · NGC 5272",
    "objectType": {
      "sk": "Guľová hviezdokopa",
      "en": "Globular Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_%28M3%29.jpg/960px-NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_%28M3%29.jpg",
    "imageCaption": {
      "sk": "Guľová hviezdokopa M3 – overený archívny záber (Wikimedia Commons).",
      "en": "Globular Cluster M3 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_(M3).jpg",
      "author": "NASA, ESA, and A. Sarajedini (Florida Atlantic University); Processing: Gladys Kober (NASA/Catholic University of America)",
      "license": "Public domain",
      "originalDescription": "This image from NASA's Hubble Space Telescope shows Messier 3, a densely packed cluster of stars whose origins may be a merger between globular clusters in the early universe."
    },
    "raHours": 13.7,
    "decDeg": 28.38,
    "raFormatted": "13h 42m 00s",
    "decFormatted": "+28° 22′ 48″",
    "constellationName": {
      "sk": "Poľovné psy",
      "en": "Canes Venatici"
    },
    "distanceLabel": {
      "sk": "33 900 ly",
      "en": "33,900 ly"
    },
    "distanceLySort": 33900,
    "apparentMag": 6.2,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m44": {
    "id": "m44",
    "category": "hviezdokopy",
    "name": {
      "sk": "Jasličky / Praesepe (M44)",
      "en": "Beehive Cluster (Praesepe / M44)"
    },
    "scientificDesignation": "M44 · NGC 2632",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/M44-Star-Cluster.png/960px-M44-Star-Cluster.png",
    "imageCaption": {
      "sk": "Jasličky / Praesepe (M44) – overený archívny záber (Wikimedia Commons).",
      "en": "Beehive Cluster (Praesepe / M44) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M44-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "The Beehive Cluster, M44, is an open cluster in the constellation Cancer and one of the nearest open clusters to Earth. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M44 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount"
    },
    "raHours": 8.67,
    "decDeg": 19.67,
    "raFormatted": "08h 40m 12s",
    "decFormatted": "+19° 40′ 12″",
    "constellationName": {
      "sk": "Rak",
      "en": "Cancer"
    },
    "distanceLabel": {
      "sk": "577 ly",
      "en": "577 ly"
    },
    "distanceLySort": 577,
    "apparentMag": 3.7,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m64": {
    "id": "m64",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Čierne oko (M64)",
      "en": "Black Eye Galaxy (M64)"
    },
    "scientificDesignation": "M64 · NGC 4826",
    "objectType": {
      "sk": "Špirálová galaxia ((R)SA(rs)ab)",
      "en": "Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/NGC_4826_-_HST.png/960px-NGC_4826_-_HST.png",
    "imageCaption": {
      "sk": "Galaxia Čierne oko (M64 / NGC 4826) – spracovanie dát Hubblovho teleskopu s výrazným prachovým pásom.",
      "en": "Black Eye Galaxy (M64 / NGC 4826) – Hubble optical view showing its dark absorbing dust band."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4826_-_HST.png",
      "author": "Judy Schmidt from USA",
      "license": "CC BY 2.0",
      "originalDescription": "Here's an old favorite galaxy that I'm glad to have had the chance to process some new observations for. This is also known as the Black Eye galaxy, and is among the most striking galaxies that Hubble has looked at. Previously a Hubble Heritage image release , new imagery is around 2.5 times the resolution of the old W"
    },
    "raHours": 12.94,
    "decDeg": 21.68,
    "raFormatted": "12h 56m 24s",
    "decFormatted": "+21° 40′ 48″",
    "constellationName": {
      "sk": "Vlasy Bereniky",
      "en": "Coma Berenices"
    },
    "distanceLabel": {
      "sk": "17,3 mil. ly",
      "en": "17.3M ly"
    },
    "distanceLySort": 17300000,
    "apparentMag": 8.5,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m97": {
    "id": "m97",
    "category": "hmloviny",
    "name": {
      "sk": "Sovia hmlovina (M97)",
      "en": "Owl Nebula (M97)"
    },
    "scientificDesignation": "M97 · NGC 3587",
    "objectType": {
      "sk": "Planetárna hmlovina",
      "en": "Planetary Nebula"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Noao-m97.tif/lossy-page1-500px-Noao-m97.tif.jpg",
    "imageCaption": {
      "sk": "Sovia hmlovina (M97) – overený archívny záber (Wikimedia Commons).",
      "en": "Owl Nebula (M97) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Noao-m97.tif",
      "author": "NOIRLab / NSF / AURA",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Planetary nebula Messier 97"
    },
    "raHours": 11.25,
    "decDeg": 55.02,
    "raFormatted": "11h 15m 00s",
    "decFormatted": "+55° 01′ 12″",
    "constellationName": {
      "sk": "Veľká medvedica",
      "en": "Ursa Major"
    },
    "distanceLabel": {
      "sk": "2 030 ly",
      "en": "2,030 ly"
    },
    "distanceLySort": 2030,
    "apparentMag": 9.9,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m101": {
    "id": "m101",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Veterník (M101)",
      "en": "Pinwheel Galaxy (M101)"
    },
    "scientificDesignation": "M101 · NGC 5457",
    "objectType": {
      "sk": "Špirálová galaxia (SAB(rs)cd)",
      "en": "Grand-design Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/M101_hires_STScI-PRC2006-10a.jpg/960px-M101_hires_STScI-PRC2006-10a.jpg",
    "imageCaption": {
      "sk": "Galaxia Veterník (M101) – obrovská čelná špirála zachytená Hubblovým vesmírnym ďalekohľadom.",
      "en": "Pinwheel Galaxy (M101) – massive face-on spiral galaxy mosaic by the Hubble Space Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M101_hires_STScI-PRC2006-10a.jpg",
      "author": "Credit: Image: European Space Agency & NASA Acknowledgements: Project Investigators for the original Hubble data: K.D. Kuntz (GSFC), F. Bres",
      "license": "CC BY 4.0",
      "originalDescription": "The galaxy Messier 101 (M101, also known as NGC 5457 and also nicknamed the Pinwheel Galaxy) lies in the northern circumpolar constellation, Ursa Major (The Great Bear), at a distance of about 21 million light-years from Earth. This is one of the largest and most detailed photos of a spiral galaxy that have been releas"
    },
    "raHours": 14.05,
    "decDeg": 54.35,
    "raFormatted": "14h 03m 00s",
    "decFormatted": "+54° 21′ 00″",
    "constellationName": {
      "sk": "Veľká medvedica",
      "en": "Ursa Major"
    },
    "distanceLabel": {
      "sk": "20,9 mil. ly",
      "en": "20.9M ly"
    },
    "distanceLySort": 20900000,
    "apparentMag": 7.9,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m65": {
    "id": "m65",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Levského tripletu M65",
      "en": "Leo Triplet Member M65"
    },
    "scientificDesignation": "M65 · NGC 3623",
    "objectType": {
      "sk": "Špirálová galaxia (SAB(rs)a)",
      "en": "Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Messier_65_through_the_years.jpg/960px-Messier_65_through_the_years.jpg",
    "imageCaption": {
      "sk": "Galaxia Levského tripletu M65 – overený archívny záber (Wikimedia Commons).",
      "en": "Leo Triplet Member M65 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_65_through_the_years.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "Public domain",
      "originalDescription": "The 1st of March 1780 was a particularly productive night for Charles Messier. Combing the constellation of Leo for additions to his grand astronomical catalogue, he struck on not one, but two, new objects. One of those objects is seen here: Messier 65. \"Nebula discovered in Leo: It is very faint and contains no star,\""
    },
    "raHours": 11.32,
    "decDeg": 13.09,
    "raFormatted": "11h 19m 12s",
    "decFormatted": "+13° 05′ 24″",
    "constellationName": {
      "sk": "Lev",
      "en": "Leo"
    },
    "distanceLabel": {
      "sk": "41 mil. ly",
      "en": "41M ly"
    },
    "distanceLySort": 41000000,
    "apparentMag": 9.3,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m66": {
    "id": "m66",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia Levského tripletu M66",
      "en": "Leo Triplet Member M66"
    },
    "scientificDesignation": "M66 · NGC 3627",
    "objectType": {
      "sk": "Špirálová galaxia s priečkou (SAB(s)b)",
      "en": "Barred Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Phot-33c-03-fullres.jpg/960px-Phot-33c-03-fullres.jpg",
    "imageCaption": {
      "sk": "Galaxia Levského tripletu M66 – overený archívny záber (Wikimedia Commons).",
      "en": "Leo Triplet Member M66 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Phot-33c-03-fullres.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Colour composite image of the spiral galaxy M 66 (or NGC 3627) obtained with the FORS1 and FORS2 multi-mode instruments (at VLT MELIPAL and YEPUN, respectively). NGC 3627 is located in the constellation Leo (The Lion). It is a beautiful spiral with a well-developed central bulge. It also displays large-scale dust lanes"
    },
    "raHours": 11.34,
    "decDeg": 12.99,
    "raFormatted": "11h 20m 24s",
    "decFormatted": "+12° 59′ 24″",
    "constellationName": {
      "sk": "Lev",
      "en": "Leo"
    },
    "distanceLabel": {
      "sk": "36 mil. ly",
      "en": "36M ly"
    },
    "distanceLySort": 36000000,
    "apparentMag": 8.9,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m53": {
    "id": "m53",
    "category": "hviezdokopy",
    "name": {
      "sk": "Guľová hviezdokopa M53",
      "en": "Globular Cluster M53"
    },
    "scientificDesignation": "M53 · NGC 5024",
    "objectType": {
      "sk": "Guľová hviezdokopa",
      "en": "Globular Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Messier53_-_SDSS_DR14_%28panorama%29.jpg/960px-Messier53_-_SDSS_DR14_%28panorama%29.jpg",
    "imageCaption": {
      "sk": "Guľová hviezdokopa M53 – overený archívny záber (Wikimedia Commons).",
      "en": "Globular Cluster M53 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier53_-_SDSS_DR14_(panorama).jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 12' x 12' (0.3515625\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    },
    "raHours": 13.22,
    "decDeg": 18.17,
    "raFormatted": "13h 13m 12s",
    "decFormatted": "+18° 10′ 12″",
    "constellationName": {
      "sk": "Vlasy Bereniky",
      "en": "Coma Berenices"
    },
    "distanceLabel": {
      "sk": "58 000 ly",
      "en": "58,000 ly"
    },
    "distanceLySort": 58000,
    "apparentMag": 7.7,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m13": {
    "id": "m13-hercules",
    "category": "hviezdokopy",
    "name": {
      "sk": "Veľká guľová hviezdokopa v Herkulovi (M13)",
      "en": "Great Hercules Globular Cluster (M13)"
    },
    "scientificDesignation": "M13 · NGC 6205",
    "objectType": {
      "sk": "Guľová hviezdokopa",
      "en": "Globular Star Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/M13-Globular-Cluster.png/960px-M13-Globular-Cluster.png",
    "imageCaption": {
      "sk": "Veľká guľová hviezdokopa v Herkulovi (M13) – hlboká snímka státisícov starých hviezd.",
      "en": "Great Globular Cluster in Hercules (M13) – deep optical portrait of the dense cluster."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M13-Globular-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M13, the Great Globular Cluster in Hercules. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M13 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Ex"
    },
    "raHours": 16.69,
    "decDeg": 36.46,
    "raFormatted": "16h 41m 41s",
    "decFormatted": "+36° 27′ 36″",
    "constellationId": "her",
    "constellationName": {
      "sk": "Herkules",
      "en": "Hercules"
    },
    "distanceLabel": {
      "sk": "22 200 svetelných rokov",
      "en": "22,200 light-years"
    },
    "distanceLySort": 22200,
    "apparentMag": 5.8,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m57": {
    "id": "m57",
    "category": "hmloviny",
    "name": {
      "sk": "Prstencová hmlovina (M57)",
      "en": "Ring Nebula (M57)"
    },
    "scientificDesignation": "M57 · NGC 6720",
    "objectType": {
      "sk": "Planetárna hmlovina",
      "en": "Planetary Nebula"
    },
    "image": "https://esahubble.org/media/archives/images/large/heic1310a.jpg",
    "imageCaption": {
      "sk": "Prstencová hmlovina (M57) – žiariaca plynná obálka v Lýre zachytená Hubblovým ďalekohľadom.",
      "en": "Ring Nebula (M57) – expanding glowing gas shell in Lyra imaged by Hubble."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1310a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble image of the Ring Nebula (Messier 57)"
    },
    "raHours": 18.89,
    "decDeg": 33.03,
    "raFormatted": "18h 53m 24s",
    "decFormatted": "+33° 01′ 48″",
    "constellationName": {
      "sk": "Lýra",
      "en": "Lyra"
    },
    "distanceLabel": {
      "sk": "2 570 ly",
      "en": "2,570 ly"
    },
    "distanceLySort": 2570,
    "apparentMag": 8.8,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m27": {
    "id": "m27",
    "category": "hmloviny",
    "name": {
      "sk": "Hmlovina Činka (M27)",
      "en": "Dumbbell Nebula (M27)"
    },
    "scientificDesignation": "M27 · NGC 6853",
    "objectType": {
      "sk": "Planetárna hmlovina",
      "en": "Planetary Nebula"
    },
    "image": "https://cdn.eso.org/images/screen/eso9846a.jpg",
    "imageCaption": {
      "sk": "Hmlovina Činka (M27) – ikonická planetárna hmlovina v súhvezdí Líšky zachytená teleskopom ESO VLT.",
      "en": "Dumbbell Nebula (M27) – classic planetary nebula in Vulpecula imaged by ESO VLT."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso9846a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The Dumbbell Nebula — Image Archive"
    },
    "raHours": 19.99,
    "decDeg": 22.72,
    "raFormatted": "19h 59m 24s",
    "decFormatted": "+22° 43′ 12″",
    "constellationName": {
      "sk": "Líška",
      "en": "Vulpecula"
    },
    "distanceLabel": {
      "sk": "1 360 ly",
      "en": "1,360 ly"
    },
    "distanceLySort": 1360,
    "apparentMag": 7.5,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m8": {
    "id": "m8",
    "category": "hmloviny",
    "name": {
      "sk": "Hmlovina Lagúna (M8)",
      "en": "Lagoon Nebula (M8)"
    },
    "scientificDesignation": "M8 · NGC 6523",
    "objectType": {
      "sk": "Emisná hmlovina",
      "en": "Emission Nebula"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/VST_images_the_Lagoon_Nebula.jpg/960px-VST_images_the_Lagoon_Nebula.jpg",
    "imageCaption": {
      "sk": "Hmlovina Lagúna (M8) – mohutná hviezdotvorná oblasť zachytená prehliadkovým teleskopom ESO VST.",
      "en": "Lagoon Nebula (M8) – giant star-forming complex imaged by the ESO VLT Survey Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:VST_images_the_Lagoon_Nebula.jpg",
      "author": "ESO/VPHAS+ team",
      "license": "CC BY 4.0",
      "originalDescription": "The VLT Survey Telescope (VST) at ESO's Paranal Observatory in Chile has captured this richly detailed new image of the Lagoon Nebula. This giant cloud of gas and dust is creating intensely bright young stars, and is home to young stellar clusters. This image is a tiny part of just one of eleven public surveys of the s"
    },
    "raHours": 18.06,
    "decDeg": -24.38,
    "raFormatted": "18h 03m 36s",
    "decFormatted": "-24° 22′ 48″",
    "constellationName": {
      "sk": "Strelec",
      "en": "Sagittarius"
    },
    "distanceLabel": {
      "sk": "4 100 ly",
      "en": "4,100 ly"
    },
    "distanceLySort": 4100,
    "apparentMag": 6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m20": {
    "id": "m20",
    "category": "hmloviny",
    "name": {
      "sk": "Hmlovina Trifid (M20)",
      "en": "Trifid Nebula (M20)"
    },
    "scientificDesignation": "M20 · NGC 6514",
    "objectType": {
      "sk": "Trojitá difúzna hmlovina",
      "en": "Trifid Diffuse Nebula"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Trifid_Nebula_%28noirlab2521ah%29.jpg/960px-Trifid_Nebula_%28noirlab2521ah%29.jpg",
    "imageCaption": {
      "sk": "Hmlovina Trifid (M20) – emisná, reflexná a prachová hmlovina v Strelcovi (NSF–DOE Rubin Observatory).",
      "en": "Trifid Nebula (M20) – emission, reflection, and dark nebula complex (Rubin Observatory / NOIRLab)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Trifid_Nebula_(noirlab2521ah).jpg",
      "author": "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "The star-forming Trifid Nebula, also known as Messier 20, as imaged by NSF–DOE Vera C. Rubin Observatory. The Trifid Nebula is an unusual combination of an open cluster of stars, an emission nebula (the pink region), a reflection nebula (the blue region), and a dark nebula (the dark regions)."
    },
    "raHours": 18.04,
    "decDeg": -23.03,
    "raFormatted": "18h 02m 24s",
    "decFormatted": "-23° 01′ 48″",
    "constellationName": {
      "sk": "Strelec",
      "en": "Sagittarius"
    },
    "distanceLabel": {
      "sk": "5 200 ly",
      "en": "5,200 ly"
    },
    "distanceLySort": 5200,
    "apparentMag": 6.3,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "albireo": {
    "id": "albireo",
    "category": "hviezdy",
    "name": {
      "sk": "Albireo",
      "en": "Albireo"
    },
    "scientificDesignation": "β Cygni",
    "objectType": {
      "sk": "Farebná dvojhviezda (K3II + B8Ve)",
      "en": "Gold & sapphire double"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Albireo_double_star.jpg/960px-Albireo_double_star.jpg",
    "imageCaption": {
      "sk": "Albireo – overený archívny záber (Wikimedia Commons).",
      "en": "Albireo – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Albireo_double_star.jpg",
      "author": "N. B.",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The double star Albireo in Cygnus constellation."
    },
    "raHours": 19.51,
    "decDeg": 27.96,
    "raFormatted": "19h 30m 36s",
    "decFormatted": "+27° 57′ 36″",
    "constellationName": {
      "sk": "Labuť",
      "en": "Cygnus"
    },
    "distanceLabel": {
      "sk": "430,0 ly",
      "en": "430.0 ly"
    },
    "distanceLySort": 430,
    "apparentMag": 3.05,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "vega": {
    "id": "vega",
    "category": "hviezdy",
    "name": {
      "sk": "Vega",
      "en": "Vega"
    },
    "scientificDesignation": "α Lyrae",
    "objectType": {
      "sk": "Modrobiela hviezda (A0Va)",
      "en": "Blue-white A0V star"
    },
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d3/Vega_Spitzer.jpg",
    "imageCaption": {
      "sk": "Vega (α Lyr) – infračervený prachový disk okolo jasnej hviezdy z teleskopu NASA Spitzer.",
      "en": "Vega (Alpha Lyrae) – circumstellar debris disk observed by NASA Spitzer."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vega_Spitzer.jpg",
      "author": "Courtesy NASA/JPL-Caltech/University of Arizona",
      "license": "Public domain",
      "originalDescription": "NASA's Spitzer Space Telescope recently captured this image of the star Vega, located 25 light years away in the constellation Lyra. Spitzer was able to detect the heat radiation from the cloud of dust around the star an"
    },
    "raHours": 18.62,
    "decDeg": 38.78,
    "raFormatted": "18h 37m 12s",
    "decFormatted": "+38° 46′ 48″",
    "constellationName": {
      "sk": "Lýra",
      "en": "Lyra"
    },
    "distanceLabel": {
      "sk": "25,0 ly",
      "en": "25.0 ly"
    },
    "distanceLySort": 25,
    "apparentMag": 0.03,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m11": {
    "id": "m11",
    "category": "hviezdokopy",
    "name": {
      "sk": "Hviezdokopa Divá kačica (M11)",
      "en": "Wild Duck Cluster (M11)"
    },
    "scientificDesignation": "M11 · NGC 6705",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Eso1430a.jpg/960px-Eso1430a.jpg",
    "imageCaption": {
      "sk": "Hviezdokopa Divá kačica (M11) – overený archívny záber (Wikimedia Commons).",
      "en": "Wild Duck Cluster (M11) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eso1430a.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Wild Ducks Take Flight in Open Cluster The Wide Field Imager on the MPG/ESO 2.2-metre telescope at ESO’s La Silla Observatory in Chile has taken this beautiful image, dappled with blue stars, of one of the most star-rich open clusters currently known — Messier 11, also known as NGC 6705 or the Wild Duck Cluster. Messie"
    },
    "raHours": 18.85,
    "decDeg": -6.27,
    "raFormatted": "18h 51m 00s",
    "decFormatted": "-06° 16′ 12″",
    "constellationName": {
      "sk": "Štít",
      "en": "Scutum"
    },
    "distanceLabel": {
      "sk": "6 200 ly",
      "en": "6,200 ly"
    },
    "distanceLySort": 6200,
    "apparentMag": 5.8,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m22": {
    "id": "m22",
    "category": "hviezdokopy",
    "name": {
      "sk": "Veľká guľová kopa v Strelcovi (M22)",
      "en": "Sagittarius Globular (M22)"
    },
    "scientificDesignation": "M22 · NGC 6656",
    "objectType": {
      "sk": "Guľová hviezdokopa",
      "en": "Globular Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/The_crammed_centre_of_Messier_22.jpg/960px-The_crammed_centre_of_Messier_22.jpg",
    "imageCaption": {
      "sk": "Veľká guľová kopa v Strelcovi (M22) – overený archívny záber (Wikimedia Commons).",
      "en": "Sagittarius Globular (M22) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_crammed_centre_of_Messier_22.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "This image shows the centre of the globular cluster Messier 22, also known as M22, as observed by the NASA/ESA Hubble Space Telescope. Globular clusters are spherical collections of densely packed stars, relics of the early years of the Universe, with ages of typically 12 to 13 billion years. This is very old consideri"
    },
    "raHours": 18.61,
    "decDeg": -23.9,
    "raFormatted": "18h 36m 36s",
    "decFormatted": "-23° 53′ 60″",
    "constellationName": {
      "sk": "Strelec",
      "en": "Sagittarius"
    },
    "distanceLabel": {
      "sk": "10 600 ly",
      "en": "10,600 ly"
    },
    "distanceLySort": 10600,
    "apparentMag": 5.1,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "ngc-6960": {
    "id": "ngc-6960",
    "category": "hmloviny",
    "name": {
      "sk": "Západný závoj / Čarodejnícke košte",
      "en": "Western Veil Nebula / Witch’s Broom"
    },
    "scientificDesignation": "NGC 6960 · Caldwell 34",
    "objectType": {
      "sk": "Pozostatok supernovy",
      "en": "Supernova Remnant"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Veil_Nebula_-_NGC6960.jpg/960px-Veil_Nebula_-_NGC6960.jpg",
    "imageCaption": {
      "sk": "Západná časť hmloviny Riasy (NGC 6960) – vláknitý pozostatok supernovy v Labuti.",
      "en": "Western Veil Nebula (NGC 6960) – filamentary supernova remnant in Cygnus."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Veil_Nebula_-_NGC6960.jpg",
      "author": "Ken Crawford",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 6960 or the Veil Nebula is a cloud of heated and ionized gas and dust in the constellation Cygnus. The analysis of the emissions from the nebula indicate the presence of oxygen, sulfur, and hydrogen. This is also one of the largest, brightest features in the x-ray sky. It is the Western Veil of the nebula (also kno"
    },
    "raHours": 20.76,
    "decDeg": 30.72,
    "raFormatted": "20h 45m 36s",
    "decFormatted": "+30° 43′ 12″",
    "constellationName": {
      "sk": "Labuť",
      "en": "Cygnus"
    },
    "distanceLabel": {
      "sk": "2 400 ly",
      "en": "2,400 ly"
    },
    "distanceLySort": 2400,
    "apparentMag": 7,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "ngc-7000": {
    "id": "ngc-7000",
    "category": "hmloviny",
    "name": {
      "sk": "Hmlovina Severná Amerika (NGC 7000)",
      "en": "North America Nebula (NGC 7000)"
    },
    "scientificDesignation": "NGC 7000 · Caldwell 20",
    "objectType": {
      "sk": "Emisná hmlovina (H II)",
      "en": "Emission Nebula"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/NGC_7000_%2B_IC_5070.jpg/960px-NGC_7000_%2B_IC_5070.jpg",
    "imageCaption": {
      "sk": "Hmlovina Severná Amerika (NGC 7000) – rozľahlá emisná hmlovina v súhvezdí Labute.",
      "en": "North America Nebula (NGC 7000) – vast emission nebula complex in Cygnus."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7000_%2B_IC_5070.jpg",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "NGC 7000 + IC 5070 Credit: Giuseppe Donatiello RA 20h 59m Dec +44° 31′ The North America Nebula (NGC 7000 or Caldwell 20) is an emission nebula in Cygnus, close to Deneb. The Pelican Nebula (IC 5070 and IC 5067) is an H II region associated with the North America Nebula. Taken with Tair-3S lenses + Canon 250mm f/2.2"
    },
    "raHours": 20.98,
    "decDeg": 44.53,
    "raFormatted": "20h 58m 48s",
    "decFormatted": "+44° 31′ 48″",
    "constellationName": {
      "sk": "Labuť",
      "en": "Cygnus"
    },
    "distanceLabel": {
      "sk": "2 590 ly",
      "en": "2,590 ly"
    },
    "distanceLySort": 2590,
    "apparentMag": 4,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m16": {
    "id": "m16",
    "category": "hmloviny",
    "name": {
      "sk": "Orlia hmlovina (M16)",
      "en": "Eagle Nebula (M16)"
    },
    "scientificDesignation": "M16 · NGC 6611",
    "objectType": {
      "sk": "Emisná hmlovina a otvorená kopa",
      "en": "Emission Nebula & Cluster"
    },
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000842/GSFC_20171208_Archive_e000842~medium.jpg",
    "imageCaption": {
      "sk": "Orlia hmlovina (M16) – prachové stĺpy „Piliere stvorenia“ v blízkej infračervenej oblasti (Hubble).",
      "en": "Eagle Nebula (M16) – near-infrared Hubble view of the Pillars of Creation."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e000842",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Hubble Goes High Def to Revisit the Iconic 'Pillars of Creation' — This NASA Hubble Space Telescope image, taken in near-infrared light, transforms the pillars into eerie, wispy silhouettes, which are seen against a background of myriad stars. The near-infrared light can penetrate much of the gas and dust, revealing st"
    },
    "raHours": 18.31,
    "decDeg": -13.82,
    "raFormatted": "18h 18m 36s",
    "decFormatted": "-13° 49′ 12″",
    "constellationName": {
      "sk": "Had",
      "en": "Serpens"
    },
    "distanceLabel": {
      "sk": "5 700 ly",
      "en": "5,700 ly"
    },
    "distanceLySort": 5700,
    "apparentMag": 6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "sun": {
    "id": "sun",
    "category": "slnecna-sustava",
    "name": {
      "sk": "Slnko",
      "en": "Sun"
    },
    "scientificDesignation": "Sol · Hviezda hlavnej postupnosti G2V",
    "objectType": {
      "sk": "Žltý trpaslík (G2V)",
      "en": "G2V Main-Sequence Star"
    },
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001138/GSFC_20171208_Archive_e001138~small.jpg",
    "imageCaption": {
      "sk": "Slnko – pozorovanie slnečnej erupcie triedy X družicou NASA Solar Dynamics Observatory (SDO).",
      "en": "The Sun – X-class solar flare observed by NASA’s Solar Dynamics Observatory (SDO)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e001138",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "NASA's Best-Observed X-Class Flare of All Time — The March 29, 2014, X-class flare appears as a bright light on the upper right in this image from SDO, showing light in the 304 Angstrom wavelength. This wavelength shows material on the sun in what's called the transition region, where the"
    },
    "raHours": 16.5,
    "decDeg": -22,
    "raFormatted": "Pohyblivé (ekliptika)",
    "decFormatted": "-23,4° až +23,4°",
    "distanceLabel": {
      "sk": "1,000 AU (149,6 mil. km)",
      "en": "1.000 AU (149.6M km)"
    },
    "distanceLySort": 0.000016,
    "apparentMag": -26.74,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m31": {
    "id": "m31-andromeda",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia v Andromede (M31)",
      "en": "Andromeda Galaxy (M31)"
    },
    "scientificDesignation": "M31 · NGC 224 · PGC 2557",
    "objectType": {
      "sk": "Špirálová galaxia (SA(s)b)",
      "en": "Spiral Galaxy (SA(s)b)"
    },
    "image": "https://esahubble.org/media/archives/images/screen/heic1502a.jpg",
    "imageCaption": {
      "sk": "Galaxia v Androméde (M31) – panoramatický záber z Hubblovho vesmírneho ďalekohľadu.",
      "en": "Andromeda Galaxy (M31) – sweeping Hubble Space Telescope mosaic of our neighbor galaxy."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1502a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Sharpest ever view of the Andromeda Galaxy"
    },
    "raHours": 0.71,
    "decDeg": 41.27,
    "raFormatted": "00h 42m 44s",
    "decFormatted": "+41° 16′ 09″",
    "constellationId": "and",
    "constellationName": {
      "sk": "Androméda",
      "en": "Andromeda"
    },
    "distanceLabel": {
      "sk": "2,54 milióna svetelných rokov",
      "en": "2.54 million light-years"
    },
    "distanceLySort": 2540000,
    "apparentMag": 3.44,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m33": {
    "id": "m33",
    "category": "galaxie",
    "name": {
      "sk": "Galaxia v Trojuholníku (M33)",
      "en": "Triangulum Galaxy (M33)"
    },
    "scientificDesignation": "M33 · NGC 598",
    "objectType": {
      "sk": "Špirálová galaxia (SA(s)cd)",
      "en": "Spiral Galaxy"
    },
    "image": "https://cdn.eso.org/images/screen/eso1424a.jpg",
    "imageCaption": {
      "sk": "Galaxia v Trojuholníku (M33) – špirálová galaxia zachytená prehliadkovým ďalekohľadom ESO VST.",
      "en": "Triangulum Galaxy (M33) – spiral galaxy imaged in detail by the ESO VLT Survey Telescope."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso1424a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "VST snaps a very detailed view of the Triangulum Galaxy — Image Archive"
    },
    "raHours": 1.56,
    "decDeg": 30.65,
    "raFormatted": "01h 33m 36s",
    "decFormatted": "+30° 38′ 60″",
    "constellationName": {
      "sk": "Trojuholník",
      "en": "Triangulum"
    },
    "distanceLabel": {
      "sk": "2,73 mil. ly",
      "en": "2.73M ly"
    },
    "distanceLySort": 2730000,
    "apparentMag": 5.7,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "saturn": {
    "id": "saturn",
    "category": "slnecna-sustava",
    "name": {
      "sk": "Saturn",
      "en": "Saturn"
    },
    "scientificDesignation": "Sol VI · Saturnus",
    "objectType": {
      "sk": "Plynný obor s prstencami",
      "en": "Ringed Gas Giant"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Saturn_global_view_from_Cassini%2C_rings_open_Better_Colour.png/960px-Saturn_global_view_from_Cassini%2C_rings_open_Better_Colour.png",
    "imageCaption": {
      "sk": "Planéta Saturn – pohľad na prstence planéty zo sondy NASA/ESA Cassini.",
      "en": "Planet Saturn – panoramic view of the ring system captured by NASA/ESA Cassini."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Saturn_global_view_from_Cassini,_rings_open_Better_Colour.png",
      "author": "NASA / JPL-Caltech / SSI / color composite by Gordan Ugarkovic",
      "license": "Public domain",
      "originalDescription": "Cassini captured the 30 frames required to construct this mosaic on 23 July 2008, from a distance of about a million kilometers. About a year before Saturn's equinox, the ring shadows have shifted from where they were early in Cassini's mission to a fat arc a little above the equator."
    },
    "raHours": 23.2,
    "decDeg": -7.1,
    "raFormatted": "23h 12m (ekliptika)",
    "decFormatted": "-07° 06′",
    "constellationId": "aqr",
    "constellationName": {
      "sk": "Vodnár / Ryby",
      "en": "Aquarius / Pisces"
    },
    "distanceLabel": {
      "sk": "9,58 AU (1,43 mld. km)",
      "en": "9.58 AU (1.43B km)"
    },
    "distanceLySort": 0.000151,
    "apparentMag": 0.6,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m15": {
    "id": "m15",
    "category": "hviezdokopy",
    "name": {
      "sk": "Guľová hviezdokopa M15",
      "en": "Globular Cluster M15"
    },
    "scientificDesignation": "M15 · NGC 7078",
    "objectType": {
      "sk": "Guľová hviezdokopa s kolabovaným jadrom",
      "en": "Globular Cluster (Core-collapsed)"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg/960px-M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
    "imageCaption": {
      "sk": "Guľová hviezdokopa M15 – overený archívny záber (Wikimedia Commons).",
      "en": "Globular Cluster M15 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
      "author": "Ngc1535",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Optics 32-inch Schulman Telescope (RCOS) Camera SBIG STX16803 CCD Camera Filters Astrodon Gen II Dates December 2015 Location Mount Lemmon SkyCenter Exposure RGB = 2 : 2 : 2 Hours Acquisition Astronomer Control Panel (ACP), Maxim DL/CCD (Cyanogen), FlatMan XL (Alnitak) Processing CCDStack, Photoshop, PixInsight Credit "
    },
    "raHours": 21.5,
    "decDeg": 12.17,
    "raFormatted": "21h 30m 00s",
    "decFormatted": "+12° 10′ 12″",
    "constellationName": {
      "sk": "Pegas",
      "en": "Pegasus"
    },
    "distanceLabel": {
      "sk": "33 600 ly",
      "en": "33,600 ly"
    },
    "distanceLySort": 33600,
    "apparentMag": 6.2,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m2": {
    "id": "m2",
    "category": "hviezdokopy",
    "name": {
      "sk": "Guľová hviezdokopa M2",
      "en": "Globular Cluster M2"
    },
    "scientificDesignation": "M2 · NGC 7089",
    "objectType": {
      "sk": "Guľová hviezdokopa",
      "en": "Globular Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Messier2_-_HST_-_Potw1913a.jpg/960px-Messier2_-_HST_-_Potw1913a.jpg",
    "imageCaption": {
      "sk": "Guľová hviezdokopa M2 – overený archívny záber (Wikimedia Commons).",
      "en": "Globular Cluster M2 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier2_-_HST_-_Potw1913a.jpg",
      "author": "Credit: ESA/Hubble & NASA, G. Piotto et al.",
      "license": "CC BY 4.0",
      "originalDescription": "The largest of its kind Star clusters are commonly featured in cosmic photoshoots, and are also well-loved by the keen eye of the NASA/ESA Hubble Space Telescope. These large gatherings of celestial gems are striking sights — and the subject of this Picture of the Week, Messier 2, is certainly no exception. Messier 2 i"
    },
    "raHours": 21.56,
    "decDeg": -0.82,
    "raFormatted": "21h 33m 36s",
    "decFormatted": "-00° 49′ 12″",
    "constellationName": {
      "sk": "Vodnár",
      "en": "Aquarius"
    },
    "distanceLabel": {
      "sk": "37 500 ly",
      "en": "37,500 ly"
    },
    "distanceLySort": 37500,
    "apparentMag": 6.5,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m52": {
    "id": "m52",
    "category": "hviezdokopy",
    "name": {
      "sk": "Otvorená hviezdokopa M52",
      "en": "Open Cluster M52"
    },
    "scientificDesignation": "M52 · NGC 7654",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Messier_52_M52_NGC_7654_Cassiopeia%2C_with_a_TSAPO65Q_%2851668515734%29.jpg/960px-Messier_52_M52_NGC_7654_Cassiopeia%2C_with_a_TSAPO65Q_%2851668515734%29.jpg",
    "imageCaption": {
      "sk": "Otvorená hviezdokopa M52 – overený archívny záber (Wikimedia Commons).",
      "en": "Open Cluster M52 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_52_M52_NGC_7654_Cassiopeia,_with_a_TSAPO65Q_(51668515734).jpg",
      "author": "Rudy Kokich",
      "license": "Public domain",
      "originalDescription": "Messier 52 M52 NGC 7654 Cassiopeia, with a TSAPO65Q M52 (NGC 7654) is a bright open cluster in Cassiopeia, discovered by Charles Messier on September 7, 1774. It contains 100 confirmed and 193 probable members. While the"
    },
    "raHours": 23.4,
    "decDeg": 61.58,
    "raFormatted": "23h 24m 00s",
    "decFormatted": "+61° 34′ 48″",
    "constellationName": {
      "sk": "Kasiopeja",
      "en": "Cassiopeia"
    },
    "distanceLabel": {
      "sk": "5 000 ly",
      "en": "5,000 ly"
    },
    "distanceLySort": 5000,
    "apparentMag": 7.3,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m34": {
    "id": "m34",
    "category": "hviezdokopy",
    "name": {
      "sk": "Otvorená hviezdokopa M34",
      "en": "Open Cluster M34"
    },
    "scientificDesignation": "M34 · NGC 1039",
    "objectType": {
      "sk": "Otvorená hviezdokopa",
      "en": "Open Cluster"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/M34_Mazur.jpg/960px-M34_Mazur.jpg",
    "imageCaption": {
      "sk": "Otvorená hviezdokopa M34 – overený archívny záber (Wikimedia Commons).",
      "en": "Open Cluster M34 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M34_Mazur.jpg",
      "author": "Jim Mazur",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 34 in Perseus"
    },
    "raHours": 2.7,
    "decDeg": 42.78,
    "raFormatted": "02h 42m 00s",
    "decFormatted": "+42° 46′ 48″",
    "constellationName": {
      "sk": "Perzeus",
      "en": "Perseus"
    },
    "distanceLabel": {
      "sk": "1 500 ly",
      "en": "1,500 ly"
    },
    "distanceLySort": 1500,
    "apparentMag": 5.5,
    "visibleInBresser130": true,
    "nakedEyeVisible": true
  },
  "m76": {
    "id": "m76",
    "category": "hmloviny",
    "name": {
      "sk": "Malá činka (M76)",
      "en": "Little Dumbbell Nebula (M76)"
    },
    "scientificDesignation": "M76 · NGC 650/651",
    "objectType": {
      "sk": "Planetárna hmlovina",
      "en": "Planetary Nebula"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Little_Dumbbell_Nebula_M76_by_Goran_Nilsson%2C_Wim_van_Berlo_%26_Liverpool_Telescope.jpg/960px-Little_Dumbbell_Nebula_M76_by_Goran_Nilsson%2C_Wim_van_Berlo_%26_Liverpool_Telescope.jpg",
    "imageCaption": {
      "sk": "Malá činka (M76) – overený archívny záber (Wikimedia Commons).",
      "en": "Little Dumbbell Nebula (M76) – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Little_Dumbbell_Nebula_M76_by_Goran_Nilsson,_Wim_van_Berlo_%26_Liverpool_Telescope.jpg",
      "author": "Göran Nilsson, Wim van Berlo & The Liverpool Telescope",
      "license": "CC BY-SA 4.0",
      "originalDescription": "HaRGB image of The Little Dumbbell Nebula (M76). Data from the Liverpool Telescope (a 2 m RC telescope on La Palma) processed by Göran Nilsson and Wim van Berlo. 150 exposures totalling 4.2 hours"
    },
    "raHours": 1.7,
    "decDeg": 51.58,
    "raFormatted": "01h 42m 00s",
    "decFormatted": "+51° 34′ 48″",
    "constellationName": {
      "sk": "Perzeus",
      "en": "Perseus"
    },
    "distanceLabel": {
      "sk": "2 500 ly",
      "en": "2,500 ly"
    },
    "distanceLySort": 2500,
    "apparentMag": 10.1,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  },
  "m77": {
    "id": "m77",
    "category": "galaxie",
    "name": {
      "sk": "Seyfertova galaxia M77",
      "en": "Active Seyfert Galaxy M77"
    },
    "scientificDesignation": "M77 · NGC 1068",
    "objectType": {
      "sk": "Aktívna špirálová galaxia ((R)SA(rs)b)",
      "en": "Seyfert Spiral Galaxy"
    },
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Messier_77_spiral_galaxy_by_HST.jpg/960px-Messier_77_spiral_galaxy_by_HST.jpg",
    "imageCaption": {
      "sk": "Seyfertova galaxia M77 – overený archívny záber (Wikimedia Commons).",
      "en": "Active Seyfert Galaxy M77 – verified archival image (Wikimedia Commons)."
    },
    "imageAttribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_77_spiral_galaxy_by_HST.jpg",
      "author": "NASA, ESA & A. van der Hoeven",
      "license": "Public domain",
      "originalDescription": "Hubble Space Telescope image of Messier 77 spiral galaxy. A version of this image won second place in the Hubble’s Hidden Treasures Image Processing Competition ."
    },
    "raHours": 2.71,
    "decDeg": -0.01,
    "raFormatted": "02h 42m 36s",
    "decFormatted": "-00° 00′ 36″",
    "constellationName": {
      "sk": "Veľryba",
      "en": "Cetus"
    },
    "distanceLabel": {
      "sk": "47 mil. ly",
      "en": "47M ly"
    },
    "distanceLySort": 47000000,
    "apparentMag": 8.9,
    "visibleInBresser130": true,
    "nakedEyeVisible": false
  }
};
