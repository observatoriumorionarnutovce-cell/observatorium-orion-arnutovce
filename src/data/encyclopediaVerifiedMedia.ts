import { BilingualText, ImageAttribution } from '../types/encyclopedia';
import { SCIENTIFIC_ILLUSTRATIONS_MEDIA } from './encyclopediaScientificIllustrations';

export interface VerifiedMediaEntry {
  image: string;
  caption?: BilingualText;
  attribution: ImageAttribution;
}

/**
 * Verified authentic photographs and official scientific visualizations
 * for the Orion Observatory Arnutovce Astronomical Encyclopedia.
 *
 * Every entry below has been verified against official NASA, ESA/Hubble,
 * ESO, or Wikimedia Commons API metadata (author, license, source page,
 * original description, and live HTTP 200 image response).
 */
export const VERIFIED_ENCYCLOPEDIA_MEDIA: Record<string, VerifiedMediaEntry> = {
  "achernar": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a5/Interferometric_fringes_from_the_star_Achernar_%28eso0134c%29.jpg",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Interferometric_fringes_from_the_star_Achernar_(eso0134c).jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "This chart shows the interferometric fringes of the star Achernar, as observed on the computer screen in the VLTI Control Room, at the moment of \"First Light\" with two 8.2-m VLT telescopes. It was ext"
    }
  },
  "albireo": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Albireo_double_star.jpg/960px-Albireo_double_star.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Albireo_double_star.jpg",
      "author": "N. B.",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The double star Albireo in Cygnus constellation."
    }
  },
  "aldebaran": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Hyades_cluster_%2B_Aldebaran_%2854365810891%29.jpg/960px-Hyades_cluster_%2B_Aldebaran_%2854365810891%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hyades_cluster_%2B_Aldebaran_(54365810891).jpg",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "Hyades cluster + Aldebaran Credit: Giuseppe Donatiello (Oria Amateur Astrophysical Observatory - OAAO) The Hyades (also Melotte 25 or Collinder 50) is the nearest open cluster to the Solar System at a distance of ~153 ly"
    }
  },
  "antares": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Rho_Ophiuchi.jpg/960px-Rho_Ophiuchi.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Rho_Ophiuchi.jpg",
      "author": "NASA/JPL-Caltech/WISE Team",
      "license": "Public domain",
      "originalDescription": "A rich collection of colourful astronomical objects is revealed in this picturesque image of the Rho Ophiuchi cloud complex from NASA’s Wide-field Infrared Explorer, or WISE. The Rho Ophiuchi cloud (pronounced ‘oh-fee-yo"
    }
  },
  "ast-bennu": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Bennu_mosaic_OSIRIS-REx_%28square%29.png/960px-Bennu_mosaic_OSIRIS-REx_%28square%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Bennu_mosaic_OSIRIS-REx_(square).png",
      "author": "NASA/Goddard/University of Arizona",
      "license": "Public domain",
      "originalDescription": "Original description: This mosaic of Bennu was created using observations made by NASA’s OSIRIS-REx spacecraft that was in close proximity to the asteroid for over two years."
    }
  },
  "ast-didymos": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/34/Didymos_Hera_1.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Didymos_Hera_1.png",
      "author": "European Space Agency (ESA)",
      "license": "CC BY 4.0",
      "originalDescription": "An image of asteroid Didymos taken by Hera on November 6 2026"
    }
  },
  "ast-dinkinesh": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Dinkinesh_First_Look_L%27LORRI.png/960px-Dinkinesh_First_Look_L%27LORRI.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Dinkinesh_First_Look_L%27LORRI.png",
      "author": "NASA/Goddard/SwRI/Johns Hopkins APL/NOIRLab",
      "license": "Public domain",
      "originalDescription": "This image shows the “moonrise” of the satellite as it emerges from behind asteroid Dinkinesh as seen by the Lucy Long-Range Reconnaissance Imager (L’LORRI), one of the most detailed images returned by NASA’s Lucy spacecraft during its flyby of the asteroid binary. This image was taken at 12:55 p.m. EDT (1655 UTC) Nov."
    }
  },
  "ast-eros": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e5/Eros_-_PIA02923_%28color%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eros_-_PIA02923_(color).jpg",
      "author": "NASA/JPL/JHUAPL (color version published at Planetary Society)",
      "license": "Public domain",
      "originalDescription": "While NEAR Shoemaker orbits Eros, the asteroid appears too large for the camera's field of view. In order to get a complete view of the surface from a particular vantage point, several images are mosaiced. To do this, the digital images returned by the spacecraft are draped over a computer model of the asteroid's shape"
    }
  },
  "ast-gaspra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/951_Gaspra.jpg/960px-951_Gaspra.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:951_Gaspra.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "Asteroid en:951 Gaspra . Calvin J. Hamilton's website View of the Solar System describes this image as follows: \"This picture Gaspra is a combination of the highest-resolution images and color information obtained by the Galileo spacecraft. The Sun is shining from the right. The subtle color variations on Gaspra's surf"
    }
  },
  "ast-hygiea": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/SPHERE_image_of_Hygiea.jpg/960px-SPHERE_image_of_Hygiea.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:SPHERE_image_of_Hygiea.jpg",
      "author": "ESO/P. Vernazza et al./MISTRAL algorithm (ONERA/CNRS)",
      "license": "CC BY 4.0",
      "originalDescription": "A new SPHERE/VLT image of Hygiea, which could be the Solar System’s smallest dwarf planet yet. As an object in the main asteroid belt, Hygiea satisfies right away three of the four requirements to be classified as a dwarf planet: it orbits around the Sun, it is not a moon and, unlike a planet, it has not cleared the ne"
    }
  },
  "ast-ida": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/89/243_ida_crop.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:243_ida_crop.jpg",
      "author": "243_ida.jpg : NASA/JPL derivative work: Chzz ►",
      "license": "Public domain",
      "originalDescription": "This color picture is made from images taken by the imaging system on the Galileo spacecraft about 14 minutes before its closest approach to asteroid 243 Ida on August 28, 1993. The range from the spacecraft was about 10,500 kilometers (6,500 miles). The images used are from the sequence in which Ida's moon was origina"
    }
  },
  "ast-itokawa": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Asteroid_%2825143%29_Itokawa_seen_in_close-up_%28eso1405c%29.jpg/960px-Asteroid_%2825143%29_Itokawa_seen_in_close-up_%28eso1405c%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Asteroid_(25143)_Itokawa_seen_in_close-up_(eso1405c).jpg",
      "author": "JAXA",
      "license": "CC BY 4.0",
      "originalDescription": "This very detailed view shows the strange peanut-shaped asteroid Itokawa. By making exquisitely precise timing measurements using ESO’s New Technology Telescope a team of astronomers has found that different parts of this asteroid have different densities. As well as revealing secrets about the asteroid’s formation, fi"
    }
  },
  "ast-juno": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/61/3_Juno_VLT_%282021%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:3_Juno_VLT_(2021).png",
      "author": "VSO Very Large Telescope SPHERE/ZIMPOL team",
      "license": "CC BY-SA 4.0",
      "originalDescription": "VLT/SPHERE image of the asteroid"
    }
  },
  "ast-kleopatra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Kleopatra_VLT-SPHERE_-_eso2113a.jpg/960px-Kleopatra_VLT-SPHERE_-_eso2113a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Kleopatra_VLT-SPHERE_-_eso2113a.jpg",
      "author": "ESO/Vernazza, Marchis et al./MISTRAL algorithm (ONERA/CNRS)",
      "license": "CC BY 4.0",
      "originalDescription": "These eleven images are of the asteroid Kleopatra, viewed at different angles as it rotates. The images were taken at different times between 2017 and 2019 with the Spectro-Polarimetric High-contrast Exoplanet REsearch ("
    }
  },
  "ast-lutetia": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Rosetta_triumphs_at_asteroid_Lutetia.jpg/960px-Rosetta_triumphs_at_asteroid_Lutetia.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Rosetta_triumphs_at_asteroid_Lutetia.jpg",
      "author": "ESA 2010 MPS for OSIRIS Team MPS/UPD/LAM/IAA/RSSD/INTA/UPM/DASP/IDA",
      "license": "CC BY-SA 2.0",
      "originalDescription": "Asteroid 21 Lutetia has been revealed as a battered world of many craters. ESA's Rosetta mission has returned the first close-up images of the asteroid showing it is most probably a primitive survivor from the violent birth of the Solar System."
    }
  },
  "ast-pallas": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d4/Potw1749a_Pallas_crop.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Potw1749a_Pallas_crop.png",
      "author": "Credit: ESO/Vernazza et al.",
      "license": "CC BY 4.0",
      "originalDescription": "VLT's SPHERE spies rocky worlds From the description at File:Potw1749a.tif : These images were taken by ESO's SPHERE ( Spectro-Polarimetric High-Contrast Exoplanet Research ) instrument, installed on the Very Large Telescope at the Paranal Observatory , Chile. These strikingly-detailed views reveal four of the millions"
    }
  },
  "ast-psyche": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/15/Psyche_VLT.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Psyche_VLT.png",
      "author": "ESO/Vernazza et al./MISTRAL algorithm (ONERA/CNRS)",
      "license": "CC BY 4.0",
      "originalDescription": "Asteroid 16 Psyche imaged by VLT"
    }
  },
  "ast-ryugu": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/162173_Ryugu_brightened.png/960px-162173_Ryugu_brightened.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:162173_Ryugu_brightened.png",
      "author": "Original image taken by JAXA/ISAS, processed by User:Anonymsiy , image adjusted by User:Nrco0e",
      "license": "CC BY 4.0",
      "originalDescription": "Black-and-white photograph of near-Earth asteroid 162173 Ryugu, taken by the Hayabusa2 spacecraft on 11 September 2018."
    }
  },
  "ast-toutatis": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/4179_Toutatis_HQ.png/960px-4179_Toutatis_HQ.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:4179_Toutatis_HQ.png",
      "author": "Yun Jiang, Jianghui Ji, Jiangchuan Huang, Simone Marchi, Yuan Li & Wing-Huen Ip",
      "license": "CC BY 4.0",
      "originalDescription": "Photo of asteroid 4179 Toutatis taken by Chinese probe Chang'e 2 during a flyby mission. Combined both views from the paper and adjusted in gimp to remove artifacts (like using the clone tool to remove line artifacts). No dubious \"True Color\" processing this time!"
    }
  },
  "bellatrix": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Bellatrix_DSS.png/960px-Bellatrix_DSS.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Bellatrix_DSS.png",
      "author": "Roberto Mura",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Bellatrix in Orion. Image created using the Aladin Sky Atlas software from the Strasbourg Astronomical Data Center and DSS (Digitized Sky Survey) data. DSS is one of the programs of STScI (Space Teles"
    }
  },
  "betelgeuse": {
    "image": "https://cdn.eso.org/images/screen/eso2003a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso2003a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "SPHERE&#39;s view of Betelgeuse in December 2019 — Image Archive"
    }
  },
  "bh-3c273": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Best_image_of_bright_quasar_3C_273_%2810953173335%29.jpg/960px-Best_image_of_bright_quasar_3C_273_%2810953173335%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Best_image_of_bright_quasar_3C_273_(10953173335).jpg",
      "author": "Hubble ESA",
      "license": "CC BY 2.0",
      "originalDescription": "This image from Hubble’s Wide Field and Planetary Camera 2 (WFPC2) is likely the best of ancient and brilliant quasar 3C 273, which resides in a giant elliptical galaxy in the constellation of Virgo (The Virgin). Its light has taken some 2.5 billion years to reach us. Despite this great distance, it is still one of the"
    }
  },
  "bh-m87-star": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Black_hole_-_Messier_87_crop_max_res.jpg/960px-Black_hole_-_Messier_87_crop_max_res.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87_crop_max_res.jpg",
      "author": "Event Horizon Telescope , uploader cropped and converted TIF to JPG",
      "license": "CC BY 4.0",
      "originalDescription": "The Event Horizon Telescope (EHT) — a planet-scale array of eight ground-based radio telescopes forged through international collaboration — was designed to capture images of a black hole . In coordinated press conferences across the globe, EHT researchers revealed that they succeeded, unveiling the first direct visual"
    }
  },
  "bresser-optics": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Tasco_SkyWatcher_Telescopes.jpg/960px-Tasco_SkyWatcher_Telescopes.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Tasco_SkyWatcher_Telescopes.jpg",
      "author": "AstroHurricane001 at en.wikipedia",
      "license": "Public domain",
      "originalDescription": "Original description at Wikipedia: \"Image of 50mm department-store tasco telescope on modified mount, and a 114mm SkyWatcher EQ1 Reflector from a telescope store.\"; edited using GIMP to remove unnecessary detail."
    }
  },
  "canopus": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Canopus.jpg/960px-Canopus.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Canopus.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "Canopus taken from ISS."
    }
  },
  "capella": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Capella_And_Menkalinan.jpg/960px-Capella_And_Menkalinan.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Capella_And_Menkalinan.jpg",
      "author": "Gravitatas",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Top part of the Auriga constellation. With Capella being the bright star on the right and Menkalinan on the left."
    }
  },
  "castor": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Castor_DSS.png/960px-Castor_DSS.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Castor_DSS.png",
      "author": "Roberto Mura",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Castor in Gemini. Image created using the Aladin Sky Atlas software from the Strasbourg Astronomical Data Center and DSS (Digitized Sky Survey) data. DSS is one of the programs of STScI (Space Telesco"
    }
  },
  "ceres": {
    "image": "https://images-assets.nasa.gov/image/PIA21906/PIA21906~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA21906",
      "author": "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "High Resolution Ceres View — This orthographic projection shows dwarf planet Ceres as seen by NASA's Dawn spacecraft. The projection is centered on Occator Crater, home to the brightest area on Ceres. Occator is centered at 20 degrees north latitude, 239 degrees east longitude. This image was made from views Dawn took "
    }
  },
  "comet-67p": {
    "image": "https://images-assets.nasa.gov/image/PIA21068/PIA21068~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA21068",
      "author": "ESA/Rosetta/MPS for OSIRIS Team MPS/UPD/LAM/IAA/SSO/INTA/UPM/DASP/IDA",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Farewell Rosetta: ESA Mission to End on Comet Surface — This view shows Comet 67P/Churyumov-Gerasimenko as seen by the OSIRIS wide-angle camera on ESA's Rosetta spacecraft on September 29, 2016, when Rosetta was at an altitude of 14 miles (23 kilometers). The European Space Agency's (ESA) Rosetta mission will come to a"
    }
  },
  "comet-borisov": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/de/Comet-2IBorisov-HubbleST-20191016_%28cropped%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Comet-2IBorisov-HubbleST-20191016_(cropped).png",
      "author": "NASA, ESA, and D. Jewitt (UCLA)",
      "license": "Public domain",
      "originalDescription": "About This Image HUBBLE'S VIEW OF INTERSTELLAR COMET 2I/BORISOV https://esahubble.org/images/heic1919a/ NASA's Hubble Space Telescope has given astronomers their best look yet at an interstellar visitor – comet 2I/Borisov – whose speed and trajectory indicate it has come from beyond our solar sy"
    }
  },
  "comet-encke": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a1/Comet_Encke.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Comet_Encke.jpg",
      "author": "Jim Scotti",
      "license": "Public domain",
      "originalDescription": "This is an image of short-period comet Encke obtained by Jim Scotti on 1994 January 5 while using the 0.91-meter Spacewatch Telescope on Kitt Peak . The image is 9.18 arcminutes square with north on the right and east at top. The integration time is 150 seconds."
    }
  },
  "comet-hale-bopp": {
    "image": "https://images-assets.nasa.gov/image/KSC-97pc558/KSC-97pc558~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/KSC-97pc558",
      "author": "KSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "KSC-97pc558 — Comet Hale-Bopp was photographed in the constellation Andromeda by George Shelton, photographer for The Bionetics Corp., at 8:14 p.m. on March 31, 1997, from Merritt Island, Florida, close to the Kennedy Space Center. During this 24-hour period, Comet Hale-Bopp is making its closest approach to the Sun"
    }
  },
  "comet-hyakutake": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Hyakutake_Color.jpg/960px-Hyakutake_Color.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hyakutake_Color.jpg",
      "author": "E. Kolmhofer, H. Raab; Johannes-Kepler-Observatory, Linz, Austria ( https://www.sternwarte.at )",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Image of comet C/1996 B2 (Hyakutake), taken on 1996 March 25, with a 225mm f/2.0 Schmidt Camera (focal length 450mm) on Kodak Panther 400 color slide film. Exposure 0:56 to 1:06 UT (10 minutes). The field shown is about 6.5°x4.8°. Note the prominent disconnection event in the comet's ion tail. Stars in the image appear"
    }
  },
  "comet-mcnaught": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Comet_P1_McNaught02_-_23-01-07.jpg/960px-Comet_P1_McNaught02_-_23-01-07.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Comet_P1_McNaught02_-_23-01-07.jpg",
      "author": "fir0002 flagstaffotos [at] gmail.com Canon 20D + Canon 17-40mm f/4 L",
      "license": "GFDL 1.2",
      "originalDescription": "Comet C/2006 P1 McNaught ; photo taken from Swifts Creek , Victoria, Australia at approx. 10:10PM. Taken at f/4, ISO 800, 20 seconds and ~24 mm with post-processing in Photoshop to bring out details"
    }
  },
  "comet-neowise": {
    "image": "https://images-assets.nasa.gov/image/NHQ202007120001/NHQ202007120001~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/NHQ202007120001",
      "author": "HQ",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Comet NEOWISE Over Washington — Comet NEOWISE is seen before sunrise over Washington, Sunday, July 12, 2020. The comet was discovered by NASA’s Near-Earth Object Wide-field Infrared Survey Explorer, or NEOWISE, on March 27. Since then, the comet — called comet C/2020 F3 NEOWISE and nicknamed comet NEOWISE — has been sp"
    }
  },
  "comet-pons-brooks": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Pons_brooks.jpg/960px-Pons_brooks.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pons_brooks.jpg",
      "author": "Taavi Niittee/Tõrva Astronoomiaklubi/Tõrva Astronomy Club",
      "license": "CC0",
      "originalDescription": "12P/Pons–Brooks is a periodiccomet with an orbital period of 71 years. It fits the classical definition of a Halley-type comet with an orbital period between 20 and 200 years, and is also one of the brightest known periodic comets, reaching an absolute visual magnitude ~5 in its approach to perihelion.=10.5px Comet Pon"
    }
  },
  "comet-shoemaker-levy-9": {
    "image": "https://images-assets.nasa.gov/image/PIA17007/PIA17007~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA17007",
      "author": "NASA, ESA, H. Weaver and E. Smith STScI and J. Trauger and R. Evans NASA Jet Propulsion Laboratory",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Comet Shoemaker-Levy 9 Approaching Jupiter in 1994 — This is a composite photo, assembled from separate images of Jupiter and comet Shoemaker-Levy 9, as imaged by the NASA/ESA Hubble Space Telescope in 1994."
    }
  },
  "comet-swift-tuttle": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/A466_1992-11-25_109PSwift-Tuttle.jpg/960px-A466_1992-11-25_109PSwift-Tuttle.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A466_1992-11-25_109PSwift-Tuttle.jpg",
      "author": "Landessternwarte Heidelberg-Königstuhl",
      "license": "CC0",
      "originalDescription": "Comet Swift-Tuttle on 25 November 1992, 18:22:30Z by the Calar Alto Schmidt telescope of Heidelberg Telescope. Exposure time 1140 s."
    }
  },
  "comet-tempel-1": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/PIA02142_Tempel_1_bottom_sharped.jpg/960px-PIA02142_Tempel_1_bottom_sharped.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:PIA02142_Tempel_1_bottom_sharped.jpg",
      "author": "NASA / Jet Propulsion Laboratory / University of Maryland",
      "license": "Public domain",
      "originalDescription": "This image shows comet Tempel 1 before Deep Impact's probe smashed into its surface. It is a composite of images taken by the probe's impactor targeting sensor. The Sun is to the right of the image and reveals terrain varying in brightness by a factor of two. Shadows and bright areas indicate surface topography. Smooth"
    }
  },
  "comet-tsuchinshan-atlas": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Comet_Tsuchinshan%E2%80%93ATLAS_over_Ohio_%28Composite%29.jpg/960px-Comet_Tsuchinshan%E2%80%93ATLAS_over_Ohio_%28Composite%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Comet_Tsuchinshan%E2%80%93ATLAS_over_Ohio_(Composite).jpg",
      "author": "Jim Vajda",
      "license": "CC BY 2.0",
      "originalDescription": "Tonight C/2023 A3 Tsuchinshan–ATLAS made a brief but memorable appearance after sunset and before the full moon overpowered it, making it just barely naked eye visible. This is a composite image. Technical: Lens: Samyang 135mm f2.0 Sky: 135mm, f2.8, ISO 100, 30 sec, tracked Foreground: 135mm f4, ISO 800, 10 sec Camera:"
    }
  },
  "comet-wild-2": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Wild2_3.jpg/960px-Wild2_3.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Wild2_3.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "Core of comet 81P/Wild . Several large depressed regions can be seen. Comet Wild 2 is about five kilometers (3.1 miles) in diameter. Taken by Stardust on January 2, 2004."
    }
  },
  "constellation-and": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Andromeda_IAU.svg/960px-Andromeda_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Andromeda_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Andromeda chart"
    }
  },
  "constellation-ant": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Antlia_IAU.svg/960px-Antlia_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Antlia_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Antlia chart"
    }
  },
  "constellation-aps": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Apus_IAU.svg/960px-Apus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Apus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Apus chart"
    }
  },
  "constellation-aql": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Aquila_IAU.svg/960px-Aquila_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Aquila_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Aquila chart"
    }
  },
  "constellation-aqr": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Aquarius_IAU.svg/960px-Aquarius_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Aquarius_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Aquarius chart"
    }
  },
  "constellation-ara": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Ara_IAU.svg/960px-Ara_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ara_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Ara chart"
    }
  },
  "constellation-ari": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Aries_IAU.svg/960px-Aries_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Aries_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Aries chart"
    }
  },
  "constellation-aur": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Auriga_IAU.svg/960px-Auriga_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Auriga_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Auriga chart"
    }
  },
  "constellation-boo": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Bo%C3%B6tes_IAU.svg/960px-Bo%C3%B6tes_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Bo%C3%B6tes_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Boötes chart"
    }
  },
  "constellation-cae": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Caelum_IAU.svg/960px-Caelum_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caelum_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Caelum chart"
    }
  },
  "constellation-cam": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Camelopardalis_IAU.svg/960px-Camelopardalis_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Camelopardalis_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Camelopardalis chart"
    }
  },
  "constellation-cap": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Capricornus_IAU.svg/960px-Capricornus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Capricornus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Capricornus chart"
    }
  },
  "constellation-car": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Carina_IAU.svg/960px-Carina_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Carina_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Carina chart"
    }
  },
  "constellation-cas": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Cassiopeia_IAU.svg/960px-Cassiopeia_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cassiopeia_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Cassiopeia chart."
    }
  },
  "constellation-cen": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Centaurus_IAU.svg/960px-Centaurus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Centaurus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Centaurus chart"
    }
  },
  "constellation-cep": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Cepheus_IAU.svg/960px-Cepheus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cepheus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Cepheus chart"
    }
  },
  "constellation-cet": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Cetus_IAU.svg/960px-Cetus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cetus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Cetus chart"
    }
  },
  "constellation-cha": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Chamaeleon_IAU.svg/960px-Chamaeleon_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Chamaeleon_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Chamaeleon chart"
    }
  },
  "constellation-cir": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Circinus_IAU.svg/960px-Circinus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Circinus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Circinus chart"
    }
  },
  "constellation-cma": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Canis_Major_IAU.svg/960px-Canis_Major_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Canis_Major_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Canis Major chart"
    }
  },
  "constellation-cmi": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Canis_Minor_IAU.svg/960px-Canis_Minor_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Canis_Minor_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Canis Minor chart, modified with Flamsteed stars that are part of asterism added."
    }
  },
  "constellation-cnc": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Cancer_IAU.svg/960px-Cancer_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cancer_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Cancer chart"
    }
  },
  "constellation-col": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Columba_IAU.svg/960px-Columba_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Columba_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Columba chart"
    }
  },
  "constellation-com": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Coma_Berenices_IAU.svg/960px-Coma_Berenices_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Coma_Berenices_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Coma Berenices chart"
    }
  },
  "constellation-cra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Corona_Australis_IAU.svg/960px-Corona_Australis_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Corona_Australis_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Corona Australis chart"
    }
  },
  "constellation-crb": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Corona_Borealis_IAU.svg/960px-Corona_Borealis_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Corona_Borealis_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Corona Borealis chart"
    }
  },
  "constellation-crt": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Crater_IAU.svg/960px-Crater_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Crater_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 4.0",
      "originalDescription": "IAU Crater chart"
    }
  },
  "constellation-cru": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Crux_IAU.svg/960px-Crux_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Crux_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Crux chart"
    }
  },
  "constellation-crv": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Corvus_IAU.svg/960px-Corvus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Corvus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Corvus chart"
    }
  },
  "constellation-cvn": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Canes_Venatici_IAU.svg/960px-Canes_Venatici_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Canes_Venatici_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Canes Venatici chart"
    }
  },
  "constellation-cyg": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Cygnus_IAU.svg/960px-Cygnus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cygnus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 4.0",
      "originalDescription": "IAU Cygnus chart"
    }
  },
  "constellation-del": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Delphinus_IAU.svg/960px-Delphinus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Delphinus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Delphinus chart"
    }
  },
  "constellation-dor": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Dorado_IAU.svg/960px-Dorado_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Dorado_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Dorado chart"
    }
  },
  "constellation-dra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Draco_IAU.svg/960px-Draco_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Draco_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Draco chart"
    }
  },
  "constellation-equ": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Equuleus_IAU.svg/960px-Equuleus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Equuleus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Equuleus chart"
    }
  },
  "constellation-eri": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Eridanus_IAU.svg/960px-Eridanus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eridanus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Eridanus chart"
    }
  },
  "constellation-for": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Fornax_IAU.svg/960px-Fornax_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Fornax_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Fornax chart"
    }
  },
  "constellation-gem": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Gemini_IAU.svg/960px-Gemini_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Gemini_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Gemini chart"
    }
  },
  "constellation-gru": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Grus_IAU.svg/960px-Grus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Grus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Grus chart"
    }
  },
  "constellation-her": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Hercules_IAU.svg/960px-Hercules_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hercules_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Hercules chart"
    }
  },
  "constellation-hor": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Horologium_IAU.svg/960px-Horologium_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Horologium_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Horologium chart"
    }
  },
  "constellation-hya": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Hydra_IAU.svg/960px-Hydra_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hydra_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Hydra chart"
    }
  },
  "constellation-hyi": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Hydrus_IAU.svg/960px-Hydrus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hydrus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Hydrus chart"
    }
  },
  "constellation-ind": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Indus_IAU.svg/960px-Indus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Indus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Indus chart"
    }
  },
  "constellation-lac": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Lacerta_IAU.svg/960px-Lacerta_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lacerta_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Lacerta chart"
    }
  },
  "constellation-leo": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Leo_IAU.svg/960px-Leo_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Leo_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Leo chart"
    }
  },
  "constellation-lep": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Lepus_IAU.svg/960px-Lepus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lepus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Lepus chart"
    }
  },
  "constellation-lib": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Libra_IAU.svg/960px-Libra_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Libra_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Libra chart"
    }
  },
  "constellation-lmi": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Leo_Minor_IAU.svg/960px-Leo_Minor_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Leo_Minor_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Leo Minor chart, modified with Flamsteed stars that are part of asterism added."
    }
  },
  "constellation-lup": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Lupus_IAU.svg/960px-Lupus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lupus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Lupus chart"
    }
  },
  "constellation-lyn": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Lynx_IAU.svg/960px-Lynx_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lynx_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Lynx chart"
    }
  },
  "constellation-lyr": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Lyra_IAU.svg/960px-Lyra_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lyra_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Lyra chart"
    }
  },
  "constellation-men": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Mensa_IAU.svg/960px-Mensa_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Mensa_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 4.0",
      "originalDescription": "IAU Mensa chart"
    }
  },
  "constellation-mic": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Microscopium_IAU.svg/960px-Microscopium_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Microscopium_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Microscopium chart"
    }
  },
  "constellation-mon": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Monoceros_IAU.svg/960px-Monoceros_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Monoceros_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Monoceros chart"
    }
  },
  "constellation-mus": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Musca_IAU.svg/960px-Musca_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Musca_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Musca chart"
    }
  },
  "constellation-nor": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Norma_IAU.svg/960px-Norma_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Norma_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Norma chart"
    }
  },
  "constellation-oct": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Octans_IAU.svg/960px-Octans_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Octans_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Octans chart"
    }
  },
  "constellation-oph": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Ophiuchus_IAU.svg/960px-Ophiuchus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ophiuchus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Ophiuchus chart"
    }
  },
  "constellation-pav": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Pavo_IAU.svg/960px-Pavo_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pavo_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Pavo chart"
    }
  },
  "constellation-peg": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Pegasus_IAU.svg/960px-Pegasus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pegasus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Pegasus chart"
    }
  },
  "constellation-per": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Perseus_IAU.svg/960px-Perseus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Perseus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Perseus chart"
    }
  },
  "constellation-phe": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Phoenix_IAU.svg/960px-Phoenix_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Phoenix_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Phoenix chart"
    }
  },
  "constellation-pic": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Pictor_IAU.svg/960px-Pictor_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pictor_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Pictor chart"
    }
  },
  "constellation-psa": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Piscis_Austrinus_IAU.svg/960px-Piscis_Austrinus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Piscis_Austrinus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Piscis Austrinus chart"
    }
  },
  "constellation-psc": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pisces_IAU.svg/960px-Pisces_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pisces_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Pisces chart"
    }
  },
  "constellation-pup": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Puppis_IAU.svg/960px-Puppis_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Puppis_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Puppis chart"
    }
  },
  "constellation-pyx": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Pyxis_IAU.svg/960px-Pyxis_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pyxis_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Pyxis chart"
    }
  },
  "constellation-ret": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Reticulum_IAU.svg/960px-Reticulum_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Reticulum_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Reticulum chart"
    }
  },
  "constellation-scl": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Sculptor_IAU.svg/960px-Sculptor_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sculptor_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Sculptor chart"
    }
  },
  "constellation-sco": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Scorpius_IAU.svg/960px-Scorpius_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Scorpius_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Scorpius chart"
    }
  },
  "constellation-sct": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Scutum_IAU.svg/960px-Scutum_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Scutum_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Scutum chart"
    }
  },
  "constellation-ser": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Serpens_Caput_IAU.svg/960px-Serpens_Caput_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Serpens_Caput_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Serpens Caput chart"
    }
  },
  "constellation-sex": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Sextans_IAU.svg/960px-Sextans_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sextans_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Sextans chart"
    }
  },
  "constellation-sge": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Sagitta_IAU.svg/960px-Sagitta_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sagitta_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Sagitta chart"
    }
  },
  "constellation-sgr": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Sagittarius_IAU.svg/960px-Sagittarius_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sagittarius_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Sagittarius chart"
    }
  },
  "constellation-tau": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Taurus_IAU.svg/960px-Taurus_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Taurus_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Taurus chart"
    }
  },
  "constellation-tel": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Telescopium_IAU.svg/960px-Telescopium_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Telescopium_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Telescopium chart"
    }
  },
  "constellation-tra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Triangulum_Australe_IAU.svg/960px-Triangulum_Australe_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Triangulum_Australe_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Triangulum Australe chart"
    }
  },
  "constellation-tri": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Triangulum_IAU.svg/960px-Triangulum_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Triangulum_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Triangulum chart"
    }
  },
  "constellation-tuc": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Tucana_IAU.svg/960px-Tucana_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Tucana_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Tucana chart"
    }
  },
  "constellation-uma": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Ursa_Major_IAU.svg/960px-Ursa_Major_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ursa_Major_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Ursa Major chart, also known as the Great Bear."
    }
  },
  "constellation-umi": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Ursa_Minor_IAU.svg/960px-Ursa_Minor_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ursa_Minor_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Ursa Minor chart"
    }
  },
  "constellation-vel": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Vela_IAU.svg/960px-Vela_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vela_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Vela chart"
    }
  },
  "constellation-vir": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Virgo_IAU.svg/960px-Virgo_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Virgo_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Virgo chart"
    }
  },
  "constellation-vol": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Volans_IAU.svg/960px-Volans_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Volans_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Volans chart"
    }
  },
  "constellation-vul": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Vulpecula_IAU.svg/960px-Vulpecula_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vulpecula_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "IAU Vulpecula chart"
    }
  },
  "cosmo-cmb": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Cosmic_Microwave_Background_%28CMB%29.jpeg/960px-Cosmic_Microwave_Background_%28CMB%29.jpeg",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cosmic_Microwave_Background_(CMB).jpeg",
      "author": "ESA and the Planck Collaboration",
      "license": "CC BY 4.0",
      "originalDescription": "This map of the Cosmic Microwave Background radiation, imprinted on the sky when the universe was 370,000 years old, shows tiny temperature fluctuations that correspond to regions of slightly different densities."
    }
  },
  "cosmo-cosmic-web": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Lyman_Alpha_Blobs-_Galaxies_Coming_of_Age_in_Cosmic_Blobs_%282009-labs_-_labs%29.tiff/lossy-page1-960px-Lyman_Alpha_Blobs-_Galaxies_Coming_of_Age_in_Cosmic_Blobs_%282009-labs_-_labs%29.tiff.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lyman_Alpha_Blobs-_Galaxies_Coming_of_Age_in_Cosmic_Blobs_(2009-labs_-_labs).tiff",
      "author": "Left panel: X-ray (NASA/CXC/Durham Univ./D.Alexander et al.); Optical (NASA/ESA/STScI/IoA/S.Chapman et al.); Lyman-alpha Optical (NAOJ/Subar",
      "license": "Public domain",
      "originalDescription": "A deep study of 29 gigantic blobs of hydrogen gas has been carried out with NASA's Chandra X-ray Observatory to identify the source of immense energy required to illuminate these structures. These mys"
    }
  },
  "cr-399": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/CR399_-_Brocchi%27s_Cluster_%2829449085766%29.png/960px-CR399_-_Brocchi%27s_Cluster_%2829449085766%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:CR399_-_Brocchi%27s_Cluster_(29449085766).png",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "Cr 399 - Brocchi's Cluster Credit: Giuseppe Donatiello This asterism (not a real star cluster) is made up of 10 stars from 5th to 7th magnitude which form a \"coathanger\". Many texts attribute the discovery of aasterism to the Italian astronomer Giovanni Battista Hodierna before 1654, but it is named after the American "
    }
  },
  "crab-pulsar": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Chandra-crab.jpg/960px-Chandra-crab.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Chandra-crab.jpg",
      "author": "Optical: NASA/HST/ASU/J. Hester et al. X-Ray: NASA/CXC/ASU/J. Hester et al.",
      "license": "Public domain",
      "originalDescription": "A composite image of the Crab Nebula showing the X-ray (blue), and optical (red) images superimposed. The size of the X-ray image is smaller because the higher energy X-ray emitting electrons radiate away their energy more quickly than the lower energy optically emitting electrons as they move."
    }
  },
  "cygnus-x1": {
    "image": "https://images-assets.nasa.gov/image/8003548/8003548~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/8003548",
      "author": "MSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "High Energy Astronomy Observatory (HEAO) — This image of the suspected Black Hole, Cygnus X-1, was the first object seen by the High Energy Astronomy Observatory (HEAO)-2/Einstein Observatory. According to the theories to date, one concept of a black hole is a star, perhaps 10 times more massive than the Sun, that has "
    }
  },
  "deimos": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Deimos-MRO.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Deimos-MRO.jpg",
      "author": "NASA/JPL-caltech/University of Arizona",
      "license": "Public domain",
      "originalDescription": "Color-enhanced image of Deimos, a moon of Mars, captured by the HiRISE instrument on the Mars Reconnaissance Orbiter on 21 Feb 2009. Cropped from source image."
    }
  },
  "dwarf-arrokoth": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Reworked_composite_image_of_Arrokoth.png/960px-Reworked_composite_image_of_Arrokoth.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Reworked_composite_image_of_Arrokoth.png",
      "author": "NASA/JHUAPL/SwRI/Roman Tkachenko",
      "license": "Public domain",
      "originalDescription": "Processed LORRI stack was colorized using low-res MVIC color data in NIRRB. High precision alignment of two observations with different geometry gives a pretty accurate colorization of this premodal KBO performed in two versions."
    }
  },
  "dwarf-haumea": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2b/Haumea_Hubble.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Haumea_Hubble.png",
      "author": "Renerpho",
      "license": "Public domain",
      "originalDescription": "Haumea and its satellites, imaged on June 30, 2015 by the Hubble Space Telescope"
    }
  },
  "dwarf-quaoar": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9b/Quaoar_hubble.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Quaoar_hubble.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "Photo which was used to measure size of Quaoar."
    }
  },
  "dwarf-sedna": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2a/Sedna-NASA.JPG",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sedna-NASA.JPG",
      "author": "This is the discovery image of Sedna taken with the Palomar Observatory's 48-inch Schmidt Telescope (now called the Samuel Oschin Telescope ",
      "license": "Public domain",
      "originalDescription": "Sedna was discovered from an image dated 2003-11-14 at coordinates 03 15 10.09 +05 38 16.5 . The 3 overexposed stars are apparent magnitude 13. The \"bright star\" near Sedna is apmag 14.9 and about the"
    }
  },
  "earth": {
    "image": "https://images-assets.nasa.gov/image/as17-148-22727/as17-148-22727~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/as17-148-22727",
      "author": "JSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "View of the Earth seen by the Apollo 17 crew traveling toward the moon — AS17-148-22727 (7 Dec. 1972) --- This view of Earth was seen by the Apollo 17 crew as they traveled toward the moon on their NASA lunar landing mission. This outstanding trans-lunar coast photograph extends from the Mediterranean Sea area to the A"
    }
  },
  "epsilon-lyrae": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/35/Epsilon_Lyrae_the_double-double.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Epsilon_Lyrae_the_double-double.jpg",
      "author": "Nikolay NIkolov",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Taken with Skymax 127 and Canon 250D"
    }
  },
  "eris": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/63/Eris_and_moon_Dysnomia_JWST_NIRCam.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eris_and_moon_Dysnomia_JWST_NIRCam.jpg",
      "author": "NASA/ESA/CSA JWST NIRCam; Ana Carolina de Souza Feliciano et al. & Melina Thévenot",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Dwarf planet Eris and moon Dysnomia imaged by JWST NIRCam on 23 August 2024 Filters: F070W, F115W, F210M proposal id: GO 6064 Principal Investigator: Ana Carolina de Souza Feliciano I created this image with SAO Image DS9 and Photoshop Elements"
    }
  },
  "eta-carinae": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Eta_Carinae.jpg/960px-Eta_Carinae.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eta_Carinae.jpg",
      "author": "Jon Morse (University of Colorado) & NASA Hubble Space Telescope",
      "license": "Public domain",
      "originalDescription": "(NASA News Release) A huge, billowing pair of gas and dust clouds are captured in this stunning NASA Hubble Space Telescope image of the supermassive star Eta Carinae. Using a combination of image processing techniques (dithering, subsampling and deconvolution), astronomers created one of the highest resolution images "
    }
  },
  "europa": {
    "image": "https://images-assets.nasa.gov/image/PIA19048/PIA19048~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA19048",
      "author": "NASA/JPL-Caltech/SETI Institute",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Europa Stunning Surface — The puzzling, fascinating surface of Jupiter icy moon Europa looms large in this newly-reprocessed [sic] color view, made from images taken by NASA Galileo spacecraft in the late 1990s. This is the color view of Europa from Galileo that sho"
    }
  },
  "exo-beta-pic-b": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Planet_Beta_Pictoris_seen_with_the_NACO_APP_%28ann1037c%29.tiff/lossy-page1-960px-Planet_Beta_Pictoris_seen_with_the_NACO_APP_%28ann1037c%29.tiff.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Planet_Beta_Pictoris_seen_with_the_NACO_APP_(ann1037c).tiff",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The planet Beta Pic b imaged at a wavelength of 4.05 micrometres with the VLT’s NACO instrument using the Apodising Phase Plate (APP) coronagraph on 3 April 2010. The “bad” (bright) side of the image is visible to the ri"
    }
  },
  "exo-hr8799b": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Exoplanet_Comparison_HR_8799_b.png/960px-Exoplanet_Comparison_HR_8799_b.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Exoplanet_Comparison_HR_8799_b.png",
      "author": "Aldaron , a.k.a. Aldaron",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Comparison of best-fit size of the exoplanet HR 8799 b with the Solar System planet Jupiter, as reported in the Open Exoplanet Catalogue [ 1 ] as of 2015-11-14. ↑ Open Exoplanet Catalogue ( 2015-11-14 ). Retrieved on 2015-11-14 ."
    }
  },
  "exo-pds-70b": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/PDS70c-CircumplanetaryDisk-20190711.jpg/960px-PDS70c-CircumplanetaryDisk-20190711.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:PDS70c-CircumplanetaryDisk-20190711.jpg",
      "author": "ALMA (ESO/NAOJ/NRAO) A. Isella; ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Composite image of PDS 70. Comparing new ALMA data to earlier VLT observations, astronomers determined that the young planet designated PDS 70 c has a circumplanetary disk, a feature that is strongly theorized to be the birthplace of moons. PDS 70 c is at a distance of 5.3 billion kilometers from its star, or approxima"
    }
  },
  "ic-10": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/IC10_-_Noirlab2013a.jpg/960px-IC10_-_Noirlab2013a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC10_-_Noirlab2013a.jpg",
      "author": "Credit: KPNO/NOIRLab/NSF/AURA Data obtained and processed by: P. Massey (Lowell Obs.), G. Jacoby, K. Olsen, & C. Smith (NOAO/AURA/NSF) Image",
      "license": "CC BY 4.0",
      "originalDescription": "Portrait of a Starburst Galaxy KPNO captures irregular starburst galaxy IC 10 in glorious detail This striking image from NOIRLab’s Kitt Peak National Observatory (KPNO) presents a portrait of the irregular galaxy IC 10, a disorderly starburst galaxy close to the Milky Way. As well as a population of bright young stars"
    }
  },
  "ic-1396": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Elephant%27s_Trunk_nebula.jpg/960px-Elephant%27s_Trunk_nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Elephant%27s_Trunk_nebula.jpg",
      "author": "Ram samudrala",
      "license": "CC BY 4.0",
      "originalDescription": "This is one of several images captured in 2018 by Ram Samudrala from his backyard. Details of the capture can be gotten from https://www.astrobin.com/users/ramdom/"
    }
  },
  "ic-1613": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Dwarf_galaxy_IC_1613.jpg/960px-Dwarf_galaxy_IC_1613.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Dwarf_galaxy_IC_1613.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "This image, captured with the OmegaCAM camera on ESO’s VLT Survey Telescope in Chile, shows an unusually clean small galaxy. IC 1613 contains very little cosmic dust, allowing astronomers to explore its contents with great clarity."
    }
  },
  "ic-1805": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Heart_Nebula_%282020-08-11%29.jpg/960px-Heart_Nebula_%282020-08-11%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Heart_Nebula_(2020-08-11).jpg",
      "author": "Ram samudrala",
      "license": "CC BY 4.0",
      "originalDescription": "Heart and Fishhead nebulae also includes: Cr30/Mel16/IC1824/NGC1027, IC1831, LBN646-48,50,55-57, and LDN1356,59-73. Total integration: 43.75 hours/2625 minutes (136x7m = ~16h for Ha + 92x7m = ~11h for O3 + 147x7m = ~17h for S2). Camera: QHY163M (16mp mono) CMOS cooled to -15 degrees C. Telescope: Stellarvue SV70T tripl"
    }
  },
  "ic-1848": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Celestial_Valentine.jpg/960px-Celestial_Valentine.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Celestial_Valentine.jpg",
      "author": "NASA/JPL-Caltech/Harvard-Smithsonian",
      "license": "Public domain",
      "originalDescription": "Generations of stars can be seen in this infrared portrait from NASA's Spitzer Space Telescope. In this wispy star-forming region, called W5, the oldest stars can be seen as blue dots in the centers of the two hollow cavities (other blue dots are background and foreground stars not associated with the region). Younger "
    }
  },
  "ic-2118": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Starless_witch_head_stack_ks_Final_4.jpg/960px-Starless_witch_head_stack_ks_Final_4.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Starless_witch_head_stack_ks_Final_4.jpg",
      "author": "Sousajp7",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Located at about 800 light-years away in the constellation of Eridanus, IC 2118, also known as the Witch Head Nebula, is a large faint reflection nebula which spans about 50 light-years and is made of fine interstellar dust particles that are reflecting the strong blue light of the blue-white supergiant star Rigel, in "
    }
  },
  "ic-342": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Euclid%E2%80%99s_view_of_spiral_galaxy_IC_342_ESA25170723.jpg/960px-Euclid%E2%80%99s_view_of_spiral_galaxy_IC_342_ESA25170723.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Euclid%E2%80%99s_view_of_spiral_galaxy_IC_342_ESA25170723.jpg",
      "author": "ESA/Euclid/Euclid Consortium/NASA image processing by J.-C. Cuillandre (CEA Paris-Saclay) G. Anselmi",
      "license": "CC BY-SA 3.0 igo",
      "originalDescription": "One of the first galaxies that Euclid observed is nicknamed the ‘Hidden Galaxy’. This galaxy, also known as IC 342 or Caldwell 5, is difficult to observe because it lies behind the busy disc of our Milky Way, and so dust, gas and stars obscure our view. Euclid could take this beautiful and sharp image thanks to its inc"
    }
  },
  "ic-405": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Flaming_Star_Nebula%2C_IC_405.png/960px-Flaming_Star_Nebula%2C_IC_405.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Flaming_Star_Nebula,_IC_405.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "Flaming Star Nebula (IC 405) captured with narrowband filters and processed in the Hubble Palette . Captured by amateur astronomer Chuck Ayoub in Redford, Michigan, USA."
    }
  },
  "ic-410": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/IC410_SHO.jpg/960px-IC410_SHO.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC410_SHO.jpg",
      "author": "Pierson Lipschultz",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Image of the Tadpole Nebula, also known as IC410. 4.5 Hours of exposure time in a SHO palette."
    }
  },
  "ic-434-horsehead": {
    "image": "https://esahubble.org/media/archives/images/large/heic1307a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1307a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "New infrared view of the Horsehead Nebula — Hubble’s 23rd anniversary image"
    }
  },
  "ic-443": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/IC443_Final_with_copyright.jpg/960px-IC443_Final_with_copyright.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC443_Final_with_copyright.jpg",
      "author": "Siderevs nuncivs",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Jellyfish nebula in the Hubble Palette"
    }
  },
  "ic-4665": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Poseidon%27s_Trident_August_11_2025.png/960px-Poseidon%27s_Trident_August_11_2025.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Poseidon%27s_Trident_August_11_2025.png",
      "author": "Minnastronomer",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Poseidon's Trident August 11 2025"
    }
  },
  "ic-4756": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/IC_4756_%2855485794486%29.jpg/960px-IC_4756_%2855485794486%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC_4756_(55485794486).jpg",
      "author": "Giuseppe Donatiello",
      "license": "CC0",
      "originalDescription": "IC 4756 Credit: Giuseppe Donatiello It is one of the most overlooked open clusters in the summer sky, despite being clearly visible to the naked eye as a large hazy patch along the Milky Way in the Serpens Cauda constellation. Given its very similar appearance to Praesepe and the Ptolemy Cluster (M7), it is likely that"
    }
  },
  "ic-5070": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Pelican_nebula_ic5070_ic5067.jpg/960px-Pelican_nebula_ic5070_ic5067.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pelican_nebula_ic5070_ic5067.jpg",
      "author": "Miodrag Sekulic",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Pelican nebula"
    }
  },
  "ic-5146": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/IC_5146_LRGB.png/960px-IC_5146_LRGB.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC_5146_LRGB.png",
      "author": "Outten Astrophotography",
      "license": "CC BY 4.0",
      "originalDescription": "Taken By Hunter Outten (Outten Astrophotography)"
    }
  },
  "inst-alma": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/ALMA_Antennas_on_Chajnantor.jpg/960px-ALMA_Antennas_on_Chajnantor.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ALMA_Antennas_on_Chajnantor.jpg",
      "author": "Iztok Bončina/ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Two of the Atacama Large Millimeter/submillimeter Array (ALMA) 12-metre antennas gaze at the sky at the observatory’s Array Operations Site (AOS), high on the Chajnantor plateau at an altitude of 5000 metres in the Chilean Andes. Eight antennas have been installed at the AOS since November 2009. More antennas will be i"
    }
  },
  "inst-chandra": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/STS-93_Deployment_of_Chandra.tiff/lossy-page1-960px-STS-93_Deployment_of_Chandra.tiff.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:STS-93_Deployment_of_Chandra.tiff",
      "author": "NASA/SAO",
      "license": "Public domain",
      "originalDescription": "This 70mm frame shows the Chandra X-ray Observatory backdropped against the darkness of space not long after its release from Columbia's payload bay. The primary duty of the STS-93 crew was to deploy the world's most powerful X-ray telescope. It was also one of the first actions of the crew, occurring just a few hours "
    }
  },
  "inst-dobson-reflector": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Dobsonian_telescope.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Dobsonian_telescope.jpg",
      "author": "James Stewart 669",
      "license": "Public domain",
      "originalDescription": "Dobsonian Telescope by James Stewart. Depicts a truss tube design."
    }
  },
  "inst-eht": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Event_Horizon_Telescope_Collaboration_%28testing-general-relativity-with-the-event-horizon%29.jpg/960px-Event_Horizon_Telescope_Collaboration_%28testing-general-relativity-with-the-event-horizon%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Event_Horizon_Telescope_Collaboration_(testing-general-relativity-with-the-event-horizon).jpg",
      "author": "D. Marrone/UofA",
      "license": "CC BY 4.0",
      "originalDescription": "The web of international telescopes that comprised the Event Horizon Telescope in 2019."
    }
  },
  "inst-elt": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Construction_site_of_the_Extremely_Large_Telescope_ann18093a.jpg/960px-Construction_site_of_the_Extremely_Large_Telescope_ann18093a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Construction_site_of_the_Extremely_Large_Telescope_ann18093a.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Construction site of the Extremely Large Telescope on Cerro Armazones in the Chilean Atacama Desert."
    }
  },
  "inst-euclid": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Euclid_Spacecraft_in_Cleanroom_%28PIA25783%29.jpg/960px-Euclid_Spacecraft_in_Cleanroom_%28PIA25783%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Euclid_Spacecraft_in_Cleanroom_(PIA25783).jpg",
      "author": "NASA Jet Propulsion Laboratory",
      "license": "Public domain",
      "originalDescription": "The ESA (European Space Agency) Euclid telescope, with contributions from NASA, is shown here on Friday 23 June, being secured to the adaptor of a SpaceX Falcon 9 rocket before launch. Black solar panels line the right s"
    }
  },
  "inst-hubble": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Hubble_2009_close-up_2.jpg/960px-Hubble_2009_close-up_2.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hubble_2009_close-up_2.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "An STS-125 crewmember aboard the Space Shuttle Atlantis captured this still image of the Hubble Space Telescope as the two spacecraft continue their relative separation on May 19, after having been linked together for the better part of a week."
    }
  },
  "inst-icecube": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/IceCube_Neutrino_Observatory_in_2023_02.jpg/960px-IceCube_Neutrino_Observatory_in_2023_02.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IceCube_Neutrino_Observatory_in_2023_02.jpg",
      "author": "Christopher Michel",
      "license": "CC BY-SA 4.0",
      "originalDescription": "IceCube Neutrino Observatory in 2023 by Christopher Michel"
    }
  },
  "inst-keck": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/KeckTelescopes-hi.png/960px-KeckTelescopes-hi.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:KeckTelescopes-hi.png",
      "author": "T. Wynne / JPL",
      "license": "Public domain",
      "originalDescription": "W. M. Keck Observatory"
    }
  },
  "inst-ligo": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/LLO_Control_Room.jpg/960px-LLO_Control_Room.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:LLO_Control_Room.jpg",
      "author": "Amber Stuver",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The LIGO Livingston control room as it was during Advanced LIGO's first observing run (O1). This panoramic was sewn together from several images."
    }
  },
  "inst-ska": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/2016_meerkat_06.png/960px-2016_meerkat_06.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:2016_meerkat_06.png",
      "author": "Square Kilometre Array Organisation (SKAO) / South African Radio Astronomy Observatory (SARAO)",
      "license": "CC BY 3.0",
      "originalDescription": "MeerKAT telescopes"
    }
  },
  "inst-sloan-sdss": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/63/NGC5681_-_SDSS_DR14.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC5681_-_SDSS_DR14.jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 4' × 4' (0.3\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    }
  },
  "inst-spitzer": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/300th_Delta_launches_with_Spitzer.jpg/960px-300th_Delta_launches_with_Spitzer.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:300th_Delta_launches_with_Spitzer.jpg",
      "author": "NASA or National Aeronautics and Space Administration",
      "license": "Public domain",
      "originalDescription": "NASA's Space Infrared Telescope Facility (SIRTF) lifts off from Launch Pad 17-B, Cape Canaveral Air Force Station, on Aug. 25, 2003 at 1:35:39 a.m. EDT. SIRTF will obtain images and spectra by detecting the infrared ener"
    }
  },
  "inst-tess": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Cofia_Falcon_9_TESS_04.jpg/960px-Cofia_Falcon_9_TESS_04.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cofia_Falcon_9_TESS_04.jpg",
      "author": "NASA/Frankie Martin",
      "license": "Public domain",
      "originalDescription": "The payload fairing for NASA's Transiting Exoplanet Survey Satellite (TESS) is being prepared for the move to the Payload Hazardous Servicing Facility at the agency's Kennedy Space Center in Florida. Inside the facility,"
    }
  },
  "inst-vera-rubin": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Vera_C_Rubin_Observatory_in_the_Snow_%28IMG_0315-CC%29.jpg/960px-Vera_C_Rubin_Observatory_in_the_Snow_%28IMG_0315-CC%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vera_C_Rubin_Observatory_in_the_Snow_(IMG_0315-CC).jpg",
      "author": "NOIRLab/NSF/AURA/C. Corco",
      "license": "CC BY 4.0",
      "originalDescription": "Vera C. Rubin Observatory on Cerro Pachón during a snowy day."
    }
  },
  "inst-vlt": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Paranal_and_the_Pacific_at_sunset_%28dsc4088%2C_retouched%2C_cropped%29.jpg/960px-Paranal_and_the_Pacific_at_sunset_%28dsc4088%2C_retouched%2C_cropped%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Paranal_and_the_Pacific_at_sunset_(dsc4088,_retouched,_cropped).jpg",
      "author": "ESO/G. Hüdepohl ( atacamaphoto.com )",
      "license": "CC BY 4.0",
      "originalDescription": "The setting Sun dips below the horizon of the Pacific Ocean, bathing the Paranal platform in light in this amazing aerial image from the Atacama Desert in northern Chile. The Cerro Paranal mountain top is home to the world’s most advanced ground-based facility for astronomy, hosting the four 8.2-metre Unit Telescopes o"
    }
  },
  "jupiter": {
    "image": "https://esahubble.org/media/archives/images/large/heic1410a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1410a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Jupiter and its shrunken Great Red Spot"
    }
  },
  "jwst": {
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001653/GSFC_20171208_Archive_e001653~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e001653",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Webb Telescope Flight Mirrors Delivered to NASA — Technicians and scientists check out one of the Webb telescope's first two flight mirrors in the clean room at NASA's Goddard Space Flight Center in Greenbelt, Md. Credit: NASA/Chris Gunn ----- The first two of the 18 primary mirrors to"
    }
  },
  "m1": {
    "image": "https://esahubble.org/media/archives/images/large/heic0515a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0515a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Most detailed image of the Crab Nebula"
    }
  },
  "m10": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/3/39/M10_H%C3%B6cherl.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M10_H%C3%B6cherl.jpg",
      "author": "Manfred Höcherl",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Globular cluster Messier 10 in Ophiuchus"
    }
  },
  "m100": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Messier_100_%E2%80%94_Grand_Design_Splendour.jpg/960px-Messier_100_%E2%80%94_Grand_Design_Splendour.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_100_%E2%80%94_Grand_Design_Splendour.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Spiral galaxies are usually very aesthetically appealing objects, and never more so than when they appear face-on. And this image is a particularly splendid example: it is the grand design spiral galaxy Messier 100, located in the southern part of the constellation of Coma Berenices, and lying about 55 million light-ye"
    }
  },
  "m101": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/M101_hires_STScI-PRC2006-10a.jpg/960px-M101_hires_STScI-PRC2006-10a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M101_hires_STScI-PRC2006-10a.jpg",
      "author": "Credit: Image: European Space Agency & NASA Acknowledgements: Project Investigators for the original Hubble data: K.D. Kuntz (GSFC), F. Bres",
      "license": "CC BY 4.0",
      "originalDescription": "The galaxy Messier 101 (M101, also known as NGC 5457 and also nicknamed the Pinwheel Galaxy) lies in the northern circumpolar constellation, Ursa Major (The Great Bear), at a distance of about 21 million light-years from Earth. This is one of the largest and most detailed photos of a spiral galaxy that have been releas"
    }
  },
  "m102": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/M102_PS.jpg/960px-M102_PS.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M102_PS.jpg",
      "author": "Sboone61",
      "license": "CC0",
      "originalDescription": "Messier 102 with NGC5862 and NGC5870 to the right."
    }
  },
  "m103": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/M103_Mazur.jpg/960px-M103_Mazur.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M103_Mazur.jpg",
      "author": "Jim Mazur",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 103 in Cassiopeia"
    }
  },
  "m104": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Sombrero_Galaxy_%28heic2506a%29.jpg/960px-Sombrero_Galaxy_%28heic2506a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Sombrero_Galaxy_(heic2506a).jpg",
      "author": "ESA/Hubble & NASA, K. Noll",
      "license": "CC BY 4.0",
      "originalDescription": "Located around 30 million light-years away in the constellation Virgo , the Sombrero Galaxy is instantly recognisable. Viewed nearly edge on, the galaxy’s softly luminous bulge and sharply outlined disc resemble the rounded crown and broad brim of the Mexican hat from which the galaxy gets its name.Though the Sombrero "
    }
  },
  "m105": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Messier105_-_HST_-_Potw1901a.jpg/960px-Messier105_-_HST_-_Potw1901a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier105_-_HST_-_Potw1901a.jpg",
      "author": "Credit: ESA/Hubble & NASA, C. Sarazin et al.",
      "license": "CC BY 4.0",
      "originalDescription": "The heart of the Lion It might appear featureless and unexciting at first glance, but NASA/ESA Hubble Space Telescope observations of this elliptical galaxy — known as Messier 105 — show that the stars near the galaxy’s centre are moving very rapidly. Astronomers have concluded that these stars are zooming around a sup"
    }
  },
  "m106": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Messier_106_visible_and_infrared_composite.jpg/960px-Messier_106_visible_and_infrared_composite.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_106_visible_and_infrared_composite.jpg",
      "author": "NASA, ESA, the Hubble Heritage Team (STScI/AURA), and R. Gendler (for the Hubble Heritage Team). Acknowledgment: J. GaBany",
      "license": "Public domain",
      "originalDescription": "A spiral galaxy with a secret The NASA/ESA Hubble Space Telescope – with a little help from an amateur astronomer – has produced one of the best views yet of nearby spiral galaxy Messier 106. Located a little over 20 million light-years away, practically a neighbour by cosmic standards, Messier 106 is one of the bright"
    }
  },
  "m107": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Messier_107_Hubble_WikiSky.jpg/960px-Messier_107_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_107_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "Messier 107 globular cluster by Hubble Space Telescope; 3.5′ view"
    }
  },
  "m108": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Messier108_-_SDSS_DR_14_%28panorama%29.jpg/960px-Messier108_-_SDSS_DR_14_%28panorama%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier108_-_SDSS_DR_14_(panorama).jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 12' x 6,3' (0.3515625\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    }
  },
  "m109": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/M109_%28noao-m109hatfield%29.jpg/960px-M109_%28noao-m109hatfield%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M109_(noao-m109hatfield).jpg",
      "author": "KPNO/NOIRLab/NSF/AURA/George Hatfield and Flynn Haase",
      "license": "CC BY 4.0",
      "originalDescription": "M109 is a very dim barred spiral galaxy. Both the central nucleus and outer arms are fairly smooth- devoid of hotspots of star formation. It is estimated that this galaxy is 50 million light years away from us. This image does well to show some detail in the bluer arms with a more yellow interior. To do this galaxy jus"
    }
  },
  "m11": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Eso1430a.jpg/960px-Eso1430a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eso1430a.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Wild Ducks Take Flight in Open Cluster The Wide Field Imager on the MPG/ESO 2.2-metre telescope at ESO’s La Silla Observatory in Chile has taken this beautiful image, dappled with blue stars, of one of the most star-rich open clusters currently known — Messier 11, also known as NGC 6705 or the Wild Duck Cluster. Messie"
    }
  },
  "m110": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Not_So_Dead_After_All_%2848763200193%29.jpg/960px-Not_So_Dead_After_All_%2848763200193%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Not_So_Dead_After_All_(48763200193).jpg",
      "author": "European Space Agency",
      "license": "CC BY 2.0",
      "originalDescription": "Many of the best-loved galaxies in the cosmos are remarkably large, close, massive, bright, or beautiful, often with an unusual or intriguing structure or history. However, it takes all kinds to make a Universe — as demonstrated by this Hubble Picture of the Week of Messier 110. Messier 110 may not look like much, but "
    }
  },
  "m12": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/M12_Adam_Block.jpg/960px-M12_Adam_Block.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M12_Adam_Block.jpg",
      "author": "Adam Block",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Globular cluster Messier 12 in Ophiuchus"
    }
  },
  "m13-hercules": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/M13-Globular-Cluster.png/960px-M13-Globular-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M13-Globular-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M13, the Great Globular Cluster in Hercules. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M13 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Ex"
    }
  },
  "m14": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Messier_14.jpg/960px-Messier_14.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_14.jpg",
      "author": "NOIRLAB / NSF / AURA",
      "license": "CC BY 4.0",
      "originalDescription": "M14 is a somewhat looser globular cluster than many, with a very small ellipticity (deviation from being exactly circular on the sky). Appearing in the constellation Ophiuchus, it is about 29000 light-years away and about 72 light-years across. This picture was made from CCD images taken at the KPNO 0.9-meter telescope"
    }
  },
  "m15": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg/960px-M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M15_Globular_Cluster_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
      "author": "Ngc1535",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Optics 32-inch Schulman Telescope (RCOS) Camera SBIG STX16803 CCD Camera Filters Astrodon Gen II Dates December 2015 Location Mount Lemmon SkyCenter Exposure RGB = 2 : 2 : 2 Hours Acquisition Astronomer Control Panel (ACP), Maxim DL/CCD (Cyanogen), FlatMan XL (Alnitak) Processing CCDStack, Photoshop, PixInsight Credit "
    }
  },
  "m16": {
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000842/GSFC_20171208_Archive_e000842~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e000842",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Hubble Goes High Def to Revisit the Iconic 'Pillars of Creation' — This NASA Hubble Space Telescope image, taken in near-infrared light, transforms the pillars into eerie, wispy silhouettes, which are seen against a background of myriad stars. The near-infrared light can penetrate much of the gas and dust, revealing st"
    }
  },
  "m17": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/VST_image_of_the_spectacular_star-forming_region_Messier_17_%28Omega_Nebula%29.jpg/960px-VST_image_of_the_spectacular_star-forming_region_Messier_17_%28Omega_Nebula%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:VST_image_of_the_spectacular_star-forming_region_Messier_17_(Omega_Nebula).jpg",
      "author": "ESO/INAF-VST/OmegaCAM. Acknowledgement: OmegaCen/Astro-WISE/Kapteyn Institute",
      "license": "CC BY 4.0",
      "originalDescription": "The first released VST image shows the spectacular star-forming region Messier 17, also known as the Omega Nebula or the Swan Nebula, as it has never been seen before. This vast region of gas, dust and hot young stars lies in the heart of the Milky Way in the constellation of Sagittarius (The Archer). The VST field of "
    }
  },
  "m18": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/64/Messier_18.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_18.jpg",
      "author": "Fabian Rodriguez Frustaglia",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 18 in Sagittarius"
    }
  },
  "m19": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/M19-Cluster.png/960px-M19-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M19-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 19. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M19 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2.5 hours"
    }
  },
  "m2": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Messier2_-_HST_-_Potw1913a.jpg/960px-Messier2_-_HST_-_Potw1913a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier2_-_HST_-_Potw1913a.jpg",
      "author": "Credit: ESA/Hubble & NASA, G. Piotto et al.",
      "license": "CC BY 4.0",
      "originalDescription": "The largest of its kind Star clusters are commonly featured in cosmic photoshoots, and are also well-loved by the keen eye of the NASA/ESA Hubble Space Telescope. These large gatherings of celestial gems are striking sights — and the subject of this Picture of the Week, Messier 2, is certainly no exception. Messier 2 i"
    }
  },
  "m20": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Trifid_Nebula_%28noirlab2521ah%29.jpg/960px-Trifid_Nebula_%28noirlab2521ah%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Trifid_Nebula_(noirlab2521ah).jpg",
      "author": "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "The star-forming Trifid Nebula, also known as Messier 20, as imaged by NSF–DOE Vera C. Rubin Observatory. The Trifid Nebula is an unusual combination of an open cluster of stars, an emission nebula (the pink region), a reflection nebula (the blue region), and a dark nebula (the dark regions)."
    }
  },
  "m21": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Trifid_and_Lagoon_Nebulae_Excerpt-_Messier_21_%28noirlab2521ag%29.jpg/960px-Trifid_and_Lagoon_Nebulae_Excerpt-_Messier_21_%28noirlab2521ag%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Trifid_and_Lagoon_Nebulae_Excerpt-_Messier_21_(noirlab2521ag).jpg",
      "author": "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "The open star cluster Messier 21 as imaged by NSF–DOE Vera C. Rubin Observatory. Located near the Trifid Nebula, Messier 21 is relatively young and tightly packed with small, dim stars."
    }
  },
  "m22": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/The_crammed_centre_of_Messier_22.jpg/960px-The_crammed_centre_of_Messier_22.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_crammed_centre_of_Messier_22.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "This image shows the centre of the globular cluster Messier 22, also known as M22, as observed by the NASA/ESA Hubble Space Telescope. Globular clusters are spherical collections of densely packed stars, relics of the early years of the Universe, with ages of typically 12 to 13 billion years. This is very old consideri"
    }
  },
  "m23": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/M23_Open_Star_Cluster.png/960px-M23_Open_Star_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M23_Open_Star_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M23, an open star cluster in the Milky Way. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M23 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exp"
    }
  },
  "m24": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c4/Messier_24_Colombari_crop_invert.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_24_Colombari_crop_invert.jpg",
      "author": "Roberto Colombari",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Messier 24 is the Small Sagittarius Star Cloud"
    }
  },
  "m25": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/M025.jpg/960px-M025.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M025.jpg",
      "author": "Starhopper",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Object: M25 Optic: NON1000 (200/1000mm Newton f5), GPU Corrector Mount: Skywatcher AZ-EQ6 Camera: ZWO ASI 1600MM-C @ -20°C, Gain 75, Offset 15 Filter: ZWO EFW 7x36mm, Baader 36mm Filter Exposure: total 48min, L 7x2min + 3x3min from RGB, R 3x2min, G 3x2min, B 3x2min 327xBias, 48x Darks, 31x Flat(L:R:G:B) Color: LRGB Cap"
    }
  },
  "m26": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Messier_26_Cluster.png/960px-Messier_26_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_26_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 26. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M26 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2 hours"
    }
  },
  "m27": {
    "image": "https://cdn.eso.org/images/screen/eso9846a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso9846a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The Dumbbell Nebula — Image Archive"
    }
  },
  "m28": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/M28_-_HST-U-V-IR.jpg/960px-M28_-_HST-U-V-IR.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M28_-_HST-U-V-IR.jpg",
      "author": "Credits: NASA, ESA, STScI, R. Buonanno (Universita di Roma Tor Vergata), K. Gebhardt (University of Texas at Austin), J. Grindlay (Harvard U",
      "license": "Public domain",
      "originalDescription": "Messier 28 M28 is a globular cluster located 17,900 light-years away from Earth in the constellation Sagittarius. It was discovered by Charles Messier in 1764. With an apparent magnitude of 7.7, the cluster appears as a faint patch of light through a pair of binoculars. Large telescopes can resolve its individual stars"
    }
  },
  "m29": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Messier_29.jpg/960px-Messier_29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_29.jpg",
      "author": "Veryoldphotons",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Obtained with 360mm f/7.5 RC telescope."
    }
  },
  "m3": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_%28M3%29.jpg/960px-NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_%28M3%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_Hubble_Spots_Star-Spangled_Cosmic_Scene_(M3).jpg",
      "author": "NASA, ESA, and A. Sarajedini (Florida Atlantic University); Processing: Gladys Kober (NASA/Catholic University of America)",
      "license": "Public domain",
      "originalDescription": "This image from NASA's Hubble Space Telescope shows Messier 3, a densely packed cluster of stars whose origins may be a merger between globular clusters in the early universe."
    }
  },
  "m30": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Lessons_from_a_stellar_instructor_%28potm2610a%29.jpg/960px-Lessons_from_a_stellar_instructor_%28potm2610a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lessons_from_a_stellar_instructor_(potm2610a).jpg",
      "author": "ESA/Hubble & NASA, M. Libralato, G. Piotto, A. Sarajedini",
      "license": "CC BY 4.0",
      "originalDescription": "Lessons from a stellar instructor"
    }
  },
  "m31-andromeda": {
    "image": "https://esahubble.org/media/archives/images/screen/heic1502a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1502a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Sharpest ever view of the Andromeda Galaxy"
    }
  },
  "m32": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/M32_Francione_inverted.jpg/960px-M32_Francione_inverted.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M32_Francione_inverted.jpg",
      "author": "Fabrizio Francione",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Dwarf galaxy Messier 32 in Andromeda"
    }
  },
  "m33": {
    "image": "https://cdn.eso.org/images/screen/eso1424a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso1424a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "VST snaps a very detailed view of the Triangulum Galaxy — Image Archive"
    }
  },
  "m34": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/M34_Mazur.jpg/960px-M34_Mazur.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M34_Mazur.jpg",
      "author": "Jim Mazur",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 34 in Perseus"
    }
  },
  "m35": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/M35_and_NGC_2158.png/960px-M35_and_NGC_2158.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M35_and_NGC_2158.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "M35 (Shoe-Buckle Cluster) left-center. To its lower right is the open cluster NGC 2158. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 2158 and M35 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6"
    }
  },
  "m36": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/M36-pinwheel-cluster.png/960px-M36-pinwheel-cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M36-pinwheel-cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M36 - the Pinwheel Cluster showing bright, young B-type stars. Captured by amateur astronomer Chuck Ayoub. Target: Messier 36 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2.17 hours"
    }
  },
  "m37": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/M37_Star_Cluster.png/960px-M37_Star_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M37_Star_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 37. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M37 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2.5 hours"
    }
  },
  "m38": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg/960px-IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:IC_410_-_IC_417_-_NGC_1912_in_Auriga.jpg",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "IC 405 - NGC 1893/IC 410 - IC 417 - NGC 1912 in Auriga Credit: Giuseppe Donatiello J2000.0 RA 05h 16m 05s Dec +34° 27′ 49″ IC 405 (SH 2-229, Caldwell 31) is an emission/reflection nebula in Auriga at about 1,500 light-years known as the Flaming Star Nebula. It surrounds the irregular variable star AE Aurigae and is loc"
    }
  },
  "m39": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/M39-Star-Cluster.png/960px-M39-Star-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M39-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M39. Some stars are thought to be spectral type B blue giants. Captured by amateur astronomer Chuck Ayoub. Target: Messier 39 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 3 hours Lo"
    }
  },
  "m4": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Globular_star_cluster_Messier_4.jpg/960px-Globular_star_cluster_Messier_4.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Globular_star_cluster_Messier_4.jpg",
      "author": "ESO Imaging Survey",
      "license": "CC BY 4.0",
      "originalDescription": "This image from the Wide Field Imager attached to the MPG/ESO 2.2-metre telescope at ESO’s La Silla Observatory shows the spectacular globular star cluster Messier 4. This great ball of ancient stars is one of the closest of such stellar systems to the Earth and appears in the constellation of Scorpius (The Scorpion) c"
    }
  },
  "m40": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/M40_%28Winnecke_4%29_%28noao-m40%29.jpg/960px-M40_%28Winnecke_4%29_%28noao-m40%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M40_(Winnecke_4)_(noao-m40).jpg",
      "author": "NOIRLab/ NSF /AURA",
      "license": "CC BY 4.0",
      "originalDescription": "M40 is a faint double star cataloged by Messier while searching for a nebula reported in error by Hevelius. This indicates some of the shortcomings of Messier's work which, while ground breaking and of inestimable value, was somewhat less than systematic. The pair was re-observed in 1863 and entered in the catalog comp"
    }
  },
  "m41": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/M41-Open-Cluster-of-Stars.png/960px-M41-Open-Cluster-of-Stars.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M41-Open-Cluster-of-Stars.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M41 - an open cluster of stars called 'The Little Beehive'. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M41 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533"
    }
  },
  "m42-orion": {
    "image": "https://esahubble.org/media/archives/images/screen/heic0601a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0601a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble&#39;s sharpest view of the Orion Nebula"
    }
  },
  "m43": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/M43_HST.jpg/960px-M43_HST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M43_HST.jpg",
      "author": "NASA, ESA, M. Robberto (Space Telescope Science Institute/ESA) and the Hubble Space Telescope Orion Treasury Project Team",
      "license": "Public domain",
      "originalDescription": "De Mairan's Nebula , M43, NGC 1982. Part of the Orion Nebula M42."
    }
  },
  "m44": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/M44-Star-Cluster.png/960px-M44-Star-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M44-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "The Beehive Cluster, M44, is an open cluster in the constellation Cancer and one of the nearest open clusters to Earth. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M44 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount"
    }
  },
  "m46": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/5/5c/M46-star-cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M46-star-cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M46, an open cluster of stars and a planetary nebula - NGC 2438. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M46 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI"
    }
  },
  "m47": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/M47-Star-Cluster.png/960px-M47-Star-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M47-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 47. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M47 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2 hours"
    }
  },
  "m48": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/M48_Mazur.jpg/960px-M48_Mazur.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M48_Mazur.jpg",
      "author": "Jim Mazur",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 48 in Hydra"
    }
  },
  "m49": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Messier_49-Rubin_Observatory.png/960px-Messier_49-Rubin_Observatory.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_49-Rubin_Observatory.png",
      "author": "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "This annotated First Look image of the Virgo Cluster was captured by NSF–DOE Vera C. Messier 49 (file name transposed) Unless otherwise noted in the caption information for an image, the credit line should be \"RubinObs/NOIRLab/SLAC/NSF/DOE/AURA.\" Media Use Policyː https://rubinobservatory.org/gallery/media-policy"
    }
  },
  "m5": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/M5-Messier-5.png/960px-M5-Messier-5.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M5-Messier-5.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "M5 Globular Cluster and the bright star '5 Ser' below it. Captured by amateur astronomer Chuck Ayoub. Target: M5 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2 hours"
    }
  },
  "m50": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/M50_Open_Star_Cluster.png/960px-M50_Open_Star_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M50_Open_Star_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is M50, an open cluster of stars. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: M50 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2"
    }
  },
  "m51": {
    "image": "https://esahubble.org/media/archives/images/large/heic0506a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0506a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Out of this whirl: The Whirlpool Galaxy (M51) and companion galaxy"
    }
  },
  "m52": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Messier_52_M52_NGC_7654_Cassiopeia%2C_with_a_TSAPO65Q_%2851668515734%29.jpg/960px-Messier_52_M52_NGC_7654_Cassiopeia%2C_with_a_TSAPO65Q_%2851668515734%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_52_M52_NGC_7654_Cassiopeia,_with_a_TSAPO65Q_(51668515734).jpg",
      "author": "Rudy Kokich",
      "license": "Public domain",
      "originalDescription": "Messier 52 M52 NGC 7654 Cassiopeia, with a TSAPO65Q M52 (NGC 7654) is a bright open cluster in Cassiopeia, discovered by Charles Messier on September 7, 1774. It contains 100 confirmed and 193 probable members. While the"
    }
  },
  "m53": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Messier53_-_SDSS_DR14_%28panorama%29.jpg/960px-Messier53_-_SDSS_DR14_%28panorama%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier53_-_SDSS_DR14_(panorama).jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 12' x 12' (0.3515625\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    }
  },
  "m54": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Messier_54_HST.jpg/960px-Messier_54_HST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_54_HST.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 3.0",
      "originalDescription": "The object shown in this beautiful Hubble image, dubbed Messier 54, could be just another globular cluster, but this dense and faint group of stars was in fact the first globular cluster found that is outside our galaxy. Discovered by the famous astronomer Charles Messier in 1778, Messier 54 belongs to a satellite of t"
    }
  },
  "m55": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Messier_55_VISTA.jpg/960px-Messier_55_VISTA.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_55_VISTA.jpg",
      "author": "ESO/J. Emerson/VISTA",
      "license": "CC BY 4.0",
      "originalDescription": "This striking view of the globular star cluster Messier 55 in the constellation of Sagittarius (The Archer) was obtained in infrared light with the VISTA survey telescope at ESO’s Paranal Observatory in Chile. This vast ball of ancient stars is located at a distance of about 17 000 light-years from Earth."
    }
  },
  "m56": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Messier_56_Hubble_WikiSky.jpg/960px-Messier_56_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_56_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "Messier 56 by Hubble Space Telescope. 3.6′ view"
    }
  },
  "m57": {
    "image": "https://esahubble.org/media/archives/images/large/heic1310a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1310a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble image of the Ring Nebula (Messier 57)"
    }
  },
  "m58": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/M58s_%28visible%29.jpg/960px-M58s_%28visible%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M58s_(visible).jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "Picture Details: Optics 32-inch Schulman Telescope (RC Optical Systems), Acquired remotely Camera SBIG STX 16803 CCD Camera Filters AstroDon Gen II Dates January 2012 Location Mount Lemmon SkyCenter Exposure LRGB = 240:70:70:70 minutes Acquisition ACP Observatory Control Software (DC-3 Dreams),TheSky (Software Bisque),"
    }
  },
  "m59": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Messier59_-_HST_-_Potw1921a.jpg/960px-Messier59_-_HST_-_Potw1921a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier59_-_HST_-_Potw1921a.jpg",
      "author": "Credit: ESA/Hubble & NASA, L. Ho et al.",
      "license": "CC BY 4.0",
      "originalDescription": "Bucking the trend This luminous orb is the galaxy NGC 4621, better known as Messier 59. As this latter moniker indicates, the galaxy was listed in the famous catalogue of deep-sky objects compiled by French comet-hunter Charles Messier in 1779. However, German astronomer Johann Gottfried Koehler is credited with discov"
    }
  },
  "m6": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Messier_6_-_The_Butterfly_Cluster.jpg/960px-Messier_6_-_The_Butterfly_Cluster.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_6_-_The_Butterfly_Cluster.jpg",
      "author": "Giuseppe Donatiello from Oria (Brindisi), Italy",
      "license": "CC0",
      "originalDescription": "RADEC 17 40 20.000 -32 15 12.0 Messier 6 (NGC 6405) is an open cluster in Scorpius. The first astronomer to report the Butterfly Cluster's existence was the Italian Giovanni Battista Hodierna in 1654. Wu et al. (2009) found a distance estimate of 1,590 light-years and real spatial dimension of some 12 light years."
    }
  },
  "m60": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Arp116_Hubble.jpg/960px-Arp116_Hubble.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Arp116_Hubble.jpg",
      "author": "NASA, ESA",
      "license": "CC BY 3.0",
      "originalDescription": "This NASA/ESA Hubble Space Telescope image shows the peculiar galaxy pair called Arp 116. Arp 116 is composed of a giant elliptical galaxy known as Messier 60, and a much smaller spiral galaxy, NGC 4647. Astronomers have long tried to determine whether these two galaxies are actually interacting. Although they overlap "
    }
  },
  "m61": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/A_hungry_starburst_galaxy.jpg/960px-A_hungry_starburst_galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_hungry_starburst_galaxy.jpg",
      "author": "ESA/Hubble & NASA Acknowledgement: Det58",
      "license": "CC BY 4.0",
      "originalDescription": "This new Hubble picture is the sharpest ever image of the core of spiral galaxy Messier 61. Taken using the High Resolution Channel of Hubble's Advanced Camera for Surveys, the central part of the galaxy is shown in striking detail. Also known as NGC 4303, this galaxy is roughly 100 000 light-years across, comparable i"
    }
  },
  "m62": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Messier62_-_HST_-_Potw1915a.jpg/960px-Messier62_-_HST_-_Potw1915a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier62_-_HST_-_Potw1915a.jpg",
      "author": "Credit: ESA/Hubble & NASA, S. Anderson et al.",
      "license": "CC BY 4.0",
      "originalDescription": "Comet or cluster? Most globular clusters are almost perfectly spherical collections of stars — but Messier 62 breaks the mould. The 12-billion-year-old cluster is distorted, and stretches out on one side to form a comet-like shape with a bright head and extended tail. As one of the closest globular clusters to the cent"
    }
  },
  "m63": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/M63_%28NGC_5055%29.jpg/960px-M63_%28NGC_5055%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M63_(NGC_5055).jpg",
      "author": "NASA/ESA - The Hubble Legacy Archive (HLA): Space Telescope Science Institute (STScI), the Space Telescope European Coordinating Facility (S",
      "license": "Public domain",
      "originalDescription": "Spiral galaxy M63 (NGC 5055), by HST (450 and 814 nm)."
    }
  },
  "m64": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/NGC_4826_-_HST.png/960px-NGC_4826_-_HST.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4826_-_HST.png",
      "author": "Judy Schmidt from USA",
      "license": "CC BY 2.0",
      "originalDescription": "Here's an old favorite galaxy that I'm glad to have had the chance to process some new observations for. This is also known as the Black Eye galaxy, and is among the most striking galaxies that Hubble has looked at. Previously a Hubble Heritage image release , new imagery is around 2.5 times the resolution of the old W"
    }
  },
  "m65": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Messier_65_through_the_years.jpg/960px-Messier_65_through_the_years.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_65_through_the_years.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "Public domain",
      "originalDescription": "The 1st of March 1780 was a particularly productive night for Charles Messier. Combing the constellation of Leo for additions to his grand astronomical catalogue, he struck on not one, but two, new objects. One of those objects is seen here: Messier 65. \"Nebula discovered in Leo: It is very faint and contains no star,\""
    }
  },
  "m66": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Phot-33c-03-fullres.jpg/960px-Phot-33c-03-fullres.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Phot-33c-03-fullres.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Colour composite image of the spiral galaxy M 66 (or NGC 3627) obtained with the FORS1 and FORS2 multi-mode instruments (at VLT MELIPAL and YEPUN, respectively). NGC 3627 is located in the constellation Leo (The Lion). It is a beautiful spiral with a well-developed central bulge. It also displays large-scale dust lanes"
    }
  },
  "m67": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/M67-Star-Cluster.png/960px-M67-Star-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M67-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 67. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M67 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2 hours"
    }
  },
  "m68": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Messier_68_Hubble_WikiSky.jpg/960px-Messier_68_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_68_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "Messier 68 globular cluster by Hubble Space Telescope; 3.32′ view"
    }
  },
  "m69": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Cosmic_riches.jpg/960px-Cosmic_riches.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cosmic_riches.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 3.0",
      "originalDescription": "This dazzling image shows the globular cluster Messier 69, or M 69 for short, as viewed through the NASA/ESA Hubble Space Telescope. Globular clusters are dense collections of old stars. In this picture, foreground stars look big and golden when set against the backdrop of the thousands of white, silvery stars that mak"
    }
  },
  "m7": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/The_star_cluster_Messier_7.jpg/960px-The_star_cluster_Messier_7.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_star_cluster_Messier_7.jpg",
      "author": "Credit: ESO",
      "license": "CC BY 3.0",
      "originalDescription": "The star cluster Messier 7 This 2014 image from the Wide Field Imager on the MPG/ESO 2.2-metre telescope at ESO’s La Silla Observatory in Chile, shows the bright star cluster Messier 7, also known as NGC 6475. Easily spotted by the naked eye in the direction of the tail of the constellation of Scorpius (The Scorpion), "
    }
  },
  "m70": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Messier70-HST-Potw1215a.jpg/960px-Messier70-HST-Potw1215a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier70-HST-Potw1215a.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "In this image, the NASA/ESA Hubble Space Telescope has captured the brilliance of the compact centre of Messier 70, a globular cluster. Quarters are always tight in globular clusters, where the mutual hold of gravity binds together hundreds of thousands of stars in a small region of space. Having this many shining star"
    }
  },
  "m71": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Messier_71%2C_an_Unusual_Globular_Cluster.jpg/960px-Messier_71%2C_an_Unusual_Globular_Cluster.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_71,_an_Unusual_Globular_Cluster.jpg",
      "author": "ESA/Hubble and NASA",
      "license": "CC BY 3.0",
      "originalDescription": "This spectacular NASA/ESA Hubble Space Telescope image shows a bright scattering of stars in the small constellation of Sagitta (the Arrow). This is the centre of the globular cluster Messier 71, a great ball of ancient stars on the edge of our galaxy around 13 000 light-years from Earth. M71 is around 27 light-years a"
    }
  },
  "m72": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/M72_Hubble_WikiSky.jpg/960px-M72_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M72_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "Messier 72 globular cluster by Hubble Space Telescope; 3.44′ view"
    }
  },
  "m73": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fb/Messier_73_wikisky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_73_wikisky.jpg",
      "author": "Digitized Sky Survey 2",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Asterism Messier 73 in Aquarius, cropped from Wikisky"
    }
  },
  "m74": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Webb_and_Hubble%E2%80%99s_Views_of_Spiral_Galaxy_NGC_628_%282024-105%29.png/960px-Webb_and_Hubble%E2%80%99s_Views_of_Spiral_Galaxy_NGC_628_%282024-105%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Webb_and_Hubble%E2%80%99s_Views_of_Spiral_Galaxy_NGC_628_(2024-105).png",
      "author": "Image: NASA, ESA, CSA, STScI, Janice Lee (STScI), Thomas Williams (Oxford), PHANGS Team",
      "license": "Public domain",
      "originalDescription": "Face-on spiral galaxy, NGC 628, is split diagonally in this image: The James Webb Space Telescope’s observations appear at top left, and the Hubble Space Telescope’s on bottom right. Webb and Hubble’s images show a striking contrast, an inverse of darkness and light. Why? Webb’s observations combine near- and mid-infra"
    }
  },
  "m75": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Crowded_cluster_Messier_75.jpg/960px-Crowded_cluster_Messier_75.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Crowded_cluster_Messier_75.jpg",
      "author": "ESA/Hubble & NASA, F. Ferraro et al.",
      "license": "CC BY 4.0",
      "originalDescription": "This sparkling burst of stars is Messier 75. It is a globular cluster: a spherical collection of stars bound together by gravity. Clusters like this orbit around galaxies and typically reside in their outer and less-crowded areas, gathering to form dense communities in the galactic suburbs. Messier 75 lies in the const"
    }
  },
  "m76": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Little_Dumbbell_Nebula_M76_by_Goran_Nilsson%2C_Wim_van_Berlo_%26_Liverpool_Telescope.jpg/960px-Little_Dumbbell_Nebula_M76_by_Goran_Nilsson%2C_Wim_van_Berlo_%26_Liverpool_Telescope.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Little_Dumbbell_Nebula_M76_by_Goran_Nilsson,_Wim_van_Berlo_%26_Liverpool_Telescope.jpg",
      "author": "Göran Nilsson, Wim van Berlo & The Liverpool Telescope",
      "license": "CC BY-SA 4.0",
      "originalDescription": "HaRGB image of The Little Dumbbell Nebula (M76). Data from the Liverpool Telescope (a 2 m RC telescope on La Palma) processed by Göran Nilsson and Wim van Berlo. 150 exposures totalling 4.2 hours"
    }
  },
  "m77": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Messier_77_spiral_galaxy_by_HST.jpg/960px-Messier_77_spiral_galaxy_by_HST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_77_spiral_galaxy_by_HST.jpg",
      "author": "NASA, ESA & A. van der Hoeven",
      "license": "Public domain",
      "originalDescription": "Hubble Space Telescope image of Messier 77 spiral galaxy. A version of this image won second place in the Hubble’s Hidden Treasures Image Processing Competition ."
    }
  },
  "m78": {
    "image": "https://cdn.eso.org/images/screen/eso1105a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso1105a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Messier 78: a reflection nebula in Orion — Image Archive"
    }
  },
  "m79": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/A_snowstorm_of_stars.jpg/960px-A_snowstorm_of_stars.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_snowstorm_of_stars.jpg",
      "author": "NASA and ESA Acknowledgement: S. Djorgovski (Caltech) and F. Ferraro (University of Bologna)",
      "license": "CC BY 4.0",
      "originalDescription": "It’s beginning to look a lot like Christmas in this NASA/ESA Hubble Space Telescope image of a blizzard of stars, which resembles a swirling storm in a snow globe. These stars make up the globular cluster Messier 79, located about 40 000 light-years from Earth in the constellation of Lepus (The Hare). Globular clusters"
    }
  },
  "m8": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/VST_images_the_Lagoon_Nebula.jpg/960px-VST_images_the_Lagoon_Nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:VST_images_the_Lagoon_Nebula.jpg",
      "author": "ESO/VPHAS+ team",
      "license": "CC BY 4.0",
      "originalDescription": "The VLT Survey Telescope (VST) at ESO's Paranal Observatory in Chile has captured this richly detailed new image of the Lagoon Nebula. This giant cloud of gas and dust is creating intensely bright young stars, and is home to young stellar clusters. This image is a tiny part of just one of eleven public surveys of the s"
    }
  },
  "m80": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Messier_80_Cluster.png/960px-Messier_80_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_80_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is Messier 80. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: M80 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 2 hours"
    }
  },
  "m81": {
    "image": "https://esahubble.org/media/archives/images/screen/heic0710a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0710a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Hubble photographs grand design spiral galaxy M81"
    }
  },
  "m82": {
    "image": "https://esahubble.org/media/archives/images/large/heic0604a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0604a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The magnificent starburst galaxy Messier 82"
    }
  },
  "m83": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/The_Outskirts_of_the_Southern_Pinwheel_Galaxy_%28noirlab2429a%29.jpg/960px-The_Outskirts_of_the_Southern_Pinwheel_Galaxy_%28noirlab2429a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_Outskirts_of_the_Southern_Pinwheel_Galaxy_(noirlab2429a).jpg",
      "author": "CTIO/NOIRLab/DOE/NSF/AURA Image processing: T.A. Rector (University of Alaska Anchorage/NSF NOIRLab), D. de Martin (NSF NOIRLab) & M. Zamani",
      "license": "CC BY 4.0",
      "originalDescription": "Twelve million light-years away lies the galactic masterpiece Messier 83, also known as the Southern Pinwheel Galaxy . Its swirling spiral arms display a high rate of star formation and host six detected supernovae. This image was captured with the Department of Energy-fabricated Dark Energy Camera , mounted on the U.S"
    }
  },
  "m84": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/A_fascinating_core.jpg/960px-A_fascinating_core.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_fascinating_core.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "This NASA/ESA Hubble Space Telescope image captures the galaxy Messier 84 — also known as NGC 4374 — an object from the Messier catalogue, published in its final version in 1781 by Charles Messier. This elliptical galaxy was discovered in March 1781 and lies about 60 million light-years away from Earth in the constella"
    }
  },
  "m85": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Messier85_-_HST_-_Potw1905a.jpg/960px-Messier85_-_HST_-_Potw1905a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier85_-_HST_-_Potw1905a.jpg",
      "author": "Credit: ESA/Hubble & NASA, R. O'Connell",
      "license": "CC BY 4.0",
      "originalDescription": "The darkness within? This atmospheric image shows a galaxy named Messier 85, captured in all its delicate, hazy glory by the NASA/ESA Hubble Space Telescope. Messier 85 slants through the constellation of Coma Berenices (Berenice’s Hair), and lies around 50 million light-years from Earth. It was first discovered by Cha"
    }
  },
  "m86": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Beacon_of_Light_Messier_86.jpg/960px-Beacon_of_Light_Messier_86.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Beacon_of_Light_Messier_86.jpg",
      "author": "ESA/Hubble & NASA, P. Cote et al.",
      "license": "CC BY 4.0",
      "originalDescription": "This image from the NASA/ESA Hubble Space Telescope shows the galaxy Messier 86. Despite its being discovered over 235 years ago by astronomer Charles Messier, the morphological classification of Messier 86 remains unclear; astronomers are still debating over whether it is either elliptical or lenticular (the latter be"
    }
  },
  "m87": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Messier_87_Hubble_WikiSky.jpg/960px-Messier_87_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_87_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "The galactic core of Messier 87 as imaged by the Hubble Space Telescope . This is a composite image of visible and infrared observations in order to resolve the blue jet. The field of view is about 1.5 arc minutes across, the jet extends to about a third of an arc minute (or 20 arc seconds) with a width of about 2 arc "
    }
  },
  "m88": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/bf/M88_2022_revision.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M88_2022_revision.jpg",
      "author": "Ngc1535",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The spiral galaxy M88 taken by Adam Block from the Mount Lemmon SkyCenter (University of Arizona)."
    }
  },
  "m89": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Messier89_-_HST_-_Potw1902a.tif/lossy-page1-960px-Messier89_-_HST_-_Potw1902a.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier89_-_HST_-_Potw1902a.tif",
      "author": "ESA/Hubble and NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Messier Monday This huge ball of stars — around 100 billion in total — is an elliptical galaxy located some 55 million light-years away from us. Known as Messier 89, this galaxy appears to be perfectly spherical; this is unusual for elliptical galaxies, which tend to be elongated ellipsoids. The apparently spherical na"
    }
  },
  "m9": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Globular_cluster_Messier_9_%28captured_by_the_Hubble_Space_Telescope%29.tif/lossy-page1-960px-Globular_cluster_Messier_9_%28captured_by_the_Hubble_Space_Telescope%29.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Globular_cluster_Messier_9_(captured_by_the_Hubble_Space_Telescope).tif",
      "author": "NASA & ESA",
      "license": "CC BY 4.0",
      "originalDescription": "This image from the NASA/ESA Hubble Space Telescope shows the globular cluster Messier 9 . Hubble’s image resolves stars right into the centre of the cluster, and clearly shows they have different colours. Redder colours signify lower surface temperatures, while blue stars are extremely hot."
    }
  },
  "m90": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Messier_90_-_HST.png/960px-Messier_90_-_HST.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_90_-_HST.png",
      "author": "Judy Schmidt from USA",
      "license": "CC BY 2.0",
      "originalDescription": "Also known as M90 or Messier 90, this spiral galaxy exhibits less star formation than usual due to a phenomenon called ram pressure stripping. Gas that could have collapsed to form stars was instead stripped away as the galaxy moved through the intracluster medium between galaxies. Space may be mostly empty, but a gala"
    }
  },
  "m91": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/M91_wfc3_4_crop_v2_final.jpg/960px-M91_wfc3_4_crop_v2_final.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M91_wfc3_4_crop_v2_final.jpg",
      "author": "NASA, ESA, and J. Lee (California Institute of Technology)",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Image of M91 taken by Hubble’s Wide Field Camera 3"
    }
  },
  "m92": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/M92_Hubble_WikiSky.jpg/960px-M92_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M92_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "en:Messier 92 globular cluster by en:Hubble Space Telescope ; 1.44′ view"
    }
  },
  "m93": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/M93_Eguivar.jpg/960px-M93_Eguivar.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M93_Eguivar.jpg",
      "author": "Sergio Eguivar",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Open cluster Messier 93 in Puppis"
    }
  },
  "m94": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Messier_94.jpg/960px-Messier_94.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_94.jpg",
      "author": "R Jay Gabany (Blackbird Obs.)",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Beautiful spiral galaxy M94 (Messier 94) lies a mere 15 million light-years distant in the northern constellation of the hunting dogs, Canes Venatici. A popular target for astronomers, the brighter inner part of the face-on galaxy is about 30,000 light-years across. Traditionally, deep images have been interpreted as s"
    }
  },
  "m95": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/The_VLT_goes_lion_hunting.jpg/960px-The_VLT_goes_lion_hunting.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_VLT_goes_lion_hunting.jpg",
      "author": "ESO",
      "license": "CC BY 3.0",
      "originalDescription": "The Very Large Telescope has captured another member of the Leo I group of galaxies, in the constellation of Leo (The Lion). The galaxy Messier 95 stands boldly face-on, offering an ideal view of its spiral structure. The spiral arms form an almost perfect circle around the galactic centre before they spread out, creat"
    }
  },
  "m96": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Messier_96_as_Seen_with_DESI_Legacy_Survey_%28noirlab2620a%29.jpg/960px-Messier_96_as_Seen_with_DESI_Legacy_Survey_%28noirlab2620a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_96_as_Seen_with_DESI_Legacy_Survey_(noirlab2620a).jpg",
      "author": "DESI Legacy Imaging Surveys/LBNL/DOE & KPNO/CTIO/NOIRLab/NSF/AURA Image processing: M. Rodriguez (Gemini Observatory/NSF NOIRLab), J. Miller",
      "license": "CC BY 4.0",
      "originalDescription": "Among the nearly four billion objects in the DESI Legacy Imaging Surveys’ map is Messier 96 (NGC 3368), a majestic spiral galaxy nestled in the constellation Leo approximately 35 million light-years from Earth. Spanning 100,000 light-years, slightly larger than our own Milky Way in size, it’s the brightest member of th"
    }
  },
  "m97": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Noao-m97.tif/lossy-page1-500px-Noao-m97.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Noao-m97.tif",
      "author": "NOIRLab / NSF / AURA",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Planetary nebula Messier 97"
    }
  },
  "m98": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Messier_98.jpg/960px-Messier_98.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Messier_98.jpg",
      "author": "ESO Acknowledgements: Flickr user jbarring",
      "license": "CC BY 4.0",
      "originalDescription": "The colour blue has many associations — coldness, sadness, serenity. However, the colour holds a completely different meaning for astronomers, as demonstrated by the edge-on spiral galaxy Messier 98. Messier 98, also known as NGC 4192, is located approximately 50 million light-years away in the constellation of Coma Be"
    }
  },
  "m99": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/83/M99s_crop.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M99s_crop.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Crop of M99s.jpg, a file already on Commons"
    }
  },
  "makemake": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/29/Makemake_and_its_moon.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Makemake_and_its_moon.jpg",
      "author": "NASA, ESA, and A. Parker and M. Buie (Southwest Research Institute)",
      "license": "CC BY 4.0",
      "originalDescription": "This Hubble Space Telescope image reveals the first moon ever discovered around the dwarf planet Makemake. The tiny moon, located just above Makemake in this image, is barely visible because it is almost lost in the glare of the very bright dwarf planet. The moon, nicknamed MK 2, is roughly 160 kilometres wide and orbi"
    }
  },
  "mars": {
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000333/GSFC_20171208_Archive_e000333~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e000333",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Hubble Takes Mars Portrait Near Close Approach — Mars is looking mighty fine in this portrait nabbed by the Hubble Space Telescope on a near close approach! Read more: go.nasa.gov/1rWYiBT The Hubble Space Telescope is more well kno"
    }
  },
  "mel-111": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/ASY-MB0124-Coma-Star-Cluster.jpg/960px-ASY-MB0124-Coma-Star-Cluster.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ASY-MB0124-Coma-Star-Cluster.jpg",
      "author": "Alberto Pisabarro",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Coma Star Cluster, Melotte 111"
    }
  },
  "mel-20": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Melotte_20_-_Alpha_Persei_Cluster_%2855467173213%29.jpg/960px-Melotte_20_-_Alpha_Persei_Cluster_%2855467173213%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Melotte_20_-_Alpha_Persei_Cluster_(55467173213).jpg",
      "author": "Giuseppe Donatiello",
      "license": "CC0",
      "originalDescription": "Melotte 20 - Alpha Persei Cluster Credit: Giuseppe Donatiello Despite its ease of observation and astrophysical interest, this cluster centered on the star Mirfak is largely overlooked. It is more properly a stellar association, or rather, a comoving group (Perseus Moving Group), with an age between 50 and 70 million y"
    }
  },
  "mercury": {
    "image": "https://images-assets.nasa.gov/image/PIA11364/PIA11364~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA11364",
      "author": "NASA/Johns Hopkins University Applied Physics Laboratory/Arizona State University/Carnegie Institution of Washington",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Mercury True Color is in the Eye of the Beholder — Mercury True Color is in the Eye of the Beholder"
    }
  },
  "met-allende": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/AllendeMeteorite.jpg/960px-AllendeMeteorite.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:AllendeMeteorite.jpg",
      "author": "H. Raab",
      "license": "CC BY-SA 3.0",
      "originalDescription": "A 520g individual of the Allende meteorite shower. Allende is a carbonaceous chondrite (CV3) that fell on 1969 February 8 in Mexico. This specimen is approx. 8 centimeters wide. Note the patches of dull black fusion crust. Severals condrules and CAIs can be seen embedded in the gray matrix."
    }
  },
  "met-barringer": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Meteor_Crater_-_Arizona.jpg/960px-Meteor_Crater_-_Arizona.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Meteor_Crater_-_Arizona.jpg",
      "author": "National Map Seamless Server",
      "license": "Public domain",
      "originalDescription": "This image has a resolution of 2 meters per pixel, and illumination is from the right. Layers of exposed limestone and sandstone are visible just beneath the crater rim, as are large stone blocks excavated by the impact."
    }
  },
  "met-chelyabinsk": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Chelyabinsk_meteor_parts_with_ruler.jpg/960px-Chelyabinsk_meteor_parts_with_ruler.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Chelyabinsk_meteor_parts_with_ruler.jpg",
      "author": "Alexander Sapozhnikov",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Parts of meteor which flied over Chelyabinsk oblast (region), Russia at February 15, 2013. Parts found in Yetkulsky district of Chelyabinsk region by expedition of Chelyabinsk state university."
    }
  },
  "met-hoba": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Hoba_meteorite_%2815682150765%29.jpg/960px-Hoba_meteorite_%2815682150765%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hoba_meteorite_(15682150765).jpg",
      "author": "Sergio Conti from Montevecchia (LC), Italia",
      "license": "CC BY-SA 2.0",
      "originalDescription": "Hoba meteorite. Grootfontein, Namibia."
    }
  },
  "met-murchison": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Murchison_crop.jpg/960px-Murchison_crop.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Murchison_crop.jpg",
      "author": "User:Basilicofresco",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Murchison meteorite at the The National Museum of Natural History (Washington)"
    }
  },
  "milky-way": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/ESO-VLT-Laser-phot-33a-07.jpg/960px-ESO-VLT-Laser-phot-33a-07.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ESO-VLT-Laser-phot-33a-07.jpg",
      "author": "ESO/ Y. Beletsky",
      "license": "CC BY 4.0",
      "originalDescription": "Image of the night sky above Paranal, Chile on 21 July 2007, taken by ESO astronomer Yuri Beletsky. A wide band of stars and dust clouds, spanning more than 100 degrees on the sky, is seen. This is the Milky Way, the galaxy to which we belong. At the centre of the image, two bright objects are visible. The brightest is"
    }
  },
  "mira": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/A_Wide-field_view_of_the_sky_around_a_field_studied_in_the_MASSIV_survey_%28eso1212d%29%28cropped%29.jpg/960px-A_Wide-field_view_of_the_sky_around_a_field_studied_in_the_MASSIV_survey_%28eso1212d%29%28cropped%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_Wide-field_view_of_the_sky_around_a_field_studied_in_the_MASSIV_survey_(eso1212d)(cropped).jpg",
      "author": "Digitized Sky Survey 2. Acknowledgment: Davide De Martin.",
      "license": "CC BY 4.0",
      "originalDescription": "This image shows a photographic view created from the Digitized Sky Survey 2 of part of the constellation of Cetus (The Sea Monster). The bright red star at the upper right is the famous variable star Mira (Omicron Ceti) and towards the lower left is the region of space studied in a new survey, using ESO’s VLT and the "
    }
  },
  "mis-apollo-11": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/A_Man_on_the_Moon%2C_AS11-40-5903_%28cropped%29.jpg/960px-A_Man_on_the_Moon%2C_AS11-40-5903_%28cropped%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_Man_on_the_Moon,_AS11-40-5903_(cropped).jpg",
      "author": "Neil A. Armstrong",
      "license": "Public domain",
      "originalDescription": "Apollo 11 Hasselblad image from film magazine 40/S - EVA. The image of astronaut Neil Armstrong photographing astronaut Aldrin is clearly seen in the reflections on the helmet visor of astronaut Aldrin. Astronaut Armstrong, the Lunar Module Eagle , and the shadow cast by Aldrin are mirrored in the reflection. Astronaut"
    }
  },
  "mis-artemis": {
    "image": "https://images-assets.nasa.gov/image/KSC-20210427-PH-KLS01_0103/KSC-20210427-PH-KLS01_0103~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/KSC-20210427-PH-KLS01_0103",
      "author": "KSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Artemis I Core Stage Arrival at KSC — The Pegasus barge, carrying the mighty Space Launch System (SLS) core stage, arrives at NASA’s Kennedy Space Center in Florida on April 27, 2021, after journeying from the agency’s Stennis Space Center in Mississippi. The core stage is the"
    }
  },
  "mis-bepicolombo": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/BepiColombo_stack_cropped.jpg/960px-BepiColombo_stack_cropped.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:BepiColombo_stack_cropped.jpg",
      "author": "ESA–C. Carreau",
      "license": "CC BY-SA 3.0 igo",
      "originalDescription": "The complete BepiColombo spacecraft stack on 5 July 2017. From bottom to top: the Mercury Transfer Module (sitting on top of a cone-shaped adapter, and with one folded solar array visible to the right); the Mercury Planetary Orbiter (with the folded solar array seen towards the left, with red protective cover), and the"
    }
  },
  "mis-cassini": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Titan_IV_with_Cassini-Huygens_launches_with_Liberty_Star_vessel_in_foreground.jpg/960px-Titan_IV_with_Cassini-Huygens_launches_with_Liberty_Star_vessel_in_foreground.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Titan_IV_with_Cassini-Huygens_launches_with_Liberty_Star_vessel_in_foreground.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "A seven-year journey to the ringed planet Saturn begins with the liftoff of a Titan IVB/Centaur carrying the Cassini orbiter and its attached Huygens probe. This spectacular streak shot was taken from Hangar AF on Cape C"
    }
  },
  "mis-change-4": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/ChangE-4_-_PCAM.png/960px-ChangE-4_-_PCAM.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ChangE-4_-_PCAM.png",
      "author": "CSNA/Siyu Zhang/ Kevin M. Gill",
      "license": "CC BY 2.0",
      "originalDescription": "The Chang’e-4 lander imaged by the Yutu-2 rover on the lunar far side. [1]"
    }
  },
  "mis-curiosity": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Curiosity_Self-Portrait_at_%27Big_Sky%27_Drilling_Site.jpg/960px-Curiosity_Self-Portrait_at_%27Big_Sky%27_Drilling_Site.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Curiosity_Self-Portrait_at_%27Big_Sky%27_Drilling_Site.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "This self-portrait of NASA's Curiosity Mars rover shows the vehicle at the \"Big Sky\" site, where its drill collected the mission's fifth taste of Mount Sharp. The scene combines dozens of images taken during the 1,126th Martian day, or sol, of Curiosity's work during Mars (Oct. 6, 2015, PDT), by the Mars Hand Lens Imag"
    }
  },
  "mis-dart": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/51619406234_b05ef2464f_o_Dart_Spacecraft_Launch_Configuration.jpg/960px-51619406234_b05ef2464f_o_Dart_Spacecraft_Launch_Configuration.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:51619406234_b05ef2464f_o_Dart_Spacecraft_Launch_Configuration.jpg",
      "author": "USSF 30 Space Wing/Aaron Taubman",
      "license": "Public domain",
      "originalDescription": "Technicians lower NASA’s Double Asteroid Redirection Test (DART) spacecraft onto a work stand inside the Astrotech Space Operations Facility at Vandenberg Space Force Base in California on Oct. 4, 2021. Once secured on i"
    }
  },
  "mis-europa-clipper": {
    "image": "https://images-assets.nasa.gov/image/KSC-20241012-PH-SPX01_0004/KSC-20241012-PH-SPX01_0004~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/KSC-20241012-PH-SPX01_0004",
      "author": "KSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "SpaceX Europa Clipper Rollout & Vertical — NASA’s Europa Clipper spacecraft attached to SpaceX’s Falcon Heavy rocket, rolls to Launch Pad 39A on Saturday, Oct. 12, 2024, at NASA’s Kennedy Space Center in Florida ahead of launch to Jupiter’s icy moon, Europa. The spacecraft will complete nearly 50 flybys of Europa to de"
    }
  },
  "mis-galileo": {
    "image": "https://images-assets.nasa.gov/image/s34-71-00r/s34-71-00r~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/s34-71-00r",
      "author": "JSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "STS-34 Galileo spacecraft / IUS deployment sequence in OV-104's payload bay — During STS-34 mission, the Galileo spacecraft mounted atop the inertial upper stage (IUS) is tilted to a 58-degree deployment position by the airborne support equipment (ASE) aft frame tilt actuator (AFTA) table in Atlantis', Orbiter Vehicl"
    }
  },
  "mis-hayabusa2": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Hayabusa2_Ion_thruster.jpg/960px-Hayabusa2_Ion_thruster.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hayabusa2_Ion_thruster.jpg",
      "author": "DLR German Aerospace Center",
      "license": "CC BY 2.0",
      "originalDescription": "Der effiziente Ionenantrieb dient dem Wechsel der Umlaufbahnen. Eines von vier Triebwerken dient als Backup."
    }
  },
  "mis-iss": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/The_station_pictured_from_the_SpaceX_Crew_Dragon_5.jpg/960px-The_station_pictured_from_the_SpaceX_Crew_Dragon_5.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_station_pictured_from_the_SpaceX_Crew_Dragon_5.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "The station pictured from the SpaceX Crew Dragon jsc2021e064211_alt (Dec. 8, 2021) --- This mosaic depicts the International Space Station pictured from the SpaceX Crew Dragon Endeavour during a fly around of the orbiting lab that took place following its undocking from the Harmony module’s space-facing port on Nov. 8,"
    }
  },
  "mis-juice": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/ESA_Juice_launch.jpg/960px-ESA_Juice_launch.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ESA_Juice_launch.jpg",
      "author": "Benoît Seignovert",
      "license": "CC0",
      "originalDescription": "Ariane 5 VA260 launch seen from Ibis viewpoint in Kourou at 13 km from the launchpad. The rocket successfully put the ESA Juice spacecraft into a 8 years trajectory toward Jupiter."
    }
  },
  "mis-juno": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Juno_spacecraft_atop_his_Atlas_V-551_launch_vehicle_2011-6212.jpg/960px-Juno_spacecraft_atop_his_Atlas_V-551_launch_vehicle_2011-6212.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Juno_spacecraft_atop_his_Atlas_V-551_launch_vehicle_2011-6212.jpg",
      "author": "Kim Shiflett",
      "license": "Public domain",
      "originalDescription": "NASA's Juno spacecraft, enclosed in its payload fairing atop a United Launch Alliance Atlas V-551 launch vehicle, stands on its seaside launch pad at Space Launch Complex 41 on Cape Canaveral Air Force Station in Florida"
    }
  },
  "mis-lucy": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Lucy_Spacecraft_Launch_%28NHQ202110160013%29.jpg/960px-Lucy_Spacecraft_Launch_%28NHQ202110160013%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lucy_Spacecraft_Launch_(NHQ202110160013).jpg",
      "author": "NASA Headquarters / NASA/Bill Ingalls",
      "license": "Public domain",
      "originalDescription": "A United Launch Alliance Atlas V rocket with the Lucy spacecraft aboard launches from Space Launch Complex 41, Saturday, Oct. 16, 2021, at Cape Canaveral Space Force Station in Florida. Lucy will be the first spacecraft "
    }
  },
  "mis-mariner-10": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/NASM-A19830006000-NASM2019-01579.jpg/960px-NASM-A19830006000-NASM2019-01579.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NASM-A19830006000-NASM2019-01579.jpg",
      "author": "National Air and Space Museum",
      "license": "CC0",
      "originalDescription": "Mariner 10, A19830006000, (Smithsonian Photo by Eric Long) [_T8A4238] [NASM2019-01579]"
    }
  },
  "mis-new-horizons": {
    "image": "https://images-assets.nasa.gov/image/KSC-05pd2410/KSC-05pd2410~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/KSC-05pd2410",
      "author": "KSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "KSC-05pd2410 — KENNEDY SPACE CENTER, FLA. - In the clean room at KSC’s Payload Hazardous Servicing Facility, the New Horizons spacecraft is prepared for a media event. Photographers and reporters will be able to photograph the New Horizons spacecraft and"
    }
  },
  "mis-osiris-rex": {
    "image": "https://images-assets.nasa.gov/image/NHQ202309240016/NHQ202309240016~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/NHQ202309240016",
      "author": "HQ",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "OSIRIS-REx Sample Return — Curation teams process the sample return capsule from NASA’s OSIRIS-REx mission in a cleanroom, Sunday, Sept. 24, 2023, at the Department of Defense's Utah Test and Training Range. The sample was collected from the asteroid Bennu in October"
    }
  },
  "mis-parker-solar": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/A_NASA_Delta_IV_Heavy_rocket_launches_the_Parker_Solar_Probe_%2829097299447%29.jpg/960px-A_NASA_Delta_IV_Heavy_rocket_launches_the_Parker_Solar_Probe_%2829097299447%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_NASA_Delta_IV_Heavy_rocket_launches_the_Parker_Solar_Probe_(29097299447).jpg",
      "author": "U.S. Department of Defense Current Photos Petty Officer 3rd Class Devin Bowser/U.S. Naval Research Laboratory",
      "license": "Public domain",
      "originalDescription": "A NASA Delta IV Heavy rocket launches the Parker Solar Probe from Space Launch Complex 37 at Cape Canaveral Air Force Station, Florida, Aug. 11, 2018. U.S. Naval Research Laboratory’s (NRL) Wide-Field Imager for Solar Pr"
    }
  },
  "mis-perseverance": {
    "image": "https://images-assets.nasa.gov/image/PIA25735/PIA25735~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA25735",
      "author": "NASA/JPL-Caltech/MSSS",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Annotated Version of Perseverance Selfie With Sample Tubes — NASA's Perseverance Mars rover took a selfie with nine of the 10 sample tubes it deposited at a sample depot created within an area of Jezero Crater nicknamed \"Three Forks.\" This annotated version of the selfie points out the estimated loca"
    }
  },
  "mis-pioneer-10": {
    "image": "https://images-assets.nasa.gov/image/ARC-1972-AC72-2135/ARC-1972-AC72-2135~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/ARC-1972-AC72-2135",
      "author": "ARC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "ARC-1972-AC72-2135 — PIONEER F (PIONEER-10) SPACECRAFT AT CAPE KENNEDY BEING READIED FOR MISSION (SHOWS THE POSITION OF THE PIONEER INTERSTALLER PLAQUE)"
    }
  },
  "mis-rosetta": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Rosetta_and_67P-Churyumov-Gerasimenko_%2855518050611%29.png/960px-Rosetta_and_67P-Churyumov-Gerasimenko_%2855518050611%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Rosetta_and_67P-Churyumov-Gerasimenko_(55518050611).png",
      "author": "semeion.photo",
      "license": "CC BY-SA 4.0",
      "originalDescription": "This selfie of Rosetta and 67P/Churyumov-Gerasimenko was captured by the CIVA instrument onboard the Philae lander on August 10, 2014. CIVA_FS2_141008001521_1_0 Credit: ESA/Rosetta/Philae/CIVA/Simeon "
    }
  },
  "mis-solar-orbiter": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Solar_Orbiter_ESA20813950.jpg/960px-Solar_Orbiter_ESA20813950.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Solar_Orbiter_ESA20813950.jpg",
      "author": "European Space Agency",
      "license": "CC BY-SA 3.0 igo",
      "originalDescription": "ESA's Solar Orbiter mission will face the Sun from within the orbit of Mercury at its closest approach."
    }
  },
  "mis-tiangong": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Chinese_Tiangong_Space_Station.jpg/960px-Chinese_Tiangong_Space_Station.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Chinese_Tiangong_Space_Station.jpg",
      "author": "Shujianyang",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Completed maximum form of Chinese Tiangong Space Station (Phase 1) since 3 November 2022."
    }
  },
  "mis-voyager-1": {
    "image": "https://images-assets.nasa.gov/image/PIA17464/PIA17464~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA17464",
      "author": "NASA/KSC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Voyager 1 Launch 1977 — This photograph from Sept. 5, 1977, shows the launch of NASA Voyager 1 spacecraft from NASA Kennedy Space Center at Cape Canaveral, Fla."
    }
  },
  "mis-voyager-2": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Titan_3E_Centaur_launches_Voyager_2.jpg/960px-Titan_3E_Centaur_launches_Voyager_2.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Titan_3E_Centaur_launches_Voyager_2.jpg",
      "author": "NASA/MSFC",
      "license": "Public domain",
      "originalDescription": "The Voyager 2 aboard Titan III-Centaur launch vehicle lifted off on August 20, 1977. The Voyager 2 is a scientific satellite that studied outer planets Jupiter, Saturn, Uranus, and Neptune."
    }
  },
  "moon-amalthea": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Amalthea_PIA02532.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Amalthea_PIA02532.png",
      "author": "NASA / JPL",
      "license": "Public domain",
      "originalDescription": "Amalthea , as photographed by the Galileo spacecraft . The left photograph is from August 12, 1999 at a range of 446,000 kilometers. The right photo is from November 26, 1999 at a range of 374,000."
    }
  },
  "moon-ariel": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Ariel_in_monochrome.jpg/960px-Ariel_in_monochrome.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ariel_in_monochrome.jpg",
      "author": "Kevin M. Gill",
      "license": "CC BY 2.0",
      "originalDescription": "Processed by Kevin M. Gill, taken from data by NASA/JPL-Caltech. The original image is placed into a square black box for use in Wikipedia articles."
    }
  },
  "moon-callisto": {
    "image": "https://images-assets.nasa.gov/image/PIA25032/PIA25032~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA25032",
      "author": "Image data: NASA/JPL-Caltech/SwRI/MSSS Image processing: Brian Swift CC BY",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Jupiter With Io and Callisto — The main image and the inset image were taken by the JunoCam imager about NASA's Juno spacecraft a few hours before its closest approach to Jupiter on its 38th perijove pass, on Nov. 29, 2021, during an encounter with the Jovian moon Io. After snapping a series of Io images, JunoCam acqui"
    }
  },
  "moon-charon": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Charon_in_True_Color_-_High-Res.png/960px-Charon_in_True_Color_-_High-Res.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Charon_in_True_Color_-_High-Res.png",
      "author": "NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute/Alex Parker",
      "license": "Public domain",
      "originalDescription": "Three years after NASA's New Horizons spacecraft gave humankind our first close-up views of Pluto and its largest moon, Charon, scientists are still revealing the wonders of these incredible worlds in the outer solar system. Marking the anniversary of New Horizons' historic flight through the Pluto system on July 14, 2"
    }
  },
  "moon-dione": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Dione_in_natural_light.jpg/960px-Dione_in_natural_light.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Dione_in_natural_light.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "This southerly view of Dione shows enormous canyons extending from mid-latitudes on the trailing hemisphere, at right, to the moon's south polar region. This view looks toward the Saturn-facing side of Dione (1,126 kilometers, or 700 miles across) and is centered on 22 degrees south latitude, 359 degrees west longitude"
    }
  },
  "moon-enceladus": {
    "image": "https://images-assets.nasa.gov/image/PIA01383/PIA01383~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA01383",
      "author": "NASA/JPL",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Saturn and its Satellites Tethys, Enceladus and Mimas — Saturn and its Satellites Tethys, Enceladus and Mimas"
    }
  },
  "moon-ganymede": {
    "image": "https://images-assets.nasa.gov/image/PIA25012/PIA25012~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA25012",
      "author": "Image data: NASA/JPL-Caltech/SwRI/MSSS Image processing by Thomas Thomopoulos © CC BY",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "A Striking Crater on Jupiter's Moon Ganymede — This look at the complex surface of Jupiter's moon Ganymede came from NASA's Juno mission during a close pass by the giant moon in June 2021. At closest approach, the spacecraft came within just 650 miles (1,046 kilometers) of Ganymede's surface. Most of Ganymede's craters"
    }
  },
  "moon-hyperion": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Hyperion_true.jpg/960px-Hyperion_true.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hyperion_true.jpg",
      "author": "NASA / JPL / SSI / Gordan Ugarkovic",
      "license": "Public domain",
      "originalDescription": "Approximately true-color mosaic of Saturn's moon Hyperion. Composed of several narrow-angle frames and processed to match Hyperion's natural color. Taken during Cassini's flyby of this lumpy moon on 26th September 2005."
    }
  },
  "moon-iapetus": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Iapetus_as_seen_by_Cassini_True_Color.png/960px-Iapetus_as_seen_by_Cassini_True_Color.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Iapetus_as_seen_by_Cassini_True_Color.png",
      "author": "Anonymsiy",
      "license": "Public domain",
      "originalDescription": "A true colour version of this image: https://commons.wikimedia.org/wiki/File:Iapetus_as_seen_by_the_Cassini_probe_-_20071008.jpg . Processed using True Color Tools and then calibrated using Gimp using TCT's database viewer as reference."
    }
  },
  "moon-io": {
    "image": "https://images-assets.nasa.gov/image/PIA00899/PIA00899~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA00899",
      "author": "NASA/JPL",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "New Hot Spot on Io Discovered by NIMS During Orbit C9 — NASA Galileo spacecraft observed Io on nearly every orbit as part of a program monitoring the level of volcanic activity on this moon. Io is the most volcanically active body in the Solar System."
    }
  },
  "moon-luna": {
    "image": "https://images-assets.nasa.gov/image/PIA00405/PIA00405~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA00405",
      "author": "NASA/JPL/USGS",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Earth Moon — NASA Galileo spacecraft took this image of Earth moon on December 7, 1992 on its way to explore the Jupiter system in 1995-97. The distinct bright ray crater at the bottom of the image is the Tycho impact basin. https://science.nasa.gov/photojournal/earths-moon/"
    }
  },
  "moon-mimas": {
    "image": "https://images-assets.nasa.gov/image/PIA12570/PIA12570~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA12570",
      "author": "NASA/JPL-Caltech/Space Science Institute",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Flying by the Death — In this view captured by NASA Cassini spacecraft on its closest-ever flyby of Saturn moon Mimas, large Herschel Crater dominates Mimas, making the moon look like the Death Star in the movie Star Wars."
    }
  },
  "moon-miranda": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Miranda_mosaic_in_color_-_Voyager_2.png/960px-Miranda_mosaic_in_color_-_Voyager_2.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Miranda_mosaic_in_color_-_Voyager_2.png",
      "author": "zelario12",
      "license": "CC BY-SA 2.0",
      "originalDescription": "8-frame mosaic taken by NASA's Voyager 2 spacecraft. frames were stitched together in GIMP - the perspective was locked to the view from the last wide-angle frame, and the last two frames. Colorized using GCV color data taken earlier in the flyby calibrated against published spectra."
    }
  },
  "moon-oberon": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6d/Oberon_in_true_color_by_Kevin_M._Gill.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Oberon_in_true_color_by_Kevin_M._Gill.jpg",
      "author": "Kevin M. Gill",
      "license": "CC BY 2.0",
      "originalDescription": "Processed using green, violet, and unfiltered images of Oberon (moon of Uranus) taken by Voyager 2 on January 24 1986. Original data is taken from NASA/JPL-Caltech."
    }
  },
  "moon-phoebe": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Phoebe_cassini_full.jpg/960px-Phoebe_cassini_full.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Phoebe_cassini_full.jpg",
      "author": "NASA/JPL/Space Science Institute",
      "license": "Public domain",
      "originalDescription": "Phoebe, as imaged by the Cassini probe."
    }
  },
  "moon-proteus": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/83/Proteus_%28Voyager_2%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Proteus_(Voyager_2).jpg",
      "author": "Voyager 2, NASA",
      "license": "Public domain",
      "originalDescription": "Proteus is the second largest moon of Neptune behind the mysterious Triton. Proteus was discovered only in 1989 by the Voyager 2 spacecraft. This is unusual since Neptune has a smaller moon - Nereid - which was discovered 33 years earlier from Earth. The reason Proteus was not discovered sooner is that its surface is v"
    }
  },
  "moon-rhea": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/PIA07763_Rhea_full_globe5.jpg/960px-PIA07763_Rhea_full_globe5.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:PIA07763_Rhea_full_globe5.jpg",
      "author": "NASA / JPL / Space Science Institute",
      "license": "Public domain",
      "originalDescription": "This giant mosaic reveals Saturn's icy moon Rhea in her full, crater-scarred glory. This view consists of 21 clear-filter images and is centered at 0.4 degrees south latitude, 171 degrees west longitude. The giant impact basin Tirawa is seen above and to the right of center. Tirawa, and the even larger basin Mamaldi to"
    }
  },
  "moon-tethys": {
    "image": "https://images-assets.nasa.gov/image/PIA18317/PIA18317~small.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA18317",
      "author": "NASA/JPL-Caltech/Space Science Institute",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Tethys the Target — Like most moons in the solar system, Tethys is covered by impact craters. Some craters bear witness to incredibly violent events, such as the crater Odysseus (seen here at the right of the image). While Tethys is 660 miles (1,062 kilometer"
    }
  },
  "moon-titania": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f4/Titania_VGR2_C2684315.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Titania_VGR2_C2684315.png",
      "author": "zelario12",
      "license": "CC BY-SA 2.0",
      "originalDescription": "two clear frames stacked and sharpened. Colorized using a GCV color composite obtained earlier in the flyby. Color is calibrated against spectra and is close to true color."
    }
  },
  "moon-triton": {
    "image": "https://images-assets.nasa.gov/image/PIA01491/PIA01491~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA01491",
      "author": "NASA/JPL",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Neptune and Triton — This image was returned by NASA Voyager 2 spacecraft on July 3, 1989. The planet and its largest satellite, Triton, are captured in view; Triton appears in the lower right corner at about 5 oclock relative to Neptune."
    }
  },
  "moon-umbriel": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2f/PIA00040_Umbrielx2.47.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:PIA00040_Umbrielx2.47.jpg",
      "author": "NASA / Jet Propulsion Lab",
      "license": "Public domain",
      "originalDescription": "Original Caption Released with Image : The southern hemisphere of Umbriel displays heavy cratering in this Voyager 2 image, taken Jan. 24, 1986 , from a distance of 346,000 miles (556,833.024 km). This frame, taken through the clear-filter of Voyager's narrow-angle camera, is the most detailed image of Umbriel, with a "
    }
  },
  "neptune": {
    "image": "https://images-assets.nasa.gov/image/PIA01492/PIA01492~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA01492",
      "author": "NASA/JPL",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "PIA01492 — This picture of Neptune was produced from the last whole planet images taken through the green and orange filters on NASA's Voyager 2 narrow angle camera. The images were taken at a range of 4.4 million miles from the planet, 4 days and 20 hours before closest approach. The picture shows the Great Dark Spot "
    }
  },
  "ngc-1023": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Hubble_Space_Telescope_image_of_NGC_1023.jpg/960px-Hubble_Space_Telescope_image_of_NGC_1023.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hubble_Space_Telescope_image_of_NGC_1023.jpg",
      "author": "NASA, ESA, and G. Sivakoff (University of Alberta); Image processing: G. Kober (NASA Goddard/Catholic University of America)",
      "license": "Public domain",
      "originalDescription": "This new NASA Hubble Space Telescope image looks at one of the nearest, massive lenticular galaxies to Earth, NGC 1023 some 36 million light-years away. Lenticular galaxies get their names from their edge-on appearance that resembles a lens. They are intermediate galaxies between ellipticals and spirals. Lenticular gal"
    }
  },
  "ngc-104": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Heic1510a.tif/lossy-page1-960px-Heic1510a.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Heic1510a.tif",
      "author": "Credit: NASA, ESA, and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration Acknowledgment: J. Mack (STScI) and G. Piotto (University o",
      "license": "CC BY 4.0",
      "originalDescription": "Globular cluster 47 Tucanae This NASA/ESA Hubble Space Telescope image shows a globular cluster known as NGC 104 — or, more commonly, 47 Tucanae, since it is part of the constellation of Tucana (The Toucan) in the southern sky. After Omega Centauri it is the brightest globular cluster in the night sky, hosting tens of "
    }
  },
  "ngc-1097": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/NGC1097_-_ESO_-_eso0438d.jpg/960px-NGC1097_-_ESO_-_eso0438d.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC1097_-_ESO_-_eso0438d.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Spiral galaxy NGC 1097 It is an almost-true colour composite based on images made with the multi-mode VIMOS instrument on the 8.2-m Melipal (Unit Telescope 3) of ESO's Very Large Telescope. Exposures were taken in three different wavebands which were associated to a given colour : R-band (centred around 652 nm; red), V"
    }
  },
  "ngc-1275-perseus-a": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/NGC_1275_Hubble.jpg/960px-NGC_1275_Hubble.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_1275_Hubble.jpg",
      "author": "NASA, ESA, and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration",
      "license": "Public domain",
      "originalDescription": "This Hubble Space Telescope image of galaxy NGC 1275 reveals the fine, thread-like filamentary structures in the gas surrounding the galaxy. The red filaments are composed of cool gas being suspended by a magnetic field, and are surrounded by the 100-million-degree Fahrenheit hot gas in the center of the Perseus galaxy"
    }
  },
  "ngc-1300": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Hubble2005-01-barred-spiral-galaxy-NGC1300.jpg/960px-Hubble2005-01-barred-spiral-galaxy-NGC1300.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hubble2005-01-barred-spiral-galaxy-NGC1300.jpg",
      "author": "NASA, ESA, and The Hubble Heritage Team STScI/AURA)",
      "license": "Public domain",
      "originalDescription": "Barred spiral galaxy NGC 1300 photographed by Hubble telescope. In the core of the larger spiral structure of NGC 1300, the nucleus shows its own extraordinary and distinct \"grand-design\" spiral structure that is about 3,300 light-years (1 kiloparsec) long. Only galaxies with large-scale bars appear to have these grand"
    }
  },
  "ngc-1313": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Phot-43a-06.jpg/960px-Phot-43a-06.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Phot-43a-06.jpg",
      "author": "ESO, Henri Boffin",
      "license": "CC BY 4.0",
      "originalDescription": "The central parts of the starburst galaxy NGC 1313. The very active state of this galaxy is very evident from the image, showing many star formation regions. A great number of supershell nebulae, that is, cocoon of gas inflated and etched by successive bursts of star formation, are visible. The green nebulosities are r"
    }
  },
  "ngc-1316": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Ngc1316_hst.jpg/960px-Ngc1316_hst.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc1316_hst.jpg",
      "author": "NASA, ESA, and The Hubble Heritage Team (STScI/AURA)",
      "license": "Public domain",
      "originalDescription": "Like dust bunnies that lurk in corners and under beds, surprisingly complex loops and blobs of cosmic dust lie hidden in the giant elliptical galaxy NGC 1316 . This image made from data obtained with the NASA/ESA Hubble Space Telescope reveals the dust lanes and star clusters of this giant galaxy that give evidence tha"
    }
  },
  "ngc-1365": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Portrait_of_the_Great_Barred_Spiral.jpg/960px-Portrait_of_the_Great_Barred_Spiral.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Portrait_of_the_Great_Barred_Spiral.jpg",
      "author": "Dark Energy Survey/DOE/FNAL/DECam/CTIO/NOIRLab/NSF/AURA Image processing: Travis Rector (University of Alaska Anchorage/NSF’s NOIRLab), Jen ",
      "license": "CC BY 4.0",
      "originalDescription": "This image captures the elegant galaxy NGC 1365 in the Fornax Cluster of galaxies. Also known as The Great Barred Spiral Galaxy, NGC 1365 is a strikingly perfect example of a barred spiral galaxy. This image shows the galaxy’s prominent bar and its graceful spiral arms, with lanes of dust obscuring the extended diffuse"
    }
  },
  "ngc-147": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Caldwell_17_%2850290241446%29.jpg/960px-Caldwell_17_%2850290241446%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_17_(50290241446).jpg",
      "author": "NASA Hubble Space Telescope",
      "license": "CC BY 2.0",
      "originalDescription": "Caldwell 17, also known as NGC 147, is a dwarf galaxy located roughly 2.5 million light-years from Earth. It is a member of the Local Group of galaxies, which is dominated by our Milky Way and the Andromeda galaxy. Caldwell 17, like its neighbor Caldwell 18, is a distant satellite of the Andromeda galaxy. Just as the p"
    }
  },
  "ngc-1499": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/NCG1499CalNeb.jpg/960px-NCG1499CalNeb.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NCG1499CalNeb.jpg",
      "author": "Aroughroad",
      "license": "CC BY-SA 4.0",
      "originalDescription": "2-Panel Mosaic of the California Nebula in narrowband"
    }
  },
  "ngc-1501-oyster": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/A_hazy_nebula.jpg/960px-A_hazy_nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_hazy_nebula.jpg",
      "author": "ESA/Hubble & NASA Acknowledgement: Marc Canale",
      "license": "CC BY 4.0",
      "originalDescription": "This new image from Hubble’s Wide Field Planetary Camera 2 showcases NGC 1501, a complex planetary nebula located in the large but faint constellation of Camelopardalis (The Giraffe). Discovered by William Herschel in 1787, NGC 1501 is a planetary nebula that is just under 5000 light-years away from us. Astronomers hav"
    }
  },
  "ngc-1514": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/NGC_1514-_The_Crystal_Ball_Nebula_%28noirlab2613a%29.jpg/960px-NGC_1514-_The_Crystal_Ball_Nebula_%28noirlab2613a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_1514-_The_Crystal_Ball_Nebula_(noirlab2613a).jpg",
      "author": "International Gemini Observatory/NOIRLab/NSF/AURA Image Processing: J. Miller & M. Rodriguez (International Gemini Observatory/NSF NOIRLab),",
      "license": "CC BY 4.0",
      "originalDescription": "The 8.1-meter Gemini North telescope, located on the summit of Maunakea in Hawai‘i, has captured NGC 1514, nicknamed the Crystal Ball Nebula, in awe-inspiring detail. This nebula, with its mesmerizing glow of gas, harbors hints of a past stellar death, and its asymmetrical shell is now being shaped by the binary pair t"
    }
  },
  "ngc-1535": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ec/N1535s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N1535s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 1535 Picture Details: Optics 32-inch Schulman Telescope (RC Optical Systems), Acquired remotely Camera SBIG STX 16803 CCD Camera Filters AstroDon Gen II Dates October 2012 Location Mount Lemmon SkyCenter Exposure RGB = 30:30:30 minutes Acquisition ACP Observatory Control Software (DC-3 Dreams),TheSky (Software Bisq"
    }
  },
  "ngc-1566": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Potw1422a.jpg/960px-Potw1422a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Potw1422a.jpg",
      "author": "Credit: ESA/Hubble & NASA Acknowledgement: Det58",
      "license": "CC BY 3.0",
      "originalDescription": "Grand swirls This new Hubble image shows NGC 1566, a beautiful galaxy located approximately 40 million light-years away in the constellation of Dorado (The Dolphinfish). NGC 1566 is an intermediate spiral galaxy, meaning that while it does not have a well defined bar-shaped region of stars at its centre — like barred s"
    }
  },
  "ngc-1647": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Pirate_Moon_Cluster_December_1_2025.png/960px-Pirate_Moon_Cluster_December_1_2025.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pirate_Moon_Cluster_December_1_2025.png",
      "author": "Minnastronomer",
      "license": "CC BY 4.0",
      "originalDescription": "Pirate Moon Cluster December 1 2025"
    }
  },
  "ngc-1672": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/NGC1672_-_Iotw2205a.jpg/960px-NGC1672_-_Iotw2205a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC1672_-_Iotw2205a.jpg",
      "author": "Credit: Dark Energy Survey/DOE/FNAL/DECam/CTIO/NOIRLab/NSF/AURA Image processing: T.A. Rector (University of Alaska Anchorage/NSF’s NOIRLab)",
      "license": "CC BY 4.0",
      "originalDescription": "A Galactic Vortex The arms of the barred spiral galaxy NGC 1672 sweep across this Image of the Week, captured by the Víctor M. Blanco 4-meter Telescope at Cerro Tololo Inter-American Observatory (CTIO), a Program of NSF’s NOIRLab. NGC 1672 is something of a celestial mystery, as it is difficult to define its galactic a"
    }
  },
  "ngc-1746": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/NGC_1758.jpg/960px-NGC_1758.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_1758.jpg",
      "author": "Egres73",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 1758"
    }
  },
  "ngc-1792": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/NGC_1792_legacy_dr10.jpg/960px-NGC_1792_legacy_dr10.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_1792_legacy_dr10.jpg",
      "author": "Legacy Surveys / D.Lang (Perimeter Institute) & Meli thev",
      "license": "CC BY-SA 4.0",
      "originalDescription": "NGC 1792 with Legacy Surveys DR10 Image Credit: Legacy Surveys / D. Lang (Perimeter Institute), NERSC Filters: g, r, z Download website: https://portal.nersc.gov/cfs/cosmo/data/legacysurvey/dr10/south/coadd/076/0763m380/ found via: https://www.legacysurvey.org/viewer?ra=76.3111&dec=-37.9812&layer=ls-dr10&zoom=12&bricks"
    }
  },
  "ngc-1808": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/The_Many_Layers_of_NGC_1808_%28iotw2320a%29.jpg/960px-The_Many_Layers_of_NGC_1808_%28iotw2320a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_Many_Layers_of_NGC_1808_(iotw2320a).jpg",
      "author": "Dark Energy Survey/DOE/FNAL/DECam/CTIO/NOIRLab/NSF/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 1808 is a barred spiral galaxy located in the southern constellation Columba (the dove). This image was captured using the Dark Energy Camera (DECam), which is mounted on the Víctor M. Blanco 4-meter Telescope at Cerro Tololo Inter-American Observatory (CTIO), a Program of NSF’s NOIRLab, in Chile. The core of NGC 1"
    }
  },
  "ngc-185": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Caldwell_18_%2850289818793%29.jpg/960px-Caldwell_18_%2850289818793%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_18_(50289818793).jpg",
      "author": "NASA Hubble Space Telescope",
      "license": "CC BY 2.0",
      "originalDescription": "Located in Cassiopeia, not far from Caldwell 17, Caldwell 18 is a dwarf galaxy and a satellite of the Andromeda galaxy. Also known as NGC 185, it is a member of the Local Group of galaxies. Caldwell 17 is notable for its active galactic nucleus, a region at the center of the galaxy that emits extreme radiation over par"
    }
  },
  "ngc-188": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Integrated_Flux_Nebula_Surrounding_Polaris_-_Kush_Chandaria.jpg/960px-Integrated_Flux_Nebula_Surrounding_Polaris_-_Kush_Chandaria.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Integrated_Flux_Nebula_Surrounding_Polaris_-_Kush_Chandaria.jpg",
      "author": "Kush.Chandaria",
      "license": "CC BY-SA 4.0",
      "originalDescription": "An example of the faint integrated flux nebula around the star Polaris. The photo also shows the open cluster NGC 188 (top left). (Amateur image taken by Kush Chandaria, 14 years old)"
    }
  },
  "ngc-1977": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/14/NGC1977_Running_Man_Nebula_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC1977_Running_Man_Nebula_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
      "author": "Ngc1535",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Optics 32-inch Schulman Telescope (RCOS) Camera SBIG STX16803 CCD Camera Filters Astrodon Gen II Date November - December 2015 Location Mount Lemmon SkyCenter Exposure RGB = 7 : 7 : 7 Hours Acquisition Astronomer Control Panel (ACP), Maxim DL/CCD (Cyanogen), FlatMan XL (Alnitak) Processing CCDStack, Photoshop CC, PixIn"
    }
  },
  "ngc-1981": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/ea/M42_HaRGB_Composite_Feb_2012_P.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:M42_HaRGB_Composite_Feb_2012_P.jpg",
      "author": "David St. Louis",
      "license": "CC BY 2.0",
      "originalDescription": "M42 - The Great Orion Nebula, taken from the observatory in Elmira. Image is a composite of an RGB image taken in February 2010 using a modified Canon Rebel XT camera and a Hydrogen Alpha image (as a luminance layer) taken in February 2012 with the QHY9 CCD Camera. Ha image is composed of three images with total exposu"
    }
  },
  "ngc-2024": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Flame-Nebula.jpg/960px-Flame-Nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Flame-Nebula.jpg",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is the Flame Nebula in visible light (broadband). The bright star above it is Alnitak. The nebulae to the upper left of it are IC 431 and IC 432. Captured by amateur astronomer Chuck Ayoub. Target: Flame Nebula Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Wa"
    }
  },
  "ngc-2070-tarantula": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Tarantula_Nebula_by_JWST.jpg/960px-Tarantula_Nebula_by_JWST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Tarantula_Nebula_by_JWST.jpg",
      "author": "NASA, ESA, CSA, STScI, Webb ERO Production Team",
      "license": "Public domain",
      "originalDescription": "The James Webb Space Telescope reveals details of the structure and composition of the Tarantula Nebula, as well as dozens of background galaxies. Stellar nursery 30 Doradus gets its nickname of the Tarantula Nebula from its long, dusty filaments. Located in the Large Magellanic Cloud galaxy, it’s the largest and brigh"
    }
  },
  "ngc-2169": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/37-Star-Cluster.png/960px-37-Star-Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:37-Star-Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 2169, an open cluster of stars in the shape of the number 37. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: NGC 2169 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: Z"
    }
  },
  "ngc-2174": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/NGC-2174.tif/lossy-page1-960px-NGC-2174.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC-2174.tif",
      "author": "Tal Achituv",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Monkey Head Nebula (NGC 2174) SHO (Hubble Palette) 1000mm"
    }
  },
  "ngc-2237": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/NGC2244-HOO-LViatour-Hamois-16-12-2022.jpg/960px-NGC2244-HOO-LViatour-Hamois-16-12-2022.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC2244-HOO-LViatour-Hamois-16-12-2022.jpg",
      "author": "Lviatour",
      "license": "CC BY-SA 2.5",
      "originalDescription": "Nébuleuse de La Rosette en palette couleurs HOO Photos réalisées à la lunette Skywatcher Esprit 120ED à 860mm de focale sur monture AZ-EQ6 Nikon Z7 non défiltré et filtre LPS-P3 Pose de 3h20 en 20x 10 minutes Faite à Hamois en Belgique Traitement HOO avec Siril, Starnet, darktable et GIMP le 16/12/2022"
    }
  },
  "ngc-2261": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Hubble%27s_Variable_Nebula_-_NGC_2261.png/960px-Hubble%27s_Variable_Nebula_-_NGC_2261.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hubble%27s_Variable_Nebula_-_NGC_2261.png",
      "author": "Judy Schmidt from Fresh Meadows, NY, USA",
      "license": "CC BY 2.0",
      "originalDescription": "This is a reprocessing of one of the older Hubble Heritage releases. I believe that when it was originally processed that the individuals responsible did the best they could with the tools they had. Better software and faster computing allow me to improve significantly upon the original, which was created in 1999. This"
    }
  },
  "ngc-2264": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/NGC_2264.jpg/960px-NGC_2264.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2264.jpg",
      "author": "NASA - NASA/JPL-Caltech/P.S. Teixeira (Center for Astrophysics)",
      "license": "Public domain",
      "originalDescription": "Newborn stars, hidden behind thick dust, are revealed in this image of a section of the Christmas Tree Cluster from NASA's Spitzer Space Telescope. The newly revealed infant stars appear as pink and red specks toward the center and appear to have formed in regularly spaced intervals along linear structures in a configu"
    }
  },
  "ngc-2346": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/NGC2346.jpg/960px-NGC2346.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC2346.jpg",
      "author": "AURA/STScI/NASA",
      "license": "Public domain",
      "originalDescription": "NGC 2346, in contrast to the first two young objects, is a so-called \"planetary nebula,\" which is ejected from Sun-like stars which are near the ends of their lives. NGC 2346 is remarkable because its central star is known to be actually a very close pair of stars, orbiting each other every 16 days. It is believed that"
    }
  },
  "ngc-2359": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Thor%27s_Helmet.jpg/960px-Thor%27s_Helmet.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Thor%27s_Helmet.jpg",
      "author": "Kudoipenguin",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 2359"
    }
  },
  "ngc-2362": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/NGC_2362.png/960px-NGC_2362.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2362.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "NGC 2362 (Mexican Jumping Star). It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 2362 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: "
    }
  },
  "ngc-2392": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Lion_Nebula_roars_to_life_for_Webb_ESA524574.jpg/960px-Lion_Nebula_roars_to_life_for_Webb_ESA524574.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lion_Nebula_roars_to_life_for_Webb_ESA524574.jpg",
      "author": "European Space Agency",
      "license": "CC BY 4.0",
      "originalDescription": "Observing across the starry “plains” of space, the NASA/ESA/CSA James Webb Space Telescope has taken images of NGC 2392, nicknamed the Lion Nebula. The NASA/ESA Hubble Space Telescope previously viewed this planetary nebula in 2000, imaging the lion face-shaped target in visible light and revealing features such as the"
    }
  },
  "ngc-2403": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/NGC_2403_-_A_Galaxy_of_Birth_and_Death_%28iotw2221a%29.jpg/960px-NGC_2403_-_A_Galaxy_of_Birth_and_Death_%28iotw2221a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2403_-_A_Galaxy_of_Birth_and_Death_(iotw2221a).jpg",
      "author": "KPNO/NOIRLab/NSF/AURA/M. T. Patterson (New Mexico State University) Image processing: T.A. Rector (University of Alaska Anchorage/NSF’s NOIR",
      "license": "CC BY 4.0",
      "originalDescription": "Captured by the Mosaic camera on the Nicholas U. Mayall 4-meter Telescope at the Kitt Peak National Observatory (KPNO), a Program of NSF’s NOIRLab, the spiral galaxy NGC 2403, also known as Caldwell 7, highlights the dynamic birth and death of stars. The glowing red spots dotting the galaxy are clouds of ionized hydrog"
    }
  },
  "ngc-2419": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Caldwell_25.jpg/960px-Caldwell_25.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_25.jpg",
      "author": "NASA Hubble",
      "license": "CC BY 2.0",
      "originalDescription": "There are about 150 globular star clusters that roam the Milky Way’s halo, which encases the galaxy like a giant, diffuse eggshell. But among them, Caldwell 25 is unusual. Unlike most globular clusters, which are huge, spherical clouds of old stars believed to be among the oldest in the galaxy, Caldwell 25 may not be f"
    }
  },
  "ngc-2440": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/NGC_2440_by_HST.jpg/960px-NGC_2440_by_HST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2440_by_HST.jpg",
      "author": "NASA, ESA, and K. Noll (STScI)",
      "license": "Public domain",
      "originalDescription": "The planetary nebula NGC 2440 as photographed by the Hubble Space Telescope ."
    }
  },
  "ngc-246-skull": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Skull_Nebula_NGC_246_%28gemini0603a%29.jpg/960px-Skull_Nebula_NGC_246_%28gemini0603a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Skull_Nebula_NGC_246_(gemini0603a).jpg",
      "author": "International Gemini Observatory",
      "license": "CC BY 4.0",
      "originalDescription": "Gemini South Image of the planetary nebula NGC 246 NGC 246 is a planetary nebula that lies about 1,600 light-years away in the constellation Cetus. Its central star shines at 12th magnitude and is whisking through space "
    }
  },
  "ngc-2477": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/NGC2477.jpg/960px-NGC2477.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC2477.jpg",
      "author": "Guillermo Abramson",
      "license": "CC BY 3.0",
      "originalDescription": "Open cluster NGC 2477. Stack of 8x60sec, ISO 400, Canon XTi at prime focus of telescope Meade LX10, f=2000mm reduced to 1250 @f/6.3. Stacked in DeepSkyStacker. Taken from Bariloche, Argentina (41S 71W)."
    }
  },
  "ngc-2516": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/NGC_2516.jpg/960px-NGC_2516.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2516.jpg",
      "author": "G Furtado",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Central part of the NGC 2516 Open Cluster (C96). Stacking of nine 20s exposure photos from a 5in reflector."
    }
  },
  "ngc-253": {
    "image": "https://cdn.eso.org/images/screen/eso0902a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso0902a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The starburst galaxy NGC 253 — Image Archive"
    }
  },
  "ngc-2683": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/NGC_2683_Spiral_galaxy.jpg/960px-NGC_2683_Spiral_galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2683_Spiral_galaxy.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "The NASA Hubble Space Telescope has spotted the \"UFO Galaxy.\" NGC 2683 is a spiral galaxy seen almost edge-on, giving it the shape of a classic science fiction spaceship. This is why the astronomers at the Astronaut Memorial Planetarium and Observatory, Cocoa, Fla., gave it this attention-grabbing nickname. While a bir"
    }
  },
  "ngc-2808": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/NGC_2808_HST.jpg/960px-NGC_2808_HST.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2808_HST.jpg",
      "author": "NASA, ESA, A. Sarajedini (University of Florida) and G. Piotto (University of Padua (Padova))",
      "license": "Public domain",
      "originalDescription": "This Hubble Space Telescope (HST) image of a dense swarm of stars shows the central region of the globular cluster NGC 2808 and its 3 generations of stars."
    }
  },
  "ngc-2841": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/NGC_2841.jpg/960px-NGC_2841.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2841.jpg",
      "author": "NASA, ESA, and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration",
      "license": "Public domain",
      "originalDescription": "View of the spiral galaxy NGC 2841. A bright cusp of starlight marks the galaxy's centre. Spiralling outward are dust lanes that are silhouetted against the population of whitish middle-aged stars. Much younger blue stars trace the spiral arms."
    }
  },
  "ngc-2903": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/NGC_2903.png/960px-NGC_2903.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_2903.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is the galaxy NGC 2903. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 2903 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 10.5"
    }
  },
  "ngc-292-smc": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Small_Magellanic_Cloud_%28Digitized_Sky_Survey_2%29.jpg/960px-Small_Magellanic_Cloud_%28Digitized_Sky_Survey_2%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Small_Magellanic_Cloud_(Digitized_Sky_Survey_2).jpg",
      "author": "ESA/Hubble and Digitized Sky Survey 2",
      "license": "CC BY 4.0",
      "originalDescription": "The two-color image shows an overview of the full Small Magellanic Cloud (SMC) and was composed from two images from the Digitized Sky Survey 2 . The field of view is slightly larger than 3.5 × 3.6 degrees. N66 with the open star cluster NGC 346 is the largest of the star-forming regions seen below the center of the SM"
    }
  },
  "ngc-2997": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/N2997s.jpg/960px-N2997s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N2997s.jpg",
      "author": "Credit Line and Copyright Adam Block/ChileScope",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 2997 Picture Details: Optics ChileScope 1.0m Telescope Camera FLI Proline PL16803 Filters AstroDon Generation II Dates Spring 2018 Location ChileScope, Chilean Andes, near Ovalle Exposure LRGB = 6 : 5 : 6 : 5 Hours Acquisition ChileScope Software, Astronomer Control Panel (ACP/ DC3 Dreams), Maxim DL/CCD (Cyanogen) "
    }
  },
  "ngc-300": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/View_of_the_southern_spiral_NGC_300.jpg/960px-View_of_the_southern_spiral_NGC_300.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:View_of_the_southern_spiral_NGC_300.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "This picture of the spectacular southern spiral galaxy NGC 300 was taken using the Wide Field Imager (WFI) at ESO’s La Silla Observatory in Chile. It was assembled from many individual images through a large set of different filters over many observing nights, spanning several years. The main purpose of this extensive "
    }
  },
  "ngc-3109": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/NGC_3109_imaged_by_the_Dark_Energy_Camera.jpg/960px-NGC_3109_imaged_by_the_Dark_Energy_Camera.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3109_imaged_by_the_Dark_Energy_Camera.jpg",
      "author": "Credit: Dark Energy Survey/DOE/FNAL/DECam/CTIO/NOIRLab/NSF/AURA Image processing: R. Colombari & M. Zamani (NSF NOIRLab)",
      "license": "CC BY 4.0",
      "originalDescription": "This galaxy, NGC 3109, is a somewhat nondescript— but fascinating — member of our Local Group of galaxies. Located around four million light-years from Earth in the constellation Hydra, it’s about 40,000 light-years across. Despite its beautiful blue hues, this irregular dwarf galaxy appears featureless with no central"
    }
  },
  "ngc-3115": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/NGC_3115.jpg/960px-NGC_3115.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3115.jpg",
      "author": "Image credit: X-ray: NASA/CXC/Univ. of Alabama/K. Wong et al; Optical: ESO/VLT",
      "license": "Public domain",
      "originalDescription": "The galaxy NGC 3115 is shown here in a composite image of data from NASA's Chandra X-ray Observatory and the European Southern Observatory's Very Large Telescope (VLT). Using the Chandra image, the flow of hot gas toward the supermassive black hole in the center of this galaxy has been imaged. This is the first time th"
    }
  },
  "ngc-3132": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Southern_Ring_Nebula_%28NIRCam_Image%29.png/960px-Southern_Ring_Nebula_%28NIRCam_Image%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Southern_Ring_Nebula_(NIRCam_Image).png",
      "author": "Image: National Aeronautics and Space Administration (a U.S. federal government agency; https://www.nasa.gov/ ) European space agency ( http",
      "license": "Public domain",
      "originalDescription": "A James Webb Space Telescope near-infrared image of the NGC 3132 planetary nebula, taken using the NIRCAM instrument."
    }
  },
  "ngc-3184": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/NGC3184_-_SDSS_DR14_%28panorama%29.jpg/960px-NGC3184_-_SDSS_DR14_%28panorama%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC3184_-_SDSS_DR14_(panorama).jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 13.2' × 13.2' (0.392\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    }
  },
  "ngc-3242": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/NGC_3242_%22Ghost_of_Jupiter%22.png/960px-NGC_3242_%22Ghost_of_Jupiter%22.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3242_%22Ghost_of_Jupiter%22.png",
      "author": "Judy Schmidt",
      "license": "CC BY 2.0",
      "originalDescription": "Another planetary nebula. Very similar to <a href=\"https://www.flickr.com/photos/geckzilla/9667741870\">NGC 6826</a> but it's interesting to compare the subtle differences. Why are they so similar? Why are some parts not similar? Are they <a href=\"https://science.nasa.gov/missions/hubble/some-planetary-nebulae-have-bizarre-alignment-to-our-galaxy/\" rel=\"nofol"
    }
  },
  "ngc-3344": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Multi-filter_image_of_NGC_3344.jpg/960px-Multi-filter_image_of_NGC_3344.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Multi-filter_image_of_NGC_3344.jpg",
      "author": "ESA/Hubble, NASA",
      "license": "CC BY 4.0",
      "originalDescription": "This image of the spiral galaxy NGC 3344, located about 20 million light-years from Earth, is a composite of images taken through seven different filters. They cover wavelengths from the ultraviolet to the optical and the near-infrared. Together they create a detailed picture of the galaxy and allow astronomers to stud"
    }
  },
  "ngc-3372": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Carina_Nebula_by_Harel_Boren_%28151851961%2C_modified%29.jpg/960px-Carina_Nebula_by_Harel_Boren_%28151851961%2C_modified%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Carina_Nebula_by_Harel_Boren_(151851961,_modified).jpg",
      "author": "Harel Boren",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Long exposure photograph of the Carina Nebula along with NGC 3324, taken from the Kalahari Desert in Namibia. North is up. Total exposure time was four hours; 24 frames at 10 minutes each with six frames each for luminosity, red, green and blue. Telescope was an Officina Stellare Riccardi-Honders Veloce RH 200 OTA , ca"
    }
  },
  "ngc-3521": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/da/NGC_3521-_the_Bubble_galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3521-_the_Bubble_galaxy.jpg",
      "author": "R. Jay GaBany",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Located in the constellation of Leo, extensive debris shells from the accretion of one or more long gone satellite galaxies encompass spiral galaxy NGC 3521 like a vast, cosmic bubble. This image was produced at the Blackbird Observatory through a half meter telescope and a 16 mega-pixel astronomical camera. Exposure l"
    }
  },
  "ngc-3621": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/NGC_3621.jpg/960px-NGC_3621.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3621.jpg",
      "author": "ESO and Joe DePasquale",
      "license": "CC BY 4.0",
      "originalDescription": "This picture of the spiral galaxy NGC 3621 was taken using the Wide Field Imager (WFI) at ESO’s La Silla Observatory in Chile. NGC 3621 is about 22 million light-years away in the constellation of Hydra (The Sea Snake). It is comparatively bright and can be well seen in moderate-sized telescopes. The data from the Wide"
    }
  },
  "ngc-3628": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/NGC_3628.png/960px-NGC_3628.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3628.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 3628, also called the Hamburger Galaxy sporting a nice tail (which spans 300,000 light-years long). Captured by amateur astronomer Chuck Ayoub. Target: NGC 3628 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533M"
    }
  },
  "ngc-3718": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/NGC_3718_with_NGC_3729.jpg/960px-NGC_3718_with_NGC_3729.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3718_with_NGC_3729.jpg",
      "author": "Safiy14",
      "license": "CC BY-SA 4.0",
      "originalDescription": "NGC 3718 with its companion, NGC 3729. HCG 56 is seen in the upper left corner."
    }
  },
  "ngc-3918": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/46/Planetary_nebula_NGC_3918.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Planetary_nebula_NGC_3918.jpg",
      "author": "ESA/Hubble and NASA",
      "license": "CC BY 3.0",
      "originalDescription": "This dramatic image from the NASA/ESA Hubble Space Telescope shows the planetary nebula NGC 3918, a brilliant cloud of colourful gas in the constellation of Centaurus, around 4900 light-years from Earth."
    }
  },
  "ngc-3953": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/NGC_3953_Galaxy.png/960px-NGC_3953_Galaxy.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_3953_Galaxy.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is the galaxy NGC 3953. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 3953 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 9.42"
    }
  },
  "ngc-40-bowtie": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1d/NGC_40_Ps1.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_40_Ps1.png",
      "author": "PanSTARRS & Melina Thévenot",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Planetary Nebula NGC 40 with PanSTARRS Image Credit: PanSTARRS Filters: r, i, z"
    }
  },
  "ngc-4038-antennae": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Antennae_Galaxies_reloaded.jpg/960px-Antennae_Galaxies_reloaded.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Antennae_Galaxies_reloaded.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The NASA/ESA Hubble Space Telescope has snapped the best ever image of the Antennae Galaxies. Hubble has released images of these stunning galaxies twice before, once using observations from its Wide Field and Planetary Camera 2 (WFPC2) in 1997, and again in 2006 from the Advanced Camera for Surveys (ACS). Each of Hubb"
    }
  },
  "ngc-4051": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/An_explosive_galaxy_NGC_4051.jpg/960px-An_explosive_galaxy_NGC_4051.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:An_explosive_galaxy_NGC_4051.jpg",
      "author": "ESA/Hubble & NASA, D. Crenshaw and O. Fox",
      "license": "CC BY 4.0",
      "originalDescription": "When massive stars die at the end of their short lives, they light up the cosmos with bright, explosive bursts of light and material known as supernovae. A supernova event is incredibly energetic and intensely luminous — so much so that it forms what looks like an especially bright new star that slowly fades away over "
    }
  },
  "ngc-4151": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/NGC4151_Galaxy_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg/960px-NGC4151_Galaxy_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC4151_Galaxy_from_the_Mount_Lemmon_SkyCenter_Schulman_Telescope_courtesy_Adam_Block.jpg",
      "author": "Ngc1535",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Optics 32-inch Schulman Foundation Telescope (RCOS) Camera SBIG STX16803 CCD Camera Filters Astrodon Gen II Dates March 2016 Location Mount Lemmon SkyCenter Exposure LRGB = 14 : 6 : 5 : 5 Hours Acquisition Astronomer Control Panel (ACP), Maxim DL/CCD (Cyanogen), FlatMan XL (Alnitak) Processing CCDStack, Photoshop, PixI"
    }
  },
  "ngc-4236": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/NGC_4236_by_Matt_Smith.jpg/960px-NGC_4236_by_Matt_Smith.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4236_by_Matt_Smith.jpg",
      "author": "Mattrsmith77",
      "license": "CC BY 4.0",
      "originalDescription": "High-resolution astrophotograph of NGC 4236, a barred spiral galaxy in the constellation Draco."
    }
  },
  "ngc-4244": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/NGC_4244_Silver_Needle_Galaxu.png/960px-NGC_4244_Silver_Needle_Galaxu.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4244_Silver_Needle_Galaxu.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is the galaxy NGC 4244 - the Silver Needle Galaxy. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 4244 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Colo"
    }
  },
  "ngc-4395": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/N4395s.jpg/960px-N4395s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N4395s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 4395 Picture Details: Optics 32-inch Schulman Telescope (RC Optical Systems) Camera SBIG STX 16803 CCD Camera Filters AstroDon Gen II Dates April-May 2014 Location Mount Lemmon SkyCenter Exposure LRGB = 12:3:3.5:3.5 Hours Acquisition ACP Observatory Control Software (DC-3 Dreams), Maxim DL/CCD (Cyanogen), FlatMan X"
    }
  },
  "ngc-4449": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Starburst_in_NGC_4449_%28captured_by_the_Hubble_Space_Telescope%29.jpg/960px-Starburst_in_NGC_4449_%28captured_by_the_Hubble_Space_Telescope%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Starburst_in_NGC_4449_(captured_by_the_Hubble_Space_Telescope).jpg",
      "author": "NASA, ESA, A. Aloisi (STScI/ESA), and The Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration",
      "license": "Public domain",
      "originalDescription": "Hundreds of thousands of vibrant blue and red stars blaze in this image taken by NASA's Hubble Space Telescope . Hot bluish-white clusters of massive stars are scattered throughout the galaxy, interspersed with numerous dustier, reddish regions of current star formation. Massive dark clouds of gas and dust are silhouet"
    }
  },
  "ngc-4490-cocoon": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/NGC4490.jpg/960px-NGC4490.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC4490.jpg",
      "author": "Jschulman555",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC4490 galaxy. 24 inch telescope on Mt. Lemmon, AZ."
    }
  },
  "ngc-4526": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a2/SN1994D.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:SN1994D.jpg",
      "author": "NASA/ESA, The Hubble Key Project Team and The High-Z Supernova Search Team",
      "license": "Public domain",
      "originalDescription": "Hubble Space Telescope-Image of Supernova 1994D (SN1994D) in galaxy NGC 4526 (SN 1994D is the bright spot on the lower left)"
    }
  },
  "ngc-4535": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/NGC_4535_imaged_by_the_Vera_C._Rubin_Observatory.png/960px-NGC_4535_imaged_by_the_Vera_C._Rubin_Observatory.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4535_imaged_by_the_Vera_C._Rubin_Observatory.png",
      "author": "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 4535 imaged by the Vera C. Rubin Observatory"
    }
  },
  "ngc-4565": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Needle_Galaxy_4565.jpeg/960px-Needle_Galaxy_4565.jpeg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Needle_Galaxy_4565.jpeg",
      "author": "Ken Crawford",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 4565 is an edge-on spiral galaxy about 30 to 50 million light-years away in the constellation Coma Berenices."
    }
  },
  "ngc-4567-siamese": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/NGC_4567_%26_4568.png/960px-NGC_4567_%26_4568.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4567_%26_4568.png",
      "author": "Judy Schmidt from USA",
      "license": "CC BY 2.0",
      "originalDescription": "Here's a particular kind of galactic grouping called an overlap. It is rare to find these line-of-sight treasures in unperturbed, likely non-interacting states or early stage interacting like this. This image is an experiment combining data from HST with William Keel's ground-based WIYN observations. I've done this a f"
    }
  },
  "ngc-457": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/BGC_457Cluster.png/960px-BGC_457Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:BGC_457Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 457- an open cluster of stars called ' E.T. Cluster'. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 457 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI5"
    }
  },
  "ngc-4605": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/The_scale_of_the_Universe.jpg/960px-The_scale_of_the_Universe.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_scale_of_the_Universe.jpg",
      "author": "ESA/Hubble & NASA Acknowledgement: D. Calzetti (University of Massachusetts) and the LEGUS Team",
      "license": "CC BY 4.0",
      "originalDescription": "This bundle of bright stars and dark dust is a dwarf spiral galaxy known as NGC 4605, located around 16 million light-years away in the constellation of Ursa Major (The Great Bear). This galaxy’s spiral structure is not obvious from this image, but NGC 4605 is classified as an SBc type galaxy — meaning that it has spra"
    }
  },
  "ngc-4618": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Single_Arm_Galaxy.jpg/960px-Single_Arm_Galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Single_Arm_Galaxy.jpg",
      "author": "ESA/Hubble & NASA, I. Karachentsev",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 4618 was discovered on 9 April 1787 by the German-British astronomer, Wilhelm Herschel, who also discovered Uranus in 1781. Only a year before discovering NGC 4618, Herschel theorised that the “foggy” objects astronomers were seeing in the night sky were likely to be large star clusters located much further away th"
    }
  },
  "ngc-4631": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/NGC_4631_The_whale_galaxy.png/960px-NGC_4631_The_whale_galaxy.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_4631_The_whale_galaxy.png",
      "author": "Juan lacruz",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 4631 The whale galaxy NGC 4631 La Galaxia de la ballena La galaxia vista casi de canto, en Canes Venatici a unos 30 millones de años luz, es probablemente una espiral barrada que está deformada por las fuerzas de mar"
    }
  },
  "ngc-4651": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Small_ngc4651.jpg/960px-Small_ngc4651.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Small_ngc4651.jpg",
      "author": "R. Jay GaBany",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 4651: The Umbrella Galaxy"
    }
  },
  "ngc-4656": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Crowbar-Galaxy.png/960px-Crowbar-Galaxy.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Crowbar-Galaxy.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 4656 and NGC 4657 - the current shape might be the result of the merger of many galaxies. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 4656 and NGC 4657 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mou"
    }
  },
  "ngc-4676-mice": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Merging_galaxies_NGC_4676_%28captured_by_the_Hubble_Space_Telescope%29.jpg/960px-Merging_galaxies_NGC_4676_%28captured_by_the_Hubble_Space_Telescope%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Merging_galaxies_NGC_4676_(captured_by_the_Hubble_Space_Telescope).jpg",
      "author": "NASA, H. Ford (JHU), G. Illingworth (UCSC/LO), M.Clampin (STScI), G. Hartig (STScI), the ACS Science Team, and ESA",
      "license": "Public domain",
      "originalDescription": "The Advanced Camera for Surveys (ACS), the newest camera on NASA/ESA Hubble Space Telescope, has captured a spectacular pair of galaxies engaged in a celestial dance of cat and mouse or, in this case, mouse and mouse. Located 300 million light-years away in the constellation Coma Berenices, the colliding galaxies have "
    }
  },
  "ngc-4725": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/N4725s.jpg/960px-N4725s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N4725s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 4725 Picture Details: Optics 24-inch RC Optical Systems Telescope Camera SBIG STL11000 CCD Camera Filters Custom Scientific Dates April 9th 2010 Location Mount Lemmon SkyCenter Exposure LRGB: 195:60:50:60 Acquisition ACP Observatory Control Software (DC-3 Dreams),TheSky (Software Bisque), Maxim DL/CCD (Cyanogen) Pr"
    }
  },
  "ngc-4889": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Caldwell_35.jpg/960px-Caldwell_35.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_35.jpg",
      "author": "NASA Hubble",
      "license": "CC BY 2.0",
      "originalDescription": "While looking at this image, you have unwittingly become an intergalactic time traveler! Caldwell 35, also known as NGC 4889, is a galaxy that is truly far, far away — roughly 300 million light-years, or about 1,750,000,000,000,000,000,000 miles. That means the light from Caldwell 35 that reaches Earth today is 300 mil"
    }
  },
  "ngc-4945": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Spiral_Galaxy_NGC_4945.jpg/960px-Spiral_Galaxy_NGC_4945.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Spiral_Galaxy_NGC_4945.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Seen edge-on, observations of NGC 4945 suggest that this hive of stars is a spiral galaxy much like our own Milky Way, with swirling, luminous arms and a bar-shaped centre. Sites of active star formation, known as HII regions, are seen prominently in the image, appearing bright pink. These resemblances aside, NGC 4945 "
    }
  },
  "ngc-5005": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Caldwell_29_%2850191857313%29.jpg/960px-Caldwell_29_%2850191857313%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_29_(50191857313).jpg",
      "author": "NASA Hubble Space Telescope",
      "license": "CC BY 2.0",
      "originalDescription": "Caldwell 29, also known as NGC 5005, is a spiral galaxy that likely harbors a supermassive black hole at its heart. The galaxy has a feature called a low-ionization nuclear emission-line region (LINER) nucleus, which means the gas at the center of the galaxy is emitting light at certain wavelengths that indicates a sou"
    }
  },
  "ngc-5033": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/N5033s.jpg/960px-N5033s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N5033s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 5033 Picture Details: Optics 32-inch Schulman Telescope (RC Optical Systems), Acquired remotely Camera SBIG STX 16803 CCD Camera Filters AstroDon Gen II Dates May 2012 Location Mount Lemmon SkyCenter Exposure LRGB = 550:80:80:80 minutes Acquisition ACP Observatory Control Software (DC-3 Dreams),TheSky (Software Bis"
    }
  },
  "ngc-5053": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/NGC5053_-_SDSS_DR14_%28panorama%29.jpg/960px-NGC5053_-_SDSS_DR14_%28panorama%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC5053_-_SDSS_DR14_(panorama).jpg",
      "author": "Sloan Digital Sky Survey",
      "license": "CC BY 4.0",
      "originalDescription": "Color mapping The sky image is obtained by Sloan Digital Sky Survey, DR14 with SciServer. Angle of view: 12' × 12' (0.36\" per pixel), north is up. Details on the image processing pipeline: https://www.sdss.org/dr14/imaging/jpg-images-on-skyserver/"
    }
  },
  "ngc-5128": {
    "image": "https://images-assets.nasa.gov/image/PIA04624/PIA04624~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA04624",
      "author": "NASA/JPL/Caltech",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Galaxy Centaurus A — This image of the active galaxy Centaurus A was taken by NASA's Galaxy Evolution Explorer on June 7, 2003. The galaxy is located 30 million light-years from Earth and is seen edge on, with a prominent dust lane across the major axis. In this image the near ultraviolet emission is represented as gre"
    }
  },
  "ngc-5139": {
    "image": "https://cdn.eso.org/images/screen/eso0844a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso0844a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The globular cluster Omega Centauri* — Image Archive"
    }
  },
  "ngc-5189": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/NGC_5189.png/960px-NGC_5189.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_5189.png",
      "author": "NASA, ESA and the Hubble Heritage Team (STScI/AURA)",
      "license": "Public domain",
      "originalDescription": "A swoosh in space: Merry Christmas from Hubble The NASA/ESA Hubble Space Telescope celebrates the holiday season with a striking image of the planetary nebula NGC 5189. The intricate structure of the stellar eruption looks like a giant and brightly coloured ribbon in space. Planetary nebulae represent a final brief sta"
    }
  },
  "ngc-5248": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/N5248s.jpg/960px-N5248s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N5248s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 5248 Picture Details: Optics 32-inch Schulman Telescope (RC Optical Systems) Camera SBIG STX CCD Camera Filters AstroDon Generation II Dates March 3rd and 4th 2011 Location Mount Lemmon SkyCenter Exposure LRGB = 170:70:70:70 minutes Acquisition ACP Observatory Control Software (DC-3 Dreams),TheSky (Software Bisque)"
    }
  },
  "ngc-5466": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/NGC_5466_Hubble_WikiSky.jpg/960px-NGC_5466_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_5466_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "en:NGC 5466 globular cluster by en:Hubble Space Telescope ; 3.5′ view"
    }
  },
  "ngc-55": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Irregular_Galaxy_NGC_55_%28ESO_0914a%29.jpg/960px-Irregular_Galaxy_NGC_55_%28ESO_0914a%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Irregular_Galaxy_NGC_55_(ESO_0914a).jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Image of the irregular galaxy NGC 55 obtained with the Wide Field Imager on the 2.2-metre MPG/ESO telescope at ESO La Silla Observatory. The galaxy is about 7.5 million light-years away and 70 000 light-years across. The image is based on data obtained through B, V, and H-alpha filters. North is up, East to the left. T"
    }
  },
  "ngc-5746": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/NGC5746_by_Goran_Nilsson_%26_The_Liverpool_Telescope.jpg/960px-NGC5746_by_Goran_Nilsson_%26_The_Liverpool_Telescope.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC5746_by_Goran_Nilsson_%26_The_Liverpool_Telescope.jpg",
      "author": "Göran Nilsson & The Liverpool Telescope",
      "license": "CC BY-SA 4.0",
      "originalDescription": "RGB image of the galaxy NGC 5746. Data from the Liverpool Telescope, a 2 m RC telescope on La Palma, processed by Göran Nilsson. 31 x 90s exposures totaling 0.8 hours"
    }
  },
  "ngc-5897": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/NGC5897-NRGBhi.jpg/960px-NGC5897-NRGBhi.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC5897-NRGBhi.jpg",
      "author": "San Esteban",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Globular Cluster NGC 5897"
    }
  },
  "ngc-5907": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Ngc5907_stellar_stream.jpg/960px-Ngc5907_stellar_stream.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc5907_stellar_stream.jpg",
      "author": "R. Jay GaBany",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 5907 and the faint stellar stream that loops it."
    }
  },
  "ngc-6118": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/fd/NGC_6118_PanS.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6118_PanS.jpg",
      "author": "Donald Pelletier",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Image created using the Aladin Sky Atlas software from the Strasbourg Astronomical Data Center and Pan-STARRS ([ https://panstarrs.stsci.edu/ Panoramic Survey Telescope And Rapid Response System) public data."
    }
  },
  "ngc-6210": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/NGC_6210_HST.tif/lossy-page1-500px-NGC_6210_HST.tif.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6210_HST.tif",
      "author": "ESA/Hubble and NASA",
      "license": "Public domain",
      "originalDescription": "The NASA/ESA Hubble Space Telescope has taken a striking high resolution image of the curious planetary nebula NGC 6210. Located about 6500 light-years away, in the constellation of Hercules, NGC 6210 was discovered in 1825 by the German astronomer Friedrich Georg Wilhelm Struve. Although in a small telescope it appear"
    }
  },
  "ngc-6229": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/NGC_6229_hst_08118_R555B439.png/960px-NGC_6229_hst_08118_R555B439.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6229_hst_08118_R555B439.png",
      "author": "Own work",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Color rendering is done by by Aladin-software (2000A&AS..143...33B.)"
    }
  },
  "ngc-6302": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/NGC_6302_Hubble_2009.full.jpg/960px-NGC_6302_Hubble_2009.full.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6302_Hubble_2009.full.jpg",
      "author": "NASA , ESA and the Hubble SM4 ERO Team",
      "license": "Public domain",
      "originalDescription": "Butterfly Emerges from Stellar Demise in Planetary Nebula NGC 6302 The Wide Field Camera 3 (WFC3), a new camera aboard NASA's Hubble Space Telescope, snapped this image of the planetary nebula, catalogued as NGC 6302, but more popularly called the Bug Nebula or the Butterfly Nebula. WFC3 was installed by NASA astronaut"
    }
  },
  "ngc-6334": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/NGC-6334-JWST-NIRCam.jpg/960px-NGC-6334-JWST-NIRCam.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC-6334-JWST-NIRCam.jpg",
      "author": "NASA and the Space Telescope Science Institute (STScI)",
      "license": "Public domain",
      "originalDescription": "JWST's NIRCam Image of the Cat’s Paw Nebula (NGC 6334)"
    }
  },
  "ngc-6357": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Cosmic_%E2%80%98Winter%E2%80%99_Wonderland.jpg/960px-Cosmic_%E2%80%98Winter%E2%80%99_Wonderland.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Cosmic_%E2%80%98Winter%E2%80%99_Wonderland.jpg",
      "author": "NASA",
      "license": "Public domain",
      "originalDescription": "Although there are no seasons in space, this cosmic vista invokes thoughts of a frosty winter landscape. It is, in fact, a region called NGC 6357 where radiation from hot, young stars is energizing the cooler gas in the cloud that surrounds them. This composite image contains X-ray data from NASA’s Chandra X-ray Observ"
    }
  },
  "ngc-6397": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/P0321a.jpg/960px-P0321a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:P0321a.jpg",
      "author": "NASA/ESA and the Hubble Heritage Team (AURA/STScI)",
      "license": "Public domain",
      "originalDescription": "A Hubble Space Telescope (HST) image of NGC 6397 ."
    }
  },
  "ngc-6541": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Caldwell_78_%2850291821361%29.jpg/960px-Caldwell_78_%2850291821361%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_78_(50291821361).jpg",
      "author": "NASA Hubble Space Telescope",
      "license": "CC BY 2.0",
      "originalDescription": "The globular star cluster Caldwell 78, also known as NGC 6541, was first observed in the year 1826. The Italian astronomer Niccolò Cacciatore and the Scottish astronomer James Dunlop discovered the cluster independently within just a few months of each other. Caldwell 78 is best observed from equatorial latitudes in th"
    }
  },
  "ngc-6543": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Looking_at_the_Cat%E2%80%99s_Eye_Nebula_with_Hubble_%28potm2602b%29.jpg/960px-Looking_at_the_Cat%E2%80%99s_Eye_Nebula_with_Hubble_%28potm2602b%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Looking_at_the_Cat%E2%80%99s_Eye_Nebula_with_Hubble_(potm2602b).jpg",
      "author": "ESA/Hubble & NASA, Z. Tsvetanov",
      "license": "CC BY 4.0",
      "originalDescription": "For this month’s ESA/Hubble Picture of the Month , we turn our gaze to one of the most visually intricate remnants of a dying star : the Cat’s Eye Nebula, also known as NGC 6543. This extraordinary planetary nebula has captivated astronomers for decades with its elaborate and multilayered structure. Observations with E"
    }
  },
  "ngc-6572": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cd/NGC_6572.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6572.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "Public domain",
      "originalDescription": "The NASA/ESA Hubble Space Telescope has turned its eagle eye to the planetary nebula NGC 6572, a very bright example of these strange but beautiful objects. Planetary nebulae are created during the late stages of the evolution of certain stars that eject gas into space and emit intense ultraviolet radiation that makes "
    }
  },
  "ngc-663": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/NGC663HunterWilson.jpg/960px-NGC663HunterWilson.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC663HunterWilson.jpg",
      "author": "Hewholooks",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Open Star Cluster NGC663 in Cassiopeia"
    }
  },
  "ngc-6633": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/13/Ngc6633.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc6633.jpg",
      "author": "BobFranke",
      "license": "CC BY-SA 4.0",
      "originalDescription": "NGC 6633 is an open cluster in the constellation Ophiuchus, sometimes known as the Tweedledum Cluster. At a distance of about 1000 light-years, the cluster appears nearly as large as the full moon. NGC 6633 contains about 30 young hot blue stars with an age of about 600 million years. This does not seem very young unti"
    }
  },
  "ngc-6709": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Flying_Unicorn_Cluster_July_10_2026.png/960px-Flying_Unicorn_Cluster_July_10_2026.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Flying_Unicorn_Cluster_July_10_2026.png",
      "author": "Minnastronomer",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Flying Unicorn Cluster July 10 2026"
    }
  },
  "ngc-6744": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Wide_Field_Imager_view_of_a_Milky_Way_look-alike_NGC_6744.jpg/960px-Wide_Field_Imager_view_of_a_Milky_Way_look-alike_NGC_6744.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Wide_Field_Imager_view_of_a_Milky_Way_look-alike_NGC_6744.jpg",
      "author": "ESO",
      "license": "CC BY 3.0",
      "originalDescription": "This picture of the nearby galaxy NGC 6744 was taken with the Wide Field Imager on the MPG/ESO 2.2-metre telescope at La Silla. The large spiral galaxy is similar to the Milky Way, making this image look like a picture postcard of our own galaxy sent from extragalactic space. The picture was created from exposures take"
    }
  },
  "ngc-6751": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c0/NGC6751.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC6751.jpg",
      "author": "NASA, The Hubble Heritage Team (STScI/AURA)",
      "license": "Public domain",
      "originalDescription": "Glowing Eye of Planetary Nebula NGC 6751"
    }
  },
  "ngc-6752": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/NGC_6752_Hubble_WikiSky.jpg/960px-NGC_6752_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6752_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "en:NGC 6752 globular cluster by en:Hubble Space Telescope ; 3.5′ view"
    }
  },
  "ngc-6781": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/NGC-6781.jpg/960px-NGC-6781.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC-6781.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "NGC 6781 photographed by the ESO 3.6-m Telescope, using the Faint Object Spectrograph and Camera (EFOSC2), at the La Silla Observatory in the Atacama Desert, Chile"
    }
  },
  "ngc-6802": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9d/Ngc_6802_ver.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc_6802_ver.jpg",
      "author": "Irchans",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 6802"
    }
  },
  "ngc-6818": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/f6/Ngc6818.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc6818.jpg",
      "author": "The original uploader was Clh288 at English Wikipedia .",
      "license": "Public domain",
      "originalDescription": "A en:Hubble Space Telescope (HST) image of en:NGC 6818 Credit: HST/ en:NASA / en:ESA . https://esahubble.org/images/opo9811h/"
    }
  },
  "ngc-6822-barnard": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Barnard%27s_Galaxy.jpg/960px-Barnard%27s_Galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Barnard%27s_Galaxy.jpg",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "Astronomers obtained this portrait of Barnard’s Galaxy using the Wide Field Imager attached to the 2.2-metre MPG/ESO telescope at ESO’s La Silla Observatory in northern Chile . Also known as NGC 6822, this dwarf irregular galaxy is one of the Milky Way ’s galactic neighbours. The dwarf galaxy has no shortage of stellar"
    }
  },
  "ngc-6826": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/83/NGC_6826HSTFull.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6826HSTFull.jpg",
      "author": "Bruce Balick (University of Washington), Jason Alexander (University of Washington), Arsen Hajian (U.S. Naval Observatory), Yervant Terzian ",
      "license": "Public domain",
      "originalDescription": "NGC 6826"
    }
  },
  "ngc-6834": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Ngc_6834.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc_6834.jpg",
      "author": "Hein Hundal ( Irchans )",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 6834 image processed with light curves, 1 min exposure, 8\" Celestron SCT, Meade DSIC. Port Matilda, PA."
    }
  },
  "ngc-6888": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/NGC_6888.png/960px-NGC_6888.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6888.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "The Crescent Nebula (also known as NGC 6888, Caldwell 27, Sharpless 105) is an emission nebula in the constellation Cygnus. It was captured with a narrowband filter and color camera by amateur astronomer Chuck Ayoub. Target: NGC 6888 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Foc"
    }
  },
  "ngc-6934": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/NGC_6934_Hubble_WikiSky.jpg/960px-NGC_6934_Hubble_WikiSky.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6934_Hubble_WikiSky.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "en:NGC 6934 globular cluster by en:Hubble Space Telescope"
    }
  },
  "ngc-6939": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/NGC_6939_Cluster.png/960px-NGC_6939_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6939_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 6939 surrounded by IFN. It was captured with a broadband filter and color camera by amateur astronomer Chuck Ayoub. Target: NGC 6939 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color"
    }
  },
  "ngc-6940": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Mothra_Cluster_July_11_2026.png/960px-Mothra_Cluster_July_11_2026.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Mothra_Cluster_July_11_2026.png",
      "author": "Minnastronomer",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Mothra Cluster July 11 2026"
    }
  },
  "ngc-6946-fireworks": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Fireworks_Galaxy.jpg/960px-Fireworks_Galaxy.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Fireworks_Galaxy.jpg",
      "author": "Andreigusan",
      "license": "CC0",
      "originalDescription": "The Fireworks Galaxy (NGC 6946) photographed by amateur astrophotographer Andrei Gusan using a 10-inch Newtonian telescope."
    }
  },
  "ngc-6960": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Veil_Nebula_-_NGC6960.jpg/960px-Veil_Nebula_-_NGC6960.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Veil_Nebula_-_NGC6960.jpg",
      "author": "Ken Crawford",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 6960 or the Veil Nebula is a cloud of heated and ionized gas and dust in the constellation Cygnus. The analysis of the emissions from the nebula indicate the presence of oxygen, sulfur, and hydrogen. This is also one of the largest, brightest features in the x-ray sky. It is the Western Veil of the nebula (also kno"
    }
  },
  "ngc-6992": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/NGC_6992_Eastern_Veil_Nebula.jpg/960px-NGC_6992_Eastern_Veil_Nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_6992_Eastern_Veil_Nebula.jpg",
      "author": "Astrobond",
      "license": "CC BY-SA 4.0",
      "originalDescription": "This image captures a breathtaking segment of NGC 6992, widely known as the Eastern Veil Nebula. It is a testament to both the vastness of the cosmos and the precision required in modern astrophotography. Technical Overv"
    }
  },
  "ngc-7000": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/NGC_7000_%2B_IC_5070.jpg/960px-NGC_7000_%2B_IC_5070.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7000_%2B_IC_5070.jpg",
      "author": "gjdonatiello",
      "license": "CC0",
      "originalDescription": "NGC 7000 + IC 5070 Credit: Giuseppe Donatiello RA 20h 59m Dec +44° 31′ The North America Nebula (NGC 7000 or Caldwell 20) is an emission nebula in Cygnus, close to Deneb. The Pelican Nebula (IC 5070 and IC 5067) is an H II region associated with the North America Nebula. Taken with Tair-3S lenses + Canon 250mm f/2.2"
    }
  },
  "ngc-7006": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Caldwell_42.jpg/960px-Caldwell_42.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_42.jpg",
      "author": "NASA Hubble",
      "license": "CC BY 2.0",
      "originalDescription": "Caldwell 42, also known as NGC 7006, is one of 18 globular clusters in the Caldwell catalog. If you look at this Hubble image of the cluster closely, you may be able to spot several tiny background galaxies (which appear fuzzier and more extended than the cluster’s stars). Each of those distant island universes likely "
    }
  },
  "ngc-7009": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c9/MUSE_image_of_the_Saturn_Nebula.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:MUSE_image_of_the_Saturn_Nebula.jpg",
      "author": "ESO/J. Walsh",
      "license": "CC BY 4.0",
      "originalDescription": "The spectacular planetary nebula NGC 7009, or the Saturn Nebula, emerges from the darkness like a series of oddly-shaped bubbles, lit up in glorious pinks and blues. This colourful image was captured by the powerful MUSE instrument on ESO’s Very Large Telescope (VLT), as part of a study which mapped the dust inside a p"
    }
  },
  "ngc-7027": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/NGC_7027_%2849721133827%29.png/960px-NGC_7027_%2849721133827%29.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7027_(49721133827).png",
      "author": "geckzilla",
      "license": "CC BY 2.0",
      "originalDescription": "Some new data for this nebula went public yesterday, and... it's different. The observations were almost all narrowband emission lines, and there were a lot of them. Five visible, four near-infrared, two wideband near-infrared. For this image I used only the visible filters. It turned out quite colorful, and quite unli"
    }
  },
  "ngc-7129": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Flower_Bug_NGC_7129.png/960px-Flower_Bug_NGC_7129.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Flower_Bug_NGC_7129.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 7129 - the Flower Bud Nebula. It's surrounded by dark nebulae. Captured by amateur astronomer Chuck Ayoub. Target: NGC 7129 Imaging Telescope: Celestron RASA (400 focal length) Focuser: Celestron Electronic Focuser Mount: Sky-Watcher EQ6-R Pro Imaging Camera: ZWO ASI533MC Color Total Exposure Time: 13 hours"
    }
  },
  "ngc-7160": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1f/NGC_7160.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7160.png",
      "author": "Roberto Mura",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 7160 (taken from Stellarium)"
    }
  },
  "ngc-7217": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/NGC_7217_Hubble.jpg/960px-NGC_7217_Hubble.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7217_Hubble.jpg",
      "author": "en:NASA , en:STScI , en:WikiSky",
      "license": "Public domain",
      "originalDescription": "NGC 7217 by Hubble Space Telescope 1.62′ view"
    }
  },
  "ngc-7243": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/NGC_7243_.jpg/960px-NGC_7243_.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7243_.jpg",
      "author": "Egres73",
      "license": "CC BY-SA 3.0",
      "originalDescription": "ngc 7243_"
    }
  },
  "ngc-7293": {
    "image": "https://cdn.eso.org/images/screen/eso0907a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESO (European Southern Observatory)",
      "sourcePageUrl": "https://www.eso.org/public/images/eso0907a/",
      "author": "ESO",
      "license": "CC BY 4.0",
      "originalDescription": "The Helix Nebula* — Image Archive"
    }
  },
  "ngc-7317-quintet": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Stephan%27s_Quintet_Hubble_2009.full_denoise.jpg/960px-Stephan%27s_Quintet_Hubble_2009.full_denoise.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Stephan%27s_Quintet_Hubble_2009.full_denoise.jpg",
      "author": "NASA, ESA, and the Hubble SM4 ERO Team",
      "license": "Public domain",
      "originalDescription": "Galactic Wreckage in Stephan's Quintet . A clash among members of a famous galaxy quintet reveals an assortment of stars across a wide color range, from young, blue stars to aging, red stars. This portrait of Stephan's Quintet, also known as Hickson Compact Group 92, was taken by the new Wide Field Camera 3 (WFC3) aboa"
    }
  },
  "ngc-7331": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/NGC_7331_Acquired_with_the_Schulman_Telescope_at_the_Mount_Lemmon_SkyCenter.jpg/960px-NGC_7331_Acquired_with_the_Schulman_Telescope_at_the_Mount_Lemmon_SkyCenter.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7331_Acquired_with_the_Schulman_Telescope_at_the_Mount_Lemmon_SkyCenter.jpg",
      "author": "Ngc1535",
      "license": "CC BY 3.0",
      "originalDescription": "NGC 7331 Acquired with the Schulman Telescope at the Mount Lemmon SkyCenter.jpg Credit: Adam Block/Mount Lemmon SkyCenter/University of Arizona"
    }
  },
  "ngc-7380-wizard": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Wizard_Nebula%2C_NGC_7380.jpg/960px-Wizard_Nebula%2C_NGC_7380.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Wizard_Nebula,_NGC_7380.jpg",
      "author": "Chuck Ayoub",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The Wizard Nebula (NGC 7380) was created with Ha, OIII, and SII filters using the Hubble Palette. Imaging Telescope: Explore Scientific 127mm ED Refractor (952 focal length) Mount: Celestron CGX Polar Alignment: QHYCCD PoleMaster Imaging Camera: ZWO ASI1600MM-Cool Ha=80x180s OIII=115x120s SII=60x180s Total Time: 10.8 h"
    }
  },
  "ngc-7479": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Caldwell_44.jpg/960px-Caldwell_44.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Caldwell_44.jpg",
      "author": "NASA Hubble",
      "license": "CC BY 2.0",
      "originalDescription": "In this Hubble image of Caldwell 44, also known as NGC 7479, the tightly wound arms of the barred spiral galaxy create a backward \"S\" as they spin in a counter-clockwise direction. However, this galaxy, nicknamed the Propeller galaxy, emits a jet of radiation in radio wavelengths that bends in the opposite direction to"
    }
  },
  "ngc-7510": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/NGC7510_Open_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC7510_Open_Cluster.png",
      "author": "Stub Mandrel",
      "license": "CC BY-SA 4.0",
      "originalDescription": "The open cluster NGC7510, together with a small part of the nearby nebulosity of the 'Lobster Claw Nebula' SH2-157."
    }
  },
  "ngc-752": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/4a/NGC_752.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_752.png",
      "author": "Roberto Mura",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 752 (taken from Stellarium)"
    }
  },
  "ngc-7635": {
    "image": "https://esahubble.org/media/archives/images/screen/heic1608a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic1608a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The Bubble Nebula"
    }
  },
  "ngc-7662": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/7/7e/NGC_7662_%22Blue_Snowball%22.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7662_%22Blue_Snowball%22.jpg",
      "author": "Judy Schmidt",
      "license": "CC BY 2.0",
      "originalDescription": "I'm struggling to find anything to say about this one. It's pretty. Here's a link to its <a href=\"https://en.wikipedia.org/wiki/NGC_7662\" rel=\"nofollow\">Wikipedia article</a>. Red: hst_08390_11_wfpc2_f658n_pc_sci+hst_11122_18_wfpc2_f658n_pc_sci Green: hst_08390_11_wfpc2_f555w_pc_sci Blue: hst_08390_11_wfpc2_f502n_pc_s"
    }
  },
  "ngc-7686": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/NGC_7686_-_Cluster.png/960px-NGC_7686_-_Cluster.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC_7686_-_Cluster.png",
      "author": "Chuck Ayoub",
      "license": "CC0",
      "originalDescription": "This is NGC 7686 - a cluster, but not a cluster. While NGC 7686 appears to be an open star cluster, a study in 1961 shows merely a uniform scatter with no significant tendency to show a cluster main sequence. It was captured with a broadband filter and a color camera by amateur astronomer Chuck Ayoub. Target: NGC 7686 "
    }
  },
  "ngc-772": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/NGC772_-_Noirlab2209a.jpg/960px-NGC772_-_Noirlab2209a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC772_-_Noirlab2209a.jpg",
      "author": "Credit: International Gemini Observatory/NOIRLab/NSF/AURA Image processing: T.A. Rector (University of Alaska Anchorage), J. Miller (Gemini ",
      "license": "CC BY 4.0",
      "originalDescription": "Galaxy NGC 772 The overdeveloped spiral arm of the galaxy NGC 772, which was created by tidal interactions with an unruly neighbor, dominates this observation made by astronomers using the Gemini North telescope located near the summit of Maunakea in Hawai‘i. Credit: International Gemini Observatory/NOIRLab/NSF/AURA Im"
    }
  },
  "ngc-7789": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Ngc_7789_carolines_rose_2024_10_04_95x180s_iso640_bortle4.jpg/960px-Ngc_7789_carolines_rose_2024_10_04_95x180s_iso640_bortle4.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Ngc_7789_carolines_rose_2024_10_04_95x180s_iso640_bortle4.jpg",
      "author": "Bortle7",
      "license": "CC BY 4.0",
      "originalDescription": "Open star cluster NGC 7789 in Cassiopeia taken with a 6\" Newtonian telescope"
    }
  },
  "ngc-7793": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Jets_and_explosions_in_NGC_7793_%2815301077796%29.jpg/960px-Jets_and_explosions_in_NGC_7793_%2815301077796%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Jets_and_explosions_in_NGC_7793_(15301077796).jpg",
      "author": "Hubble ESA",
      "license": "CC BY 2.0",
      "originalDescription": "This new image from the NASA/ESA Hubble Space Telescope shows NGC 7793, a spiral galaxy in the constellation of Sculptor some 13 million light-years away from Earth. NGC 7793 is one of the brightest galaxies in the Sculptor Group, and one of the closest groups of galaxies to the Local Group — the group of galaxies cont"
    }
  },
  "ngc-7814": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/N7814s.jpg/960px-N7814s.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:N7814s.jpg",
      "author": "Credit Line and Copyright Adam Block/Mount Lemmon SkyCenter/University of Arizona",
      "license": "CC BY-SA 3.0 us",
      "originalDescription": "NGC 7814 Picture Details: Optics 32-inch Schulman Telescope (RCOS) Camera SBIG STL11000 CCD Camera Filters Custom Scientific Dates October 13th and 27th 2010 Location Mount Lemmon SkyCenter Exposure LRGB = 200:50:50:50 minutes Acquisition TheSky (Software Bisque), ACP (DC3 Dreams), Maxim DL/CCD (Cyanogen) Processing CC"
    }
  },
  "ngc-869-884": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Double_Cluster.jpg/960px-Double_Cluster.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Double_Cluster.jpg",
      "author": "Genuson",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Caldwell 14 - The Double Cluster taken by /u/ItFrightensMe"
    }
  },
  "ngc-891": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/NGC891HunterWilson.jpg/960px-NGC891HunterWilson.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NGC891HunterWilson.jpg",
      "author": "Hewholooks",
      "license": "CC BY-SA 3.0",
      "originalDescription": "NGC 891 Galaxy in Andromeda"
    }
  },
  "orion-constellation": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Orion_IAU.svg/960px-Orion_IAU.svg.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons (IAU & Sky & Telescope)",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Orion_IAU.svg",
      "author": "IAU and Sky & Telescope magazine (Roger Sinnott & Rick Fienberg)",
      "license": "CC BY 3.0",
      "originalDescription": "Central bright 'hunting God' between parts of Taurus and Gemini & 5 others. Hourglass form inc. diag. tight belt of 3, so 7 stars of stunning c. 0-1 mag. dominated by blue/white Rigel in SW (of -1. mag). M42, M43 deep-space between mid-leg lines."
    }
  },
  "perseids-phenomena": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Perseid_Meteor_Shower_at_Mojave_National_Preserve_%2851374983157%29_%28cropped%29.jpg/960px-Perseid_Meteor_Shower_at_Mojave_National_Preserve_%2851374983157%29_%28cropped%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Perseid_Meteor_Shower_at_Mojave_National_Preserve_(51374983157)_(cropped).jpg",
      "author": "Jim Vajda from Oxford, Ohio, USA",
      "license": "CC BY 2.0",
      "originalDescription": "This is a composite of 19 selected frames from a 3.5 hour timelapse sequence that captured the Perseid meteor shower above the Granite Mountains in Mojave National Preserve, California. Meteors: 17 frames at 15 second shutter, ISO 1600, f/2 Sky: 1 frame at 4 minute shutter, ISO 800, f/2.8, LENR, tracked Foreground: 1 f"
    }
  },
  "phen-airglow": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Airglow_in_Auvergne_%28France%29_on_13th_of_August_2015.jpg/960px-Airglow_in_Auvergne_%28France%29_on_13th_of_August_2015.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Airglow_in_Auvergne_(France)_on_13th_of_August_2015.jpg",
      "author": "Clame Reporter",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Plus faible que la lumière zodiacale, cet airglow (ou lumière nocturne) a été photographié dans le ciel de l'Allier en France. Ce phénomène se forme à une altitude comprise entre 90 et 100 km de haut, dans la thermosphère. Il est visible par les nuits très sombres et sans pollution lumineuse. La couleur verte, similair"
    }
  },
  "phen-aurora-borealis": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Aurora_borealis_over_Eielson_Air_Force_Base%2C_Alaska.jpg/960px-Aurora_borealis_over_Eielson_Air_Force_Base%2C_Alaska.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Aurora_borealis_over_Eielson_Air_Force_Base,_Alaska.jpg",
      "author": "United States Air Force photo by Senior Airman Joshua Strang",
      "license": "Public domain",
      "originalDescription": "Eielson Air Force Base , Alaska — The Aurora Borealis , or Northern Lights, shines above Bear Lake"
    }
  },
  "phen-conjunction": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/10/Conjunci%C3%B3n_entre_la_Luna_y_Venus.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Conjunci%C3%B3n_entre_la_Luna_y_Venus.jpg",
      "author": "Esteban J. Andrada",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Durante el atardecer del 6 de diciembre de 2021, se pudo observar una conjunción visual entre la Luna y el planeta Venus. Los dos objetos nocturnos más brillantes al atardecer. La Luna ubicada a unos 361.377 Km de distancia, y Venus a unos 38.407.000 de km."
    }
  },
  "phen-eta-aquariids": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Eta_Aquariids_mosaic.png/960px-Eta_Aquariids_mosaic.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Eta_Aquariids_mosaic.png",
      "author": "NASA All Sky Fireball Network",
      "license": "Public domain",
      "originalDescription": "Per the source: \"A meteor mosaic comprised of 99 images, using a blue filter, of the Eta Aquariids observed during the early morning hours from April 30 to May 8, 2013.\""
    }
  },
  "phen-geminids": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Geminids.jpg/960px-Geminids.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Geminids.jpg",
      "author": "Asim Patel",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Geminids Meteor Shower in northern hemisphere"
    }
  },
  "phen-leonids": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Leonid_Meteor.jpg/960px-Leonid_Meteor.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Leonid_Meteor.jpg",
      "author": "Navicore",
      "license": "CC BY 3.0",
      "originalDescription": "A meteor during the peak of the 2009 Leonid Meteor Shower. The photograph shows the meteor, afterglow, and wake as distinct components."
    }
  },
  "phen-lunar-eclipse": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Lunar_eclipse_04-15-2014_by_R_Jay_GaBany.jpg/960px-Lunar_eclipse_04-15-2014_by_R_Jay_GaBany.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Lunar_eclipse_04-15-2014_by_R_Jay_GaBany.jpg",
      "author": "Robert Jay GaBany",
      "license": "CC BY-SA 3.0",
      "originalDescription": "The total lunar eclipse took place on April 15, 2014. This 4 panel mosaic composite image was produced with an Officina Stellare PRO RC500 half meter telescope, an Apogee Alta U16M camera and Astrodon E-Series filters."
    }
  },
  "phen-milky-way-arch": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/ESO_-_Milky_Way.jpg/960px-ESO_-_Milky_Way.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:ESO_-_Milky_Way.jpg",
      "author": "ESO/ S. Brunier",
      "license": "CC BY 4.0",
      "originalDescription": "This magnificent 360-degree panoramic image, covering the entire southern and northern celestial sphere, reveals the cosmic landscape that surrounds our tiny blue planet. This gorgeous starscape serves as the first of three extremely high-resolution images featured in the GigaGalaxy Zoom project, launched by the Europe"
    }
  },
  "phen-noctilucent-clouds": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Noctilucent-clouds-msu-6817.jpg/960px-Noctilucent-clouds-msu-6817.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Noctilucent-clouds-msu-6817.jpg",
      "author": "Matthias Süßen",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Noctilucent clouds in Laboe , Germany"
    }
  },
  "phen-orionids": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Orionid_Meteor_Shower_Composite_%2850521737888%29.jpg/960px-Orionid_Meteor_Shower_Composite_%2850521737888%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Orionid_Meteor_Shower_Composite_(50521737888).jpg",
      "author": "Jim Vajda",
      "license": "CC BY 2.0",
      "originalDescription": "This is a composite of 19 selected frames from an overnight timelapse that captured the Orionid meteor shower. Meteors: 10 frames at 15 second shutter, ISO 800, f/2.2 Sky: 8 frames at 15 second shutte"
    }
  },
  "phen-quadrantids": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/66/Quadrantid_meteor_shower_radiant_point.jpeg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Quadrantid_meteor_shower_radiant_point.jpeg",
      "author": "EarthSky Communications, Inc.",
      "license": "CC BY-SA 3.0",
      "originalDescription": "The radiant point of the Quadrantid meteor shower is near the Big Dipper asterism and the bright star Arcturus in the constellation Bootes. At the time of the Quadrantids peak each year (early January"
    }
  },
  "phen-solar-eclipse": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Solar_eclipse_1999_4.jpg/960px-Solar_eclipse_1999_4.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Solar_eclipse_1999_4.jpg",
      "author": "Luc Viatour",
      "license": "CC BY-SA 3.0",
      "originalDescription": "Total Solar eclipse in France."
    }
  },
  "phen-supernova-type": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c8/New_Hubble_Observations_of_Supernova_1987A_Trace_Shock_Wave_%284954621859%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:New_Hubble_Observations_of_Supernova_1987A_Trace_Shock_Wave_(4954621859).jpg",
      "author": "NASA Goddard Space Flight Center from Greenbelt, MD, USA",
      "license": "Public domain",
      "originalDescription": "Image release September 2, 2010 ABOUT THIS IMAGE: This image shows the entire region around supernova 1987A. The most prominent feature in the image is a ring with dozens of bright spots. A shock wave of material unleashed by the stellar blast is slamming into regions along the ring's inner regions, heating them up, an"
    }
  },
  "phen-transit-planet": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/NASA%27s_SDO_Satellite_Captures_First_Image_of_2012_Venus_Transit_%28Full_Disc%29.jpg/960px-NASA%27s_SDO_Satellite_Captures_First_Image_of_2012_Venus_Transit_%28Full_Disc%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:NASA%27s_SDO_Satellite_Captures_First_Image_of_2012_Venus_Transit_(Full_Disc).jpg",
      "author": "NASA/SDO, HMI",
      "license": "CC BY 2.0",
      "originalDescription": "On June 5-6, 2012, NASA's Solar Dynamics Observatory (or SDO) collected images of one of the rarest predictable solar events: the transit of Venus across the face of the sun. This event happens in pairs eight years apart that are separated from each other by 105 or 121 years. The last transit was in 2004 and the next w"
    }
  },
  "phen-zodiacal-light": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Zodiacal_Light_Seen_from_Paranal.jpg/960px-Zodiacal_Light_Seen_from_Paranal.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Zodiacal_Light_Seen_from_Paranal.jpg",
      "author": "ESO/Y.Beletsky",
      "license": "CC BY 4.0",
      "originalDescription": "Zodiacal Light Seen from Paranal ."
    }
  },
  "phobos": {
    "image": "https://images-assets.nasa.gov/image/PIA10368/PIA10368~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA10368",
      "author": "NASA/JPL-Caltech/University of Arizona",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Phobos from 6,800 Kilometers Color — The High Resolution Imaging Science Experiment HiRISE camera on NASA Mars Reconnaissance Orbiter took two images of the larger of Mars two moons, Phobos, within 10 minutes of each other on March 23, 2008. This is the first."
    }
  },
  "phys-doppler-redshift": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Hubble_ultra_deep_field.jpg/960px-Hubble_ultra_deep_field.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Hubble_ultra_deep_field.jpg",
      "author": "NASA and the European Space Agency.",
      "license": "Public domain",
      "originalDescription": "The Hubble Ultra Deep Field , is an image of a small region of space in the constellation Fornax, composited from Hubble Space Telescope data accumulated over a period from September 3, 2003 through J"
    }
  },
  "phys-gravitational-lensing": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/A_Horseshoe_Einstein_Ring_from_Hubble.JPG/960px-A_Horseshoe_Einstein_Ring_from_Hubble.JPG",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:A_Horseshoe_Einstein_Ring_from_Hubble.JPG",
      "author": "Lensshoe_hubble.jpg : ESA/Hubble & NASA derivative work: Bulwersator ( talk )",
      "license": "Public domain",
      "originalDescription": "What's large and blue and can wrap itself around an entire galaxy? A gravitational lens mirage. Pictured above, the gravity of a luminous red galaxy (LRG) has gravitationally distorted the light from a much more distant blue galaxy. More typically, such light bending results in two discernible images of the distant gal"
    }
  },
  "phys-hr-diagram": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/6/6b/HRDiagram.png",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:HRDiagram.png",
      "author": "Richard Powell",
      "license": "CC BY-SA 2.5",
      "originalDescription": "Hertzsprung–Russell diagram. A plot of luminosity (absolute magnitude) against the colour of the stars ranging from the high-temperature blue-white stars on the left side of the diagram to the low temperature red stars on the right side. \"This diagram below is a plot of 22000 stars from the Hipparcos Catalogue together"
    }
  },
  "pleiades-m45": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/960px-Pleiades_large.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Pleiades_large.jpg",
      "author": "NASA, ESA, AURA/Caltech, Palomar Observatory The science team consists of: D. Soderblom and E. Nelan (STScI), F. Benedict and B. Arthur (U. ",
      "license": "Public domain",
      "originalDescription": "The Pleiades , an open cluster consisting of approximately 3,000 stars at a distance of 400 light-years (120 parsecs) from Earth in the constellation of Taurus . It is also known as ‘The Seven Sisters’, or the astronomical designations NGC 1432/35 and M 45."
    }
  },
  "pluto": {
    "image": "https://images-assets.nasa.gov/image/PIA19952/PIA19952~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA19952",
      "author": "NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "The Rich Color Variations of Pluto — NASA's New Horizons spacecraft captured this high-resolution enhanced color view of Pluto on July 14, 2015. The image combines blue, red and infrared images taken by the Ralph/Multispectral Visual Imaging Camera (MVIC). Pluto's surface sports a remarkable range of subtle colors, enh"
    }
  },
  "polaris": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Polaris_%28%CE%B1_UMi_-_1_UMi%29.jpg/960px-Polaris_%28%CE%B1_UMi_-_1_UMi%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Polaris_(%CE%B1_UMi_-_1_UMi).jpg",
      "author": "Antonio Calossi",
      "license": "CC BY-SA 4.0",
      "originalDescription": "Single shot, Sony A7r + MTO-11CA 1000mm f/10, 6400 ISO"
    }
  },
  "proxima-centauri": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/9/95/New_shot_of_Proxima_Centauri%2C_our_nearest_neighbour.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:New_shot_of_Proxima_Centauri,_our_nearest_neighbour.jpg",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "Shining brightly in this Hubble image is our closest stellar neighbour: Proxima Centauri. Proxima Centauri lies in the constellation of Centaurus (The Centaur), just over four light-years from Earth. Although it looks bright through the eye of Hubble, as you might expect from the nearest star to the Solar System, Proxi"
    }
  },
  "rigel": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg/960px-Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Rigel_and_IC_2118_-_The_Witch_Head_Nebula_-_Flickr_-_gjdonatiello.jpg",
      "author": "Giuseppe Donatiello from Oria (Brindisi), Italy",
      "license": "CC0",
      "originalDescription": "Rigel & IC2118 The Witch Head Nebula (Orion - Eridanus) Credit: Giuseppe Donatiello RA 05h 02m Dec −07° 54′ IC 2118 is a faint reflection nebula illuminated by nearby supergiant star Rigel in Orion. I"
    }
  },
  "rigil-kentaurus": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/The_sky_around_Alpha_Centauri_and_Proxima_Centauri_%28eso1629i%29.jpg/960px-The_sky_around_Alpha_Centauri_and_Proxima_Centauri_%28eso1629i%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:The_sky_around_Alpha_Centauri_and_Proxima_Centauri_(eso1629i).jpg",
      "author": "Digitized Sky Survey 2. Acknowledgement: Davide De Martin/ Mahdi Zamani",
      "license": "CC BY 4.0",
      "originalDescription": "This image of the sky around the bright star Alpha Centauri AB also shows the much fainter red dwarf star, Proxima Centauri, the closest star to the Solar System. The picture was created from pictures forming part of the Digitized Sky Survey 2. The blue halo around Alpha Centauri AB is an artifact of the photographic p"
    }
  },
  "saturn": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Saturn_global_view_from_Cassini%2C_rings_open_Better_Colour.png/960px-Saturn_global_view_from_Cassini%2C_rings_open_Better_Colour.png",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Saturn_global_view_from_Cassini,_rings_open_Better_Colour.png",
      "author": "NASA / JPL-Caltech / SSI / color composite by Gordan Ugarkovic",
      "license": "Public domain",
      "originalDescription": "Cassini captured the 30 frames required to construct this mosaic on 23 July 2008, from a distance of about a million kilometers. About a year before Saturn's equinox, the ring shadows have shifted from where they were early in Cassini's mission to a fat arc a little above the equator."
    }
  },
  "sgr-a-star": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/EHT_Sagittarius_A_black_hole.tif/lossy-page1-960px-EHT_Sagittarius_A_black_hole.tif.jpg",
    "attribution": {
      "status": "scientific_visualization",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:EHT_Sagittarius_A_black_hole.tif",
      "author": "EHT Collaboration",
      "license": "CC BY 4.0",
      "originalDescription": "This is the first image of Sgr A*, the supermassive black hole at the centre of our galaxy. It’s the first direct visual evidence of the presence of this black hole. It was captured by the Event Horizon Telescope (EHT), an array which linked together eight existing radio observatories across the planet to form a single"
    }
  },
  "sirius": {
    "image": "https://esahubble.org/media/archives/images/screen/heic0516a.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "ESA/Hubble",
      "sourcePageUrl": "https://esahubble.org/images/heic0516a/",
      "author": "ESA/Hubble & NASA",
      "license": "CC BY 4.0",
      "originalDescription": "The Dog Star, Sirius A, and its tiny companion"
    }
  },
  "sun": {
    "image": "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001138/GSFC_20171208_Archive_e001138~small.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/GSFC_20171208_Archive_e001138",
      "author": "GSFC",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "NASA's Best-Observed X-Class Flare of All Time — The March 29, 2014, X-class flare appears as a bright light on the upper right in this image from SDO, showing light in the 304 Angstrom wavelength. This wavelength shows material on the sun in what's called the transition region, where the"
    }
  },
  "titan": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Titan_and_rings_PIA14909.jpg/960px-Titan_and_rings_PIA14909.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Titan_and_rings_PIA14909.jpg",
      "author": "NASA/JPL-Caltech/Space Science Institute",
      "license": "Public domain",
      "originalDescription": "Original Caption Released with Image: The colorful globe of Saturn's largest moon, Titan, passes in front of the planet and its rings in this true color snapshot from NASA's Cassini spacecraft. The north polar hood can b"
    }
  },
  "uranus": {
    "image": "https://images-assets.nasa.gov/image/PIA18182/PIA18182~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA18182",
      "author": "NASA/JPL-Caltech",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Uranus as seen by NASA Voyager 2 — This is an image of the planet Uranus taken by the spacecraft Voyager 2 in 1986."
    }
  },
  "vega": {
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/d3/Vega_Spitzer.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vega_Spitzer.jpg",
      "author": "Courtesy NASA/JPL-Caltech/University of Arizona",
      "license": "Public domain",
      "originalDescription": "NASA's Spitzer Space Telescope recently captured this image of the star Vega, located 25 light years away in the constellation Lyra. Spitzer was able to detect the heat radiation from the cloud of dust around the star an"
    }
  },
  "venus": {
    "image": "https://images-assets.nasa.gov/image/PIA00207/PIA00207~medium.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "NASA Image and Video Library",
      "sourcePageUrl": "https://images.nasa.gov/details/PIA00207",
      "author": "NASA/JPL",
      "license": "Public Domain / NASA Media Usage Guidelines",
      "originalDescription": "Venus - Magellan and Arecibo Comparison — This image shows a comparison between NASA Magellan image right and the highest resolution Earth-based Arecibo radar image of Venus. https://science.nasa.gov/photojournal/venus-magellan-and-arecibo-comparison/"
    }
  },
  "vesta-halley": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Vesta_in_natural_color.jpg/960px-Vesta_in_natural_color.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:Vesta_in_natural_color.jpg",
      "author": "NASA / JPL / MPS / DLR / IDA / Björn Jónsson",
      "license": "Public domain",
      "originalDescription": "Vesta is a colorful world; craters of a variety of ages make splashes of lighter and darker brown against its surface. This photo was processed from data acquired on July 24, 2011, from a distance of about 5200 kilometers, during the third \"rotation characterization\" observation by Dawn."
    }
  },
  "wr-140": {
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/WR_140_with_JWST_%28WR140%29.jpg/960px-WR_140_with_JWST_%28WR140%29.jpg",
    "attribution": {
      "status": "verified",
      "sourceName": "Wikimedia Commons",
      "sourcePageUrl": "https://commons.wikimedia.org/wiki/File:WR_140_with_JWST_(WR140).jpg",
      "author": "NASA, ESA, CSA, STScI, JPL-Caltech, NSF'S NOIRLab",
      "license": "CC BY 4.0",
      "originalDescription": "The two stars in Wolf-Rayet 140, shown here, produce shells of dust every eight years that look like rings, as seen in this image from NASA’s James Webb Space Telescope. Each ring was created when the"
    }
  },
  ...SCIENTIFIC_ILLUSTRATIONS_MEDIA,
};
