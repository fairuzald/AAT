import { format } from 'date-fns';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiCategories } from '../../../sdk/department/sdk.gen';
import type { CategoryList } from '../../../sdk/department/types.gen';
import { getApiReports } from '../../../sdk/report/sdk.gen';
import type { Report } from '../../../sdk/report/types.gen';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { H1, Muted, P, Typography } from '../../components/ui/typography';
import { safeApiCall } from '../../lib/api';
import { cn } from '../../lib/utils';

interface StatusCounts {
  submitted: number;
  in_progress: number;
  resolved: number;
  rejected: number;
}

const StatsCard = ({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: any;
  description?: string;
}) => (
  <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm border-slate-100 border ring-1 ring-slate-200/50">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <Typography level="sm" weight="medium" className="text-slate-600">
        {title}
      </Typography>
      <Icon className="h-4 w-4 text-slate-400" />
    </CardHeader>
    <CardContent>
      <Typography level="2xl" weight="bold" className="text-slate-900">
        {value}
      </Typography>
      {description && <Muted className="text-xs mt-1">{description}</Muted>}
    </CardContent>
  </Card>
);

const ReportListItem: React.FC<{ report: Report; categoryName: string }> = ({
  report,
  categoryName,
}) => {
  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'border-slate-300 text-slate-700 bg-slate-50',
      normal: 'border-blue-300 text-blue-700 bg-blue-50',
      high: 'border-amber-300 text-amber-700 bg-amber-50',
      critical: 'border-red-300 text-red-700 bg-red-50',
    };
    return colors[priority] || colors.normal;
  };

  const statusMap: Record<string, any> = {
    submitted: {
      color: 'text-blue-600',
      icon: AlertCircle,
      label: 'Submitted',
    },
    in_progress: { color: 'text-amber-600', icon: Clock, label: 'In Progress' },
    resolved: {
      color: 'text-emerald-600',
      icon: CheckCircle2,
      label: 'Resolved',
    },
    rejected: { color: 'text-red-600', icon: XCircle, label: 'Rejected' },
  };

  const status = statusMap[report.status] || {
    color: 'text-slate-600',
    icon: AlertCircle,
    label: report.status,
  };
  const StatusIcon = status.icon;

  return (
    <div className="group flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 transition-all hover:bg-slate-50 hover:shadow-md hover:border-slate-200">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <div
          className={cn(
            'h-10 w-10 rounded-full flex items-center justify-center bg-slate-50 border border-slate-100 shrink-0',
            status.color.replace('text-', 'bg-').replace('600', '50')
          )}
        >
          <StatusIcon className={cn('w-5 h-5', status.color)} />
        </div>
        <div className="min-w-0">
          <Typography
            level="sm"
            weight="semibold"
            className="text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors"
          >
            {report.title}
          </Typography>
          <div className="flex items-center gap-2 mt-0.5">
            <Typography level="xs" className="text-slate-500 line-clamp-1">
              {format(new Date(report.createdAt), 'MMM d, yyyy')} •{' '}
              {categoryName}
            </Typography>
          </div>
        </div>
      </div>
      <div className="ml-4 flex flex-col items-end gap-2">
        <Badge variant="outline" className={getPriorityColor(report.priority)}>
          {report.priority.toUpperCase()}
        </Badge>
        <Typography level="xs" className={cn('font-medium', status.color)}>
          {status.label}
        </Typography>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<CategoryList[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    submitted: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [reportsRes, categoriesRes] = await Promise.all([
          safeApiCall(getApiReports({ query: { limit: 50 } }), {
            errorMessage: 'Failed to load reports',
            silent: true,
          }),
          safeApiCall(getApiCategories({ query: { limit: '50' } }), {
            errorMessage: 'Failed to load categories',
            silent: true,
          }),
        ]);

        if (categoriesRes) {
          setCategories(categoriesRes.data || []);
        }

        if (reportsRes) {
          const reportsList = reportsRes.data || [];
          setReports(reportsList);

          const counts: StatusCounts = {
            submitted: 0,
            in_progress: 0,
            resolved: 0,
            rejected: 0,
          };

          reportsList.forEach((report: Report) => {
            if (report.status in counts) {
              counts[report.status as keyof StatusCounts]++;
            }
          });

          setStatusCounts(counts);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const total = reports.length;

  return (
    <div className="space-y-8 p-8 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <H1 className="text-slate-900 tracking-tight">Dashboard</H1>
          <P className="text-slate-500 mt-1 text-lg">
            System overview and recent activity.
          </P>
        </div>
        <Button className="bg-slate-900 text-white hover:bg-slate-800" asChild>
          <Link to="/admin/reports">View All Reports</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Reports"
          value={total}
          icon={FileText}
          description="Recent activity"
        />
        <StatsCard
          title="Pending Review"
          value={statusCounts.submitted}
          icon={AlertCircle}
          description="Needs attention"
        />
        <StatsCard
          title="In Progress"
          value={statusCounts.in_progress}
          icon={Clock}
          description="Currently being handled"
        />
        <StatsCard
          title="Resolved"
          value={statusCounts.resolved}
          icon={CheckCircle2}
          description="Completed cases"
        />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 rounded-xl overflow-hidden">
        <CardHeader className="border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Recent Reports
              </CardTitle>
              <CardDescription className="text-slate-500 mt-1">
                Latest submissions from citizens
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:flex"
              asChild
            >
              <Link
                to="/admin/reports"
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 bg-slate-50/30">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-slate-300" />
              </div>
              <Typography
                level="base"
                weight="medium"
                className="text-slate-900"
              >
                No reports yet
              </Typography>
              <Typography level="sm" className="text-slate-500 max-w-sm mt-1">
                As citizens submit complaints, they will appear here for your
                review.
              </Typography>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.slice(0, 6).map(report => (
                <ReportListItem
                  key={report.id}
                  report={report}
                  categoryName={
                    categories.find(c => c.id === report.categoryId)?.name ||
                    'Uncategorized'
                  }
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
