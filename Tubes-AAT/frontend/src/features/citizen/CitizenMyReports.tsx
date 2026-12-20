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
import { fetchMyReportsThunk } from '../../store/reportsSlice';

export const CitizenMyReports: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);
  const { myReports, loading, error } = useAppSelector(s => s.reports);

  useEffect(() => {
    if (user) {
      dispatch(fetchMyReportsThunk({ reporterId: user.id }));
    }
  }, [dispatch, user]);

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
          <p className="text-sm text-muted-foreground">Loading your reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page space-y-3">
        <p className="text-sm text-destructive">{error}</p>
        <Button
          size="sm"
          onClick={() => user && dispatch(fetchMyReportsThunk({ reporterId: user.id }))}
        >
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
            My reports
          </h2>
          <p className="page-subtitle">
            All reports you have submitted using this account.
          </p>
        </div>
        <Button asChild>
          <Link to="/citizen/reports/new">+ Create report</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {myReports.length === 0 && (
          <Card className="col-span-full border-dashed bg-slate-50/60">
            <CardContent className="flex flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
              <p className="font-medium text-slate-700">No reports yet</p>
              <p className="mt-1">
                You have not created any reports yet. Start by submitting your
                first issue.
              </p>
            </CardContent>
          </Card>
        )}
        {myReports.map(report => (
          <Card
            key={report.id}
            className="flex flex-col overflow-hidden border-border/80 bg-card/90"
          >
            <CardHeader className="border-b border-border/70 bg-slate-50/80">
              <CardTitle className="line-clamp-2 text-sm font-semibold text-slate-900">
                {report.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <Badge variant="outline">{report.priority.toUpperCase()}</Badge>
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
              </div>
              <p className="line-clamp-3 text-[13px] text-slate-700">
                {report.description.length > 200
                  ? report.description.slice(0, 200) + '…'
                  : report.description}
              </p>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="mt-2 justify-start px-0 text-xs text-primary"
              >
                <Link to={`/citizen/reports/${report.id}`}>View details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
