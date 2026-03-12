import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichTastenbelegung } from '@/lib/enrich';
import type { Tasten, Funktionen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, Pencil, Trash2, Zap, Radio, Volume2, Navigation, Hash, Power, Grid3x3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { TastenDialog } from '@/components/dialogs/TastenDialog';
import { TastenbelegungDialog } from '@/components/dialogs/TastenbelegungDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import { StatCard } from '@/components/StatCard';

const TASTE_TYP_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  navigation: { label: 'Navigation', icon: <Navigation size={14} />, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
  funktion: { label: 'Funktion', icon: <Zap size={14} />, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
  medien: { label: 'Medien', icon: <Radio size={14} />, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
  power: { label: 'Ein/Aus', icon: <Power size={14} />, color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
  volume_programm: { label: 'Lautstärke', icon: <Volume2 size={14} />, color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
  numerisch: { label: 'Numerisch', icon: <Hash size={14} />, color: 'text-slate-600', bg: 'bg-slate-50 border-slate-200' },
};

export default function DashboardOverview() {
  const {
    funktionen, tasten, tastenbelegung, tastengruppen,
    funktionenMap, tastenMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedTastenbelegung = enrichTastenbelegung(tastenbelegung, { tastenMap, funktionenMap });

  // Build a map: tasten_record_id -> tastenbelegung entry (first hit per taste)
  const belegungByTaste = useMemo(() => {
    const m = new Map<string, typeof enrichedTastenbelegung[0]>();
    for (const b of enrichedTastenbelegung) {
      const tid = extractRecordId(b.fields.taste_referenz);
      if (tid && !m.has(tid)) m.set(tid, b);
    }
    return m;
  }, [enrichedTastenbelegung]);

  // Group tasten by type
  const tastenByType = useMemo(() => {
    const groups: Record<string, Tasten[]> = {};
    for (const t of tasten) {
      const key = t.fields.tasten_typ?.key ?? 'sonstige';
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    }
    return groups;
  }, [tasten]);

  const [selectedTaste, setSelectedTaste] = useState<Tasten | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  // Dialogs
  const [tasteDialogOpen, setTasteDialogOpen] = useState(false);
  const [editTaste, setEditTaste] = useState<Tasten | undefined>();
  const [belegungDialogOpen, setBelegungDialogOpen] = useState(false);
  const [editBelegungId, setEditBelegungId] = useState<string | undefined>();
  const [editBelegungFields, setEditBelegungFields] = useState<any>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'taste' | 'belegung'; id: string } | null>(null);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'taste') {
      await LivingAppsService.deleteTastenEntry(deleteTarget.id);
      if (selectedTaste?.record_id === deleteTarget.id) setSelectedTaste(null);
    } else {
      await LivingAppsService.deleteTastenbelegungEntry(deleteTarget.id);
    }
    setDeleteTarget(null);
    fetchAll();
  }, [deleteTarget, selectedTaste, fetchAll]);

  const handleOpenBelegungCreate = useCallback(() => {
    if (!selectedTaste) return;
    setEditBelegungId(undefined);
    setEditBelegungFields({
      taste_referenz: createRecordUrl(APP_IDS.TASTEN, selectedTaste.record_id),
    });
    setBelegungDialogOpen(true);
  }, [selectedTaste]);

  const handleOpenBelegungEdit = useCallback((belegungId: string, fields: any) => {
    setEditBelegungId(belegungId);
    setEditBelegungFields(fields);
    setBelegungDialogOpen(true);
  }, []);

  // Filtered tasten
  const displayedTasten = useMemo(() => {
    if (!activeFilter) return tasten;
    return tasten.filter(t => t.fields.tasten_typ?.key === activeFilter);
  }, [tasten, activeFilter]);

  const assignedCount = useMemo(() =>
    tasten.filter(t => belegungByTaste.has(t.record_id)).length,
    [tasten, belegungByTaste]
  );

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const selectedBelegung = selectedTaste ? belegungByTaste.get(selectedTaste.record_id) : undefined;
  const selectedFunktion = selectedBelegung
    ? funktionenMap.get(extractRecordId(selectedBelegung.fields.funktion_referenz) ?? '')
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fernbedienung</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tasten konfigurieren und Funktionen zuweisen
          </p>
        </div>
        <Button
          onClick={() => { setEditTaste(undefined); setTasteDialogOpen(true); }}
          className="self-start sm:self-auto"
          size="sm"
        >
          <Plus size={16} className="mr-1.5" />
          Neue Taste
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Tasten gesamt"
          value={String(tasten.length)}
          description="Registrierte Tasten"
          icon={<Grid3x3 size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Zugewiesen"
          value={String(assignedCount)}
          description="Mit Funktion belegt"
          icon={<Zap size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Funktionen"
          value={String(funktionen.length)}
          description="Verfügbare Funktionen"
          icon={<Radio size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Gruppen"
          value={String(tastengruppen.length)}
          description="Tastengruppen"
          icon={<Navigation size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main workspace: keyboard grid + detail panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Remote Control Button Grid */}
        <div className="lg:col-span-2 rounded-2xl border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Tastenlayout</h2>
            {/* Type filter pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setActiveFilter(null)}
                className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                  !activeFilter
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                }`}
              >
                Alle
              </button>
              {Object.keys(TASTE_TYP_CONFIG).map(key => {
                const cfg = TASTE_TYP_CONFIG[key];
                const count = tastenByType[key]?.length ?? 0;
                if (count === 0) return null;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveFilter(activeFilter === key ? null : key)}
                    className={`px-2.5 py-1 text-xs rounded-full border transition-colors flex items-center gap-1 ${
                      activeFilter === key
                        ? 'bg-primary text-primary-foreground border-primary'
                        : `${cfg.bg} ${cfg.color} hover:opacity-80`
                    }`}
                  >
                    {cfg.icon}
                    {cfg.label}
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {displayedTasten.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
              <Grid3x3 size={36} className="opacity-30" />
              <p className="text-sm">Keine Tasten vorhanden</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setEditTaste(undefined); setTasteDialogOpen(true); }}
              >
                <Plus size={14} className="mr-1" /> Erste Taste erstellen
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2">
              {displayedTasten.map(taste => {
                const typKey = taste.fields.tasten_typ?.key ?? '';
                const cfg = TASTE_TYP_CONFIG[typKey];
                const isBelegt = belegungByTaste.has(taste.record_id);
                const isSelected = selectedTaste?.record_id === taste.record_id;

                return (
                  <button
                    key={taste.record_id}
                    onClick={() => setSelectedTaste(isSelected ? null : taste)}
                    className={`
                      relative group flex flex-col items-center justify-center gap-1
                      rounded-xl border-2 p-2 min-h-[72px] text-center transition-all
                      ${isSelected
                        ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20'
                        : cfg
                          ? `${cfg.bg} ${cfg.color} hover:shadow-sm hover:scale-[1.02]`
                          : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted hover:scale-[1.02]'
                      }
                    `}
                  >
                    {/* Assigned indicator */}
                    {isBelegt && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-green-500" title="Funktion zugewiesen" />
                    )}
                    <span className="text-xs font-bold leading-tight line-clamp-2">
                      {taste.fields.tastenlabel || taste.fields.tasten_bezeichnung || '?'}
                    </span>
                    {taste.fields.tasten_bezeichnung && taste.fields.tastenlabel && (
                      <span className="text-[10px] opacity-60 leading-tight line-clamp-1">
                        {taste.fields.tasten_bezeichnung}
                      </span>
                    )}
                    {cfg && (
                      <span className={`text-[10px] flex items-center gap-0.5 opacity-70 ${cfg.color}`}>
                        {cfg.icon}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detail Panel */}
        <div className="rounded-2xl border bg-card p-5 flex flex-col gap-4">
          {selectedTaste ? (
            <>
              {/* Taste Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground text-base">
                    {selectedTaste.fields.tastenlabel || selectedTaste.fields.tasten_bezeichnung || 'Taste'}
                  </h3>
                  {selectedTaste.fields.tastenlabel && selectedTaste.fields.tasten_bezeichnung && (
                    <p className="text-sm text-muted-foreground">{selectedTaste.fields.tasten_bezeichnung}</p>
                  )}
                  {selectedTaste.fields.tasten_typ && (
                    <div className="mt-1">
                      {(() => {
                        const cfg = TASTE_TYP_CONFIG[selectedTaste.fields.tasten_typ.key];
                        return cfg ? (
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
                            {cfg.icon} {cfg.label}
                          </span>
                        ) : (
                          <Badge variant="secondary">{selectedTaste.fields.tasten_typ.label}</Badge>
                        );
                      })()}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => { setEditTaste(selectedTaste); setTasteDialogOpen(true); }}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    title="Taste bearbeiten"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ type: 'taste', id: selectedTaste.record_id })}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Taste löschen"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {selectedTaste.fields.position_beschreibung && (
                <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                  <p className="text-xs font-medium text-foreground mb-0.5">Position</p>
                  {selectedTaste.fields.position_beschreibung}
                </div>
              )}

              <div className="border-t pt-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">Zugewiesene Funktion</p>
                  {selectedBelegung ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          handleOpenBelegungEdit(selectedBelegung.record_id, {
                            ...selectedBelegung.fields,
                            taste_referenz: selectedBelegung.fields.taste_referenz,
                            funktion_referenz: selectedBelegung.fields.funktion_referenz,
                          });
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                        title="Belegung bearbeiten"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ type: 'belegung', id: selectedBelegung.record_id })}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Belegung entfernen"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleOpenBelegungCreate}>
                      <Plus size={12} className="mr-1" /> Zuweisen
                    </Button>
                  )}
                </div>

                {selectedBelegung && selectedFunktion ? (
                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap size={16} className="text-primary shrink-0" />
                      <span className="font-semibold text-sm text-foreground">
                        {selectedFunktion.fields.funktionsname}
                      </span>
                    </div>
                    {selectedFunktion.fields.funktionskategorie && (
                      <Badge variant="outline" className="text-xs">
                        {selectedFunktion.fields.funktionskategorie.label}
                      </Badge>
                    )}
                    {selectedFunktion.fields.beschreibung && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {selectedFunktion.fields.beschreibung}
                      </p>
                    )}
                    {selectedFunktion.fields.befehlscode && (
                      <code className="block text-xs bg-muted rounded px-2 py-1 font-mono text-foreground/80 break-all">
                        {selectedFunktion.fields.befehlscode}
                      </code>
                    )}
                    {selectedBelegung.fields.belegungskontext && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">Kontext:</span> {selectedBelegung.fields.belegungskontext}
                      </p>
                    )}
                    {selectedBelegung.fields.notizen && (
                      <p className="text-xs text-muted-foreground italic">
                        {selectedBelegung.fields.notizen}
                      </p>
                    )}
                  </div>
                ) : selectedBelegung ? (
                  <div className="rounded-xl bg-muted/50 border p-3 text-xs text-muted-foreground">
                    Funktion nicht gefunden
                  </div>
                ) : (
                  <div className="rounded-xl bg-muted/30 border border-dashed p-4 text-center">
                    <p className="text-xs text-muted-foreground">Keine Funktion zugewiesen</p>
                    <button
                      onClick={handleOpenBelegungCreate}
                      className="mt-2 text-xs text-primary hover:underline"
                    >
                      Funktion zuweisen →
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12 gap-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                <Grid3x3 size={22} className="text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">Taste auswählen</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Klicke auf eine Taste um Details und Funktionsbelegung zu sehen
                </p>
              </div>
              <div className="mt-2 space-y-1 text-left w-full max-w-[180px]">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                  Funktion zugewiesen
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/30 border border-border shrink-0" />
                  Keine Funktion
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Funktionen overview */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Verfügbare Funktionen</h2>
          <span className="text-xs text-muted-foreground">{funktionen.length} Einträge</span>
        </div>
        {funktionen.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Keine Funktionen vorhanden</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {funktionen.map(fn => {
              const usedCount = enrichedTastenbelegung.filter(b => {
                const fid = extractRecordId(b.fields.funktion_referenz);
                return fid === fn.record_id;
              }).length;
              return (
                <div
                  key={fn.record_id}
                  className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3 hover:bg-muted/40 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Zap size={14} className="text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground leading-tight truncate">
                      {fn.fields.funktionsname || '—'}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {fn.fields.funktionskategorie && (
                        <span className="text-[10px] text-muted-foreground">
                          {fn.fields.funktionskategorie.label}
                        </span>
                      )}
                      {usedCount > 0 && (
                        <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                          {usedCount}× belegt
                        </span>
                      )}
                    </div>
                    {fn.fields.befehlscode && (
                      <code className="text-[10px] text-muted-foreground/70 font-mono block mt-1 truncate">
                        {fn.fields.befehlscode}
                      </code>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <TastenDialog
        open={tasteDialogOpen}
        onClose={() => setTasteDialogOpen(false)}
        onSubmit={async (fields) => {
          if (editTaste) {
            await LivingAppsService.updateTastenEntry(editTaste.record_id, fields);
          } else {
            await LivingAppsService.createTastenEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editTaste?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Tasten']}
      />

      <TastenbelegungDialog
        open={belegungDialogOpen}
        onClose={() => setBelegungDialogOpen(false)}
        onSubmit={async (fields) => {
          if (editBelegungId) {
            await LivingAppsService.updateTastenbelegungEntry(editBelegungId, fields);
          } else {
            await LivingAppsService.createTastenbelegungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editBelegungFields}
        tastenList={tasten}
        funktionenList={funktionen}
        enablePhotoScan={AI_PHOTO_SCAN['Tastenbelegung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={deleteTarget?.type === 'taste' ? 'Taste löschen' : 'Belegung entfernen'}
        description={
          deleteTarget?.type === 'taste'
            ? 'Diese Taste wirklich löschen? Zugehörige Belegungen bleiben erhalten.'
            : 'Funktionszuweisung dieser Taste wirklich entfernen?'
        }
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
