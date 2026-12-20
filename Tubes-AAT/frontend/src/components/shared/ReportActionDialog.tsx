import React, { useState } from 'react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Textarea } from '../ui/textarea';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  escalateReportThunk,
  ReportPriority,
  ReportStatus,
  updateReportThunk,
} from '../../store/reportsSlice';
import type { Report } from '../../../sdk/report/types.gen';

interface ReportActionDialogProps {
  report: Report;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const ReportActionDialog: React.FC<ReportActionDialogProps> = ({
  report,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const dispatch = useAppDispatch();
  const { loadingUpdate } = useAppSelector(s => s.reports);

  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [priority, setPriority] = useState<ReportPriority>(report.priority);
  const [comment, setComment] = useState(report.reportActionComment || '');
  const [escalateMode, setEscalateMode] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');

  const handleUpdate = async () => {
    const result = await dispatch(
      updateReportThunk({
        id: report.id,
        status,
        priority,
        reportActionComment: comment || undefined,
      })
    );

    if (updateReportThunk.fulfilled.match(result)) {
      onOpenChange(false);
      onSuccess?.();
    }
  };

  const handleEscalate = async () => {
    if (!escalateReason.trim()) return;

    const result = await dispatch(
      escalateReportThunk({
        id: report.id,
        reason: escalateReason,
      })
    );

    if (escalateReportThunk.fulfilled.match(result)) {
      onOpenChange(false);
      onSuccess?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {escalateMode ? 'Escalate Report' : 'Update Report'}
          </DialogTitle>
          <DialogDescription>
            {escalateMode
              ? 'Escalate this report to critical priority.'
              : 'Update the status, priority, or add a comment to this report.'}
          </DialogDescription>
        </DialogHeader>

        {escalateMode ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for Escalation</label>
              <Textarea
                value={escalateReason}
                onChange={e => setEscalateReason(e.target.value)}
                placeholder="Explain why this report needs to be escalated to critical priority..."
                rows={4}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={status} onValueChange={v => setStatus(v as ReportStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={priority} onValueChange={v => setPriority(v as ReportPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Action Comment</label>
              <Textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Add a note about this action (optional)..."
                rows={3}
              />
            </div>
          </div>
        )}

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          {!escalateMode && (
            <Button
              variant="outline"
              onClick={() => setEscalateMode(true)}
              disabled={loadingUpdate}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Escalate
            </Button>
          )}
          {escalateMode && (
            <Button
              variant="outline"
              onClick={() => setEscalateMode(false)}
              disabled={loadingUpdate}
            >
              Back
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loadingUpdate}>
            Cancel
          </Button>
          <Button
            onClick={escalateMode ? handleEscalate : handleUpdate}
            disabled={loadingUpdate || (escalateMode && !escalateReason.trim())}
          >
            {loadingUpdate ? 'Saving...' : escalateMode ? 'Escalate' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
