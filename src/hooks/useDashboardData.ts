import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Funktionen, Tasten, Tastenbelegung, Tastengruppen, Schnellkonfiguration } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [funktionen, setFunktionen] = useState<Funktionen[]>([]);
  const [tasten, setTasten] = useState<Tasten[]>([]);
  const [tastenbelegung, setTastenbelegung] = useState<Tastenbelegung[]>([]);
  const [tastengruppen, setTastengruppen] = useState<Tastengruppen[]>([]);
  const [schnellkonfiguration, setSchnellkonfiguration] = useState<Schnellkonfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [funktionenData, tastenData, tastenbelegungData, tastengruppenData, schnellkonfigurationData] = await Promise.all([
        LivingAppsService.getFunktionen(),
        LivingAppsService.getTasten(),
        LivingAppsService.getTastenbelegung(),
        LivingAppsService.getTastengruppen(),
        LivingAppsService.getSchnellkonfiguration(),
      ]);
      setFunktionen(funktionenData);
      setTasten(tastenData);
      setTastenbelegung(tastenbelegungData);
      setTastengruppen(tastengruppenData);
      setSchnellkonfiguration(schnellkonfigurationData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const funktionenMap = useMemo(() => {
    const m = new Map<string, Funktionen>();
    funktionen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [funktionen]);

  const tastenMap = useMemo(() => {
    const m = new Map<string, Tasten>();
    tasten.forEach(r => m.set(r.record_id, r));
    return m;
  }, [tasten]);

  return { funktionen, setFunktionen, tasten, setTasten, tastenbelegung, setTastenbelegung, tastengruppen, setTastengruppen, schnellkonfiguration, setSchnellkonfiguration, loading, error, fetchAll, funktionenMap, tastenMap };
}