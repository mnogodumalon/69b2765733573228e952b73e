import type { Schnellkonfiguration, Tastenbelegung, Tastengruppen } from './app';

export type EnrichedTastenbelegung = Tastenbelegung & {
  taste_referenzName: string;
  funktion_referenzName: string;
};

export type EnrichedTastengruppen = Tastengruppen & {
  tasten_in_gruppeName: string;
};

export type EnrichedSchnellkonfiguration = Schnellkonfiguration & {
  taste_auswaehlenName: string;
  funktion_zuweisenName: string;
};
