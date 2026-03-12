import type { Schnellkonfiguration, Tasten, Funktionen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface SchnellkonfigurationViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Schnellkonfiguration | null;
  onEdit: (record: Schnellkonfiguration) => void;
  tastenList: Tasten[];
  funktionenList: Funktionen[];
}

export function SchnellkonfigurationViewDialog({ open, onClose, record, onEdit, tastenList, funktionenList }: SchnellkonfigurationViewDialogProps) {
  function getTastenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return tastenList.find(r => r.record_id === id)?.fields.tastenlabel ?? '—';
  }

  function getFunktionenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return funktionenList.find(r => r.record_id === id)?.fields.funktionsname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Schnellkonfiguration</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Notiz</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.konfigurationsnotiz ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Taste</Label>
            <p className="text-sm">{getTastenDisplayName(record.fields.taste_auswaehlen)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Funktion zuweisen</Label>
            <p className="text-sm">{getFunktionenDisplayName(record.fields.funktion_zuweisen)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}