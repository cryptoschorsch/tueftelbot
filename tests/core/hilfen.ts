import {
  baueLevel,
  faehigkeitenAus,
  leseRaster,
  type Ausruestung,
  type GeladenesLevel,
  type ObjektLegende,
  type Roboterfaehigkeiten,
  type TeilKatalog,
  type Ziel,
} from '../../src/core';

/** Eigener kleiner Teile-Katalog, damit die Kern-Tests nicht von den Inhalten abhängen. */
export const TEST_KATALOG: TeilKatalog = {
  raeder: { id: 'raeder', steckplatz: 'antrieb', bringtKarten: [], faehigkeiten: [] },
  ketten: {
    id: 'ketten',
    steckplatz: 'antrieb',
    bringtKarten: [],
    faehigkeiten: ['faehrtDurchMatsch'],
  },
  federn: {
    id: 'federn',
    steckplatz: 'antrieb',
    bringtKarten: ['huepf_hoch', 'huepf_runter', 'huepf_links', 'huepf_rechts'],
    faehigkeiten: [],
  },
  giesskanne: {
    id: 'giesskanne',
    steckplatz: 'werkzeug',
    bringtKarten: ['giessen'],
    faehigkeiten: [],
  },
  greifzange: {
    id: 'greifzange',
    steckplatz: 'werkzeug',
    bringtKarten: ['aufheben', 'ablegen'],
    faehigkeiten: [],
  },
  fluegel: {
    id: 'fluegel',
    steckplatz: 'ruecken',
    bringtKarten: [],
    faehigkeiten: ['fliegtUeberWasser'],
  },
  laterne: { id: 'laterne', steckplatz: 'ruecken', bringtKarten: ['leuchten'], faehigkeiten: [] },
  rucksack: {
    id: 'rucksack',
    steckplatz: 'ruecken',
    bringtKarten: [],
    faehigkeiten: ['traegtZwei'],
  },
};

export const STANDARD_LEGENDE: ObjektLegende = {
  B: { art: 'blume' },
  M: { art: 'moehre' },
  H: { art: 'hasenbau' },
  L: { art: 'laterne' },
  P: { art: 'ding', aussehen: 'pilz', id: 'pilz' },
};

/** Baut ein Level aus einem Raster; nur die tatsächlich benutzten Objektzeichen zählen. */
export function level(
  raster: string[],
  ziele: Ziel[],
  legende: ObjektLegende = {},
): GeladenesLevel {
  const alle = { ...STANDARD_LEGENDE, ...legende };
  const benutzt = Object.fromEntries(
    Object.entries(alle).filter(([z]) => raster.some((zeile) => zeile.split(/\s+/).includes(z))),
  );
  const { welt, objekte } = leseRaster(raster, benutzt);
  return baueLevel(welt, objekte, ziele);
}

export function roboter(ausruestung: Ausruestung = { antrieb: 'raeder' }): Roboterfaehigkeiten {
  return faehigkeitenAus(ausruestung, TEST_KATALOG);
}
