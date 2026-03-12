import type { EnrichedSchnellkonfiguration, EnrichedTastenbelegung, EnrichedTastengruppen } from '@/types/enriched';
import type { Funktionen, Schnellkonfiguration, Tasten, Tastenbelegung, Tastengruppen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface TastenbelegungMaps {
  tastenMap: Map<string, Tasten>;
  funktionenMap: Map<string, Funktionen>;
}

export function enrichTastenbelegung(
  tastenbelegung: Tastenbelegung[],
  maps: TastenbelegungMaps
): EnrichedTastenbelegung[] {
  return tastenbelegung.map(r => ({
    ...r,
    taste_referenzName: resolveDisplay(r.fields.taste_referenz, maps.tastenMap, 'tastenlabel'),
    funktion_referenzName: resolveDisplay(r.fields.funktion_referenz, maps.funktionenMap, 'funktionsname'),
  }));
}

interface TastengruppenMaps {
  tastenMap: Map<string, Tasten>;
}

export function enrichTastengruppen(
  tastengruppen: Tastengruppen[],
  maps: TastengruppenMaps
): EnrichedTastengruppen[] {
  return tastengruppen.map(r => ({
    ...r,
    tasten_in_gruppeName: resolveDisplay(r.fields.tasten_in_gruppe, maps.tastenMap, 'tastenlabel'),
  }));
}

interface SchnellkonfigurationMaps {
  tastenMap: Map<string, Tasten>;
  funktionenMap: Map<string, Funktionen>;
}

export function enrichSchnellkonfiguration(
  schnellkonfiguration: Schnellkonfiguration[],
  maps: SchnellkonfigurationMaps
): EnrichedSchnellkonfiguration[] {
  return schnellkonfiguration.map(r => ({
    ...r,
    taste_auswaehlenName: resolveDisplay(r.fields.taste_auswaehlen, maps.tastenMap, 'tastenlabel'),
    funktion_zuweisenName: resolveDisplay(r.fields.funktion_zuweisen, maps.funktionenMap, 'funktionsname'),
  }));
}
