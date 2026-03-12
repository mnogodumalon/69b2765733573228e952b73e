import type { Tasten } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pencil } from 'lucide-react';

interface TastenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Tasten | null;
  onEdit: (record: Tasten) => void;
}

export function TastenViewDialog({ open, onClose, record, onEdit }: TastenViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Tasten</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tastentyp</Label>
            <Badge variant="secondary">{record.fields.tasten_typ?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Position auf Fernbedienung</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.position_beschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Aufschrift/Label</Label>
            <p className="text-sm">{record.fields.tastenlabel ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tastenbezeichnung</Label>
            <p className="text-sm">{record.fields.tasten_bezeichnung ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}