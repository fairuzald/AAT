import { format } from 'date-fns';
import { Edit, Image, MapPin, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Report } from '../../../sdk/report/types.gen';
import { ReportActionDialog } from '../../components/shared/ReportActionDialog';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearViewAttachments, fetchAttachmentsThunk } from '../../store/mediaSlice';
import { clearCurrentReport, fetchReportByIdThunk } from '../../store/reportsSlice';

export const AdminReportDetail: React.FC = () => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { currentReport, loadingDetail, error } = useAppSelector(s => s.reports);
  const { viewAttachments, loadingAttachments } = useAppSelector(s => s.media);

  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchReportByIdThunk(id));
    }

    return () => {
      dispatch(clearCurrentReport());
      dispatch(clearViewAttachments());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (currentReport?.attachmentIds && currentReport.attachmentIds.length > 0) {
      dispatch(fetchAttachmentsThunk(currentReport.attachmentIds));
    }
  }, [dispatch, currentReport?.attachmentIds]);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Submitted';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'success' as const;
      case 'rejected':
        return 'destructive' as const;
      case 'in_progress':
        return 'warning' as const;
      default:
        return 'default' as const;
    }
  };

  const isImage = (fileType: string) => fileType.startsWith('image/');

  if (loadingDetail) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !currentReport) {
    return (
      <div className="p-8 space-y-3">
        <p className="text-sm text-destructive">{error || 'Report not found.'}</p>
        <Button asChild size="sm" variant="secondary">
          <Link to="/admin/reports">Back to reports</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{currentReport.title}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Report ID: {currentReport.id} · Reporter: {currentReport.reporterId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={() => setDialogOpen(true)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Update Status
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link to="/admin/reports">Back to list</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Status & Priority</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <Badge variant={getStatusBadgeVariant(currentReport.status)}>
                {getStatusLabel(currentReport.status)}
              </Badge>
              <Badge
                variant={
                  currentReport.priority === 'critical'
                    ? 'destructive'
                    : currentReport.priority === 'high'
                    ? 'warning'
                    : 'outline'
                }
              >
                {currentReport.priority.toUpperCase()}
              </Badge>
              <Badge variant="outline">{currentReport.visibility}</Badge>
              <span className="text-xs text-slate-500 ml-auto">
                {currentReport.upvoteCount} upvotes
              </span>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {currentReport.description}
              </p>
            </CardContent>
          </Card>

          {/* Location */}
          {currentReport.locationAddress && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700">{currentReport.locationAddress}</p>
              </CardContent>
            </Card>
          )}

          {/* Attachments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Attachments ({viewAttachments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingAttachments ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : viewAttachments.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {viewAttachments.map(attachment => (
                    <div key={attachment.id} className="relative">
                      {isImage(attachment.fileType) ? (
                        <a
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={attachment.fileUrl}
                            alt={attachment.fileName}
                            className="w-full h-40 object-cover rounded-lg border hover:opacity-90 transition-opacity"
                          />
                        </a>
                      ) : (
                        <a
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center justify-center h-40 bg-slate-100 rounded-lg border hover:bg-slate-200 transition-colors"
                        >
                          <p className="text-xs font-medium truncate max-w-full px-2">
                            {attachment.fileName}
                          </p>
                          <p className="text-xs text-slate-400">{attachment.fileType}</p>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No attachments for this report.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                  <div>
                    <p className="font-medium text-slate-900">Submitted</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(currentReport.createdAt), 'PPp')}
                    </p>
                  </div>
                </li>
                {currentReport.status !== 'submitted' && (
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-blue-50" />
                    <div>
                      <p className="font-medium text-slate-900">
                        {getStatusLabel(currentReport.status)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(currentReport.updatedAt), 'PPp')}
                      </p>
                    </div>
                  </li>
                )}
              </ol>
            </CardContent>
          </Card>

          {/* Officer Comment */}
          <Card>
            <CardHeader>
              <CardTitle>Action Comment</CardTitle>
            </CardHeader>
            <CardContent>
              {currentReport.reportActionComment ? (
                <p className="text-sm text-slate-700">{currentReport.reportActionComment}</p>
              ) : (
                <p className="text-sm text-muted-foreground">No comment added yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Admin-only info */}
          <Card>
            <CardHeader>
              <CardTitle>System Info</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500 space-y-1">
              <p>Category ID: {currentReport.categoryId}</p>
              <p>Reporter ID: {currentReport.reporterId}</p>
              <p>Created: {format(new Date(currentReport.createdAt), 'PPpp')}</p>
              <p>Updated: {format(new Date(currentReport.updatedAt), 'PPpp')}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog */}
      <ReportActionDialog
        report={currentReport as unknown as Report}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          if (id) {
            dispatch(fetchReportByIdThunk(id));
          }
        }}
      />
    </div>
  );
};
