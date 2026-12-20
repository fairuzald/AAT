import { Image, MapPin } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearViewAttachments, fetchAttachmentsThunk } from '../../store/mediaSlice';
import {
  clearCurrentReport,
  fetchReportByIdThunk,
  removeUpvoteThunk,
  upvoteReportThunk,
} from '../../store/reportsSlice';

export const CitizenReportDetail: React.FC = () => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { currentReport, loadingDetail, error } = useAppSelector(s => s.reports);
  const { viewAttachments, loadingAttachments } = useAppSelector(s => s.media);
  const { user } = useAppSelector(s => s.auth);

  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [upvoting, setUpvoting] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchReportByIdThunk(id));
    }

    return () => {
      dispatch(clearCurrentReport());
      dispatch(clearViewAttachments());
    };
  }, [dispatch, id]);

  // Fetch attachments when report is loaded
  useEffect(() => {
    if (currentReport?.attachmentIds && currentReport.attachmentIds.length > 0) {
      dispatch(fetchAttachmentsThunk(currentReport.attachmentIds));
    }
  }, [dispatch, currentReport?.attachmentIds]);

  const handleUpvoteToggle = async () => {
    if (!id) return;
    setUpvoting(true);

    try {
      if (hasUpvoted) {
        await dispatch(removeUpvoteThunk(id));
        setHasUpvoted(false);
      } else {
        await dispatch(upvoteReportThunk(id));
        setHasUpvoted(true);
      }
    } finally {
      setUpvoting(false);
    }
  };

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

  const isImage = (fileType: string) => fileType.startsWith('image/');

  if (loadingDetail) {
    return (
      <div className="page flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !currentReport) {
    return (
      <div className="page space-y-3">
        <p className="text-sm text-destructive">{error || 'Report not found.'}</p>
        <Button asChild size="sm" variant="secondary">
          <Link to="/citizen/reports">Back to reports</Link>
        </Button>
      </div>
    );
  }

  const isOwnReport = user && currentReport.reporterId === user.id;

  return (
    <div className="page space-y-5">
      <div className="page-header">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            {currentReport.title}
          </h2>
          <p className="page-subtitle">
            Priority {currentReport.priority.toUpperCase()} · {currentReport.upvoteCount} upvotes
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link to="/citizen/reports">Back to list</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,2.1fr),minmax(260px,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-2 text-sm">
              <Badge
                variant={
                  currentReport.status === 'resolved'
                    ? 'success'
                    : currentReport.status === 'rejected'
                    ? 'destructive'
                    : 'default'
                }
              >
                {getStatusLabel(currentReport.status)}
              </Badge>
              <Badge variant="outline">{currentReport.priority.toUpperCase()}</Badge>
              <Badge variant="outline">{currentReport.visibility}</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{currentReport.description}</p>
            </CardContent>
          </Card>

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

          {/* Media Gallery */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Media Gallery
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
                    <div key={attachment.id} className="relative group">
                      {isImage(attachment.fileType) ? (
                        <a
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <img
                            src={attachment.fileUrl}
                            alt={attachment.fileName}
                            className="w-full h-32 object-cover rounded-lg border border-border hover:opacity-90 transition-opacity"
                          />
                        </a>
                      ) : (
                        <a
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center h-32 bg-slate-100 rounded-lg border border-border hover:bg-slate-200 transition-colors"
                        >
                          <div className="text-center text-xs text-slate-600">
                            <p className="font-medium truncate max-w-[100px]">{attachment.fileName}</p>
                            <p className="text-slate-400">{attachment.fileType}</p>
                          </div>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No attachments for this report.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="font-medium text-slate-900">Submitted</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(currentReport.createdAt).toLocaleString()}
                    </p>
                  </div>
                </li>
                {currentReport.status !== 'submitted' && (
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                    <div>
                      <p className="font-medium text-slate-900">{getStatusLabel(currentReport.status)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(currentReport.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  </li>
                )}
                {currentReport.resolvedAt && (
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                    <div>
                      <p className="font-medium text-slate-900">Resolved</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(String(currentReport.resolvedAt)).toLocaleString()}
                      </p>
                    </div>
                  </li>
                )}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Officer comment</CardTitle>
            </CardHeader>
            <CardContent>
              {currentReport.reportActionComment ? (
                <p className="text-sm text-slate-700">{currentReport.reportActionComment}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No comments yet from officers.
                </p>
              )}
            </CardContent>
          </Card>

          {!isOwnReport && (
            <Button
              className="w-full"
              size="sm"
              variant={hasUpvoted ? 'secondary' : 'default'}
              onClick={handleUpvoteToggle}
              disabled={upvoting}
            >
              {upvoting ? 'Processing...' : hasUpvoted ? 'Remove upvote' : `Upvote (${currentReport.upvoteCount})`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
