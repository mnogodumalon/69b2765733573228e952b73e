import type { Tastengruppen, Tasten } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface TastengruppenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Tastengruppen | null;
  onEdit: (record: Tastengruppen) => void;
  tastenList: Tasten[];
}

export function TastengruppenViewDialog({ open, onClose, record, onEdit, tastenList }: TastengruppenViewDialogProps) {
  function getTastenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return tastenList.find(r => r.record_id === id)?.fields.tastenlabel ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Tastengruppen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gruppenname</Label>
            <p className="text-sm">{record.fields.gruppenname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Beschreibung</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.gruppenbeschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tasten in dieser Gruppe</Label>
            <p className="text-sm">{getTastenDisplayName(record.fields.tasten_in_gruppe)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}