// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Funktionen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    funktionsname?: string;
    funktionskategorie?: LookupValue;
    beschreibung?: string;
    befehlscode?: string;
  };
}

export interface Tasten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    tasten_typ?: LookupValue;
    position_beschreibung?: string;
    tastenlabel?: string;
    tasten_bezeichnung?: string;
  };
}

export interface Tastenbelegung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    taste_referenz?: string; // applookup -> URL zu 'Tasten' Record
    funktion_referenz?: string; // applookup -> URL zu 'Funktionen' Record
    belegungskontext?: string;
    notizen?: string;
  };
}

export interface Tastengruppen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    gruppenname?: string;
    gruppenbeschreibung?: string;
    tasten_in_gruppe?: string; // applookup -> URL zu 'Tasten' Record
  };
}

export interface Schnellkonfiguration {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    konfigurationsnotiz?: string;
    taste_auswaehlen?: string; // applookup -> URL zu 'Tasten' Record
    funktion_zuweisen?: string; // applookup -> URL zu 'Funktionen' Record
  };
}

export const APP_IDS = {
  FUNKTIONEN: '69b2763daaeb34a521d27e44',
  TASTEN: '69b27642ef312ba9fb1f98c8',
  TASTENBELEGUNG: '69b27643de047165f59c7806',
  TASTENGRUPPEN: '69b2764372fecf2d23091896',
  SCHNELLKONFIGURATION: '69b2764446837022d3f71872',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  funktionen: {
    funktionskategorie: [{ key: "tv", label: "TV" }, { key: "stb", label: "STB (Set-Top-Box)" }, { key: "video", label: "Video" }, { key: "audio", label: "Audio" }, { key: "navigation", label: "Navigation" }, { key: "numerisch", label: "Numerisch" }, { key: "mediensteuerung", label: "Mediensteuerung" }, { key: "sonstige", label: "Sonstige" }],
  },
  tasten: {
    tasten_typ: [{ key: "navigation", label: "Navigationstaste" }, { key: "funktion", label: "Funktionstaste" }, { key: "medien", label: "Mediensteuerung" }, { key: "power", label: "Ein/Aus-Taste" }, { key: "volume_programm", label: "Lautstärke/Programm" }, { key: "numerisch", label: "Numerische Taste (0-9)" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'funktionen': {
    'funktionsname': 'string/text',
    'funktionskategorie': 'lookup/select',
    'beschreibung': 'string/textarea',
    'befehlscode': 'string/text',
  },
  'tasten': {
    'tasten_typ': 'lookup/select',
    'position_beschreibung': 'string/textarea',
    'tastenlabel': 'string/text',
    'tasten_bezeichnung': 'string/text',
  },
  'tastenbelegung': {
    'taste_referenz': 'applookup/select',
    'funktion_referenz': 'applookup/select',
    'belegungskontext': 'string/text',
    'notizen': 'string/textarea',
  },
  'tastengruppen': {
    'gruppenname': 'string/text',
    'gruppenbeschreibung': 'string/textarea',
    'tasten_in_gruppe': 'applookup/select',
  },
  'schnellkonfiguration': {
    'konfigurationsnotiz': 'string/textarea',
    'taste_auswaehlen': 'applookup/select',
    'funktion_zuweisen': 'applookup/select',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateFunktionen = StripLookup<Funktionen['fields']>;
export type CreateTasten = StripLookup<Tasten['fields']>;
export type CreateTastenbelegung = StripLookup<Tastenbelegung['fields']>;
export type CreateTastengruppen = StripLookup<Tastengruppen['fields']>;
export type CreateSchnellkonfiguration = StripLookup<Schnellkonfiguration['fields']>;