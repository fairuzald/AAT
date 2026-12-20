import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchReportsThunk } from '../../store/reportsSlice';

export const CitizenReportList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { reports, loading, error, pagination } = useAppSelector(s => s.reports);

  useEffect(() => {
    dispatch(fetchReportsThunk({ visibility: 'public' }));
  }, [dispatch]);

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

  if (loading) {
    return (
      <div className="page flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page space-y-3">
        <p className="text-sm text-destructive">{error}</p>
        <Button size="sm" onClick={() => dispatch(fetchReportsThunk({ visibility: 'public' }))}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="page space-y-5">
      <div className="page-header">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Explore reports
          </h2>
          <p className="page-subtitle">
            Browse public reports submitted by citizens across the city.
          </p>
        </div>
        <Button asChild>
          <Link to="/citizen/reports/new">+ Create report</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Filters
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5">
            All status
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5">
            All categories
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5">
            All departments
          </span>
        </div>
        <span className="text-[11px] text-slate-500">
          Showing{' '}
          <span className="font-medium text-slate-700">
            {reports.length}
          </span>{' '}
          {pagination ? `of ${pagination.totalItems}` : ''} public reports
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {reports.length === 0 && (
          <Card className="col-span-full border-dashed bg-slate-50/60">
            <CardContent className="flex flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
              <p className="font-medium text-slate-700">No reports yet</p>
              <p className="mt-1">
                Be the first to create a public report about an issue in your
                area.
              </p>
            </CardContent>
          </Card>
        )}
        {reports.map(report => (
          <Card
            key={report.id}
            className="group flex flex-col overflow-hidden border-border/80 bg-card/90"
          >
            <Link
              to={`/citizen/reports/${report.id}`}
              className="flex flex-1 flex-col"
            >
              <CardHeader className="border-b border-border/70 bg-slate-50/80 group-hover:bg-slate-100">
                <CardTitle className="line-clamp-2 text-sm font-semibold text-slate-900">
                  {report.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-2 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <Badge
                    variant={
                      report.status === 'resolved'
                        ? 'success'
                        : report.status === 'rejected'
                        ? 'destructive'
                        : 'default'
                    }
                  >
                    {getStatusLabel(report.status)}
                  </Badge>
                  <Badge
                    variant={
                      report.priority === 'critical'
                        ? 'destructive'
                        : report.priority === 'high'
                        ? 'warning'
                        : 'outline'
                    }
                  >
                    {report.priority.toUpperCase()}
                  </Badge>
                  <span className="ml-auto text-[11px] text-slate-500">
                    {report.upvoteCount} upvotes
                  </span>
                </div>
                <p className="line-clamp-3 text-[13px] text-slate-700">
                  {report.description.length > 200
                    ? report.description.slice(0, 200) + '…'
                    : report.description}
                </p>
              </CardContent>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
};
