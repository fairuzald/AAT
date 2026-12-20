import { format } from 'date-fns';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit,
  Eye,
  FileText,
  Filter,
  MapPin,
  MoreVertical,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiCategories } from '../../../sdk/department/sdk.gen';
import type { CategoryList } from '../../../sdk/department/types.gen';
import { getApiReports } from '../../../sdk/report/sdk.gen';
import type { Report } from '../../../sdk/report/types.gen';
import { ReportActionDialog } from '../../components/shared/ReportActionDialog';
import { TablePagination } from '../../components/shared/TablePagination';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Skeleton } from '../../components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { H1, Muted, P, Typography } from '../../components/ui/typography';
import { safeApiCall } from '../../lib/api';
import { cn } from '../../lib/utils';

export const AdminReports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<CategoryList[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
  });

  useEffect(() => {
    fetchData();
    fetchStats();
  }, [statusFilter, categoryFilter]);

  const fetchStats = async () => {
    try {
      const [totalRes, submittedRes, progressRes, resolvedRes] =
        await Promise.all([
          safeApiCall(getApiReports({ query: { limit: 1 } }), { silent: true }),
          safeApiCall(
            getApiReports({ query: { limit: 1, status: 'submitted' } }),
            { silent: true }
          ),
          safeApiCall(
            getApiReports({ query: { limit: 1, status: 'in_progress' } }),
            { silent: true }
          ),
          safeApiCall(
            getApiReports({ query: { limit: 1, status: 'resolved' } }),
            { silent: true }
          ),
        ]);
      if (totalRes) {
        setStats({
          total: totalRes.meta?.totalItems || 0,
          submitted: submittedRes?.meta?.totalItems || 0,
          inProgress: progressRes?.meta?.totalItems || 0,
          resolved: resolvedRes?.meta?.totalItems || 0,
        });
      }
    } catch (e) {
      console.error('Failed to fetch report stats', e);
    }
  };

  const fetchData = async (page = currentPage) => {
    try {
      setLoading(true);
      const queryParams: any = {
        limit: 10,
        page: page,
      };

      if (statusFilter !== 'all') queryParams.status = statusFilter;
      if (categoryFilter !== 'all') queryParams.categoryId = categoryFilter;

      const [reportsResponse, categoriesResponse] = await Promise.all([
        safeApiCall(
          getApiReports({
            query: queryParams,
          }),
          { errorMessage: 'Failed to load reports', silent: true }
        ),
        safeApiCall(getApiCategories({ query: { limit: '100' } }), {
          errorMessage: 'Failed to load categories',
          silent: true,
        }),
      ]);

      if (reportsResponse) {
        // Filter for critical reports only (client-side as API doesn't support priority filter yet)
        const criticalReports = (reportsResponse.data || []).filter(
          r => r.priority === 'critical'
        );
        setReports(criticalReports);
        setTotalPages(reportsResponse.meta?.totalPages || 1);
        setTotalItems(reportsResponse.meta?.totalItems || 0);
        setCurrentPage(reportsResponse.meta?.page || 1);
      }

      if (categoriesResponse) {
        setCategories(categoriesResponse.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchData(page);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      submitted: 'bg-blue-50 text-blue-700 border-blue-200',
      in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
      resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      rejected: 'bg-red-50 text-red-700 border-red-200',
    };

    const icons: Record<string, any> = {
      submitted: AlertCircle,
      in_progress: Clock,
      resolved: CheckCircle2,
      rejected: XCircle,
    };

    const Icon = icons[status] || AlertCircle;
    const label =
      status.replace('_', ' ').charAt(0).toUpperCase() +
      status.replace('_', ' ').slice(1);

    return (
      <div
        className={cn(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
          styles[status] || styles.submitted
        )}
      >
        <Icon className="w-3 h-3 mr-1.5" />
        {label}
      </div>
    );
  };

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

  return (
    <div className="space-y-8 p-8 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <H1 className="text-slate-900 tracking-tight">Reports</H1>
          <P className="text-slate-500 mt-1 text-lg">
            Monitor and manage citizen reports.
          </P>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard title="Total Reports" value={stats.total} icon={FileText} />
        <StatsCard
          title="Submitted"
          value={stats.submitted}
          icon={AlertCircle}
          description="Pending review"
        />
        <StatsCard
          title="In Progress"
          value={stats.inProgress}
          icon={Clock}
          description="Currently being handled"
        />
        <StatsCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          description="Successfully completed"
        />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 overflow-hidden rounded-xl">
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-4 justify-between items-center">
          {/* Filters */}
          <div className="flex gap-3 flex-wrap w-full">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Typography level="sm" weight="medium" className="text-slate-700">
                Filters:
              </Typography>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-[180px] border-slate-200 border bg-slate-50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-10 w-[220px] border-slate-200 border bg-slate-50">
                <Typography level="sm" className="text-slate-600 truncate">
                  {categoryFilter === 'all'
                    ? 'Category'
                    : categories.find(c => c.id === categoryFilter)?.name ||
                      'Category'}
                </Typography>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="relative w-full overflow-auto">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80 border-b border-slate-100">
                  <TableHead className="py-4 pl-6">
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Report
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Category
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Location
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Date
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Status
                    </Typography>
                  </TableHead>
                  <TableHead className="text-right pr-6">
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Actions
                    </Typography>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <FileText className="h-12 w-12 mb-3 text-slate-200" />
                        <Typography
                          level="base"
                          weight="medium"
                          className="text-slate-900"
                        >
                          No reports found
                        </Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  reports.map(report => (
                    <TableRow
                      key={report.id}
                      className="hover:bg-slate-50/50 transition-colors border-b border-slate-50"
                    >
                      <TableCell className="py-4 pl-6">
                        <div className="flex flex-col max-w-[300px]">
                          <Typography
                            level="sm"
                            weight="semibold"
                            className="text-slate-900 line-clamp-1"
                          >
                            {report.title}
                          </Typography>
                          <Typography
                            level="xs"
                            className="text-slate-500 line-clamp-2 mt-0.5"
                          >
                            {report.description}
                          </Typography>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-slate-50 text-slate-600 border-slate-200 border"
                        >
                          {categories.find(c => c.id === report.categoryId)
                            ?.name || 'Uncategorized'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 opacity-70" />
                          <Typography
                            level="xs"
                            className="truncate max-w-[150px]"
                          >
                            {report.locationAddress || 'No location'}
                          </Typography>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Typography
                          level="xs"
                          className="text-slate-600 tabular-nums"
                        >
                          {format(new Date(report.createdAt), 'MMM d, yyyy')}
                        </Typography>
                        <Typography
                          level="xs"
                          className="text-slate-400 tabular-nums"
                        >
                          {format(new Date(report.createdAt), 'HH:mm')}
                        </Typography>
                      </TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                      <TableCell className="text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-slate-600"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedReport(report);
                                setDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Update Status
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link to={`/admin/reports/${report.id}`}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {!loading && reports.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 p-4">
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={10}
              onPageChange={handlePageChange}
              showingFrom={(currentPage - 1) * 10 + 1}
              showingTo={Math.min(currentPage * 10, totalItems)}
            />
          </div>
        )}
      </Card>

      {selectedReport && (
        <ReportActionDialog
          report={selectedReport}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSuccess={() => {
            fetchData();
            fetchStats();
          }}
        />
      )}
    </div>
  );
};
