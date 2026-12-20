import {
  Building2,
  CheckCircle2,
  FolderTree,
  Search,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  getApiCategories,
  getApiDepartments,
} from '../../../sdk/department/sdk.gen';
import type {
  CategoryList,
  Department,
} from '../../../sdk/department/types.gen';
import { TablePagination } from '../../components/shared/TablePagination';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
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

export const OfficerCategories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryList[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'true' | 'false'>(
    'all'
  );
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Stats
  const [stats, setStats] = useState({ total: 0, active: 0 });

  useEffect(() => {
    fetchData();
    fetchStats();
  }, [filterStatus, departmentFilter]);

  const fetchStats = async () => {
    try {
      const [totalRes, activeRes] = await Promise.all([
        safeApiCall(getApiCategories({ query: { limit: '1' } }), {
          silent: true,
        }),
        safeApiCall(
          getApiCategories({ query: { limit: '1', isActive: 'true' } }),
          { silent: true }
        ),
      ]);
      if (totalRes) {
        setStats({
          total: totalRes.meta?.totalItems || 0,
          active: activeRes?.meta?.totalItems || 0,
        });
      }
    } catch (e) {
      console.error('Failed to fetch category stats', e);
    }
  };

  const fetchData = async (page = currentPage) => {
    try {
      setLoading(true);
      const queryParams: any = {
        limit: '10',
        page: page.toString(),
        ...(searchTerm && { search: searchTerm }),
      };

      if (filterStatus !== 'all') {
        queryParams.isActive = filterStatus;
      }
      if (departmentFilter !== 'all') {
        queryParams.departmentId = departmentFilter;
      }

      const [categoriesRes, departmentsRes] = await Promise.all([
        safeApiCall(
          getApiCategories({
            query: queryParams,
          }),
          { errorMessage: 'Failed to load categories', silent: true }
        ),
        safeApiCall(getApiDepartments({ query: { limit: '100' } }), {
          errorMessage: 'Failed to load departments',
          silent: true,
        }),
      ]);

      if (categoriesRes) {
        setCategories(categoriesRes.data || []);
        setTotalPages(categoriesRes.meta?.totalPages || 1);
        setTotalItems(categoriesRes.meta?.totalItems || 0);
        setCurrentPage(categoriesRes.meta?.page || 1);
      }
      if (departmentsRes) {
        setDepartments(departmentsRes.data || []);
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

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      setCurrentPage(1);
      fetchData(1);
    }, 500);

    return () => clearTimeout(delaySearch);
  }, [searchTerm]);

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
          <H1 className="text-slate-900 tracking-tight">Categories</H1>
          <P className="text-slate-500 mt-1 text-lg">
            Browse report categories and procedures.
          </P>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Total Categories"
          value={stats.total}
          icon={FolderTree}
          description="System-wide categories"
        />
        <StatsCard
          title="Active"
          value={stats.active}
          icon={CheckCircle2}
          description="Available for reports"
        />
        <StatsCard
          title="Departments"
          value={departments.length}
          icon={Building2}
          description="Covering departments"
        />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 overflow-hidden rounded-xl">
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 h-10 bg-slate-50 border-slate-200 border focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all rounded-lg"
            />
          </div>

          <div className="flex gap-3 flex-wrap w-full sm:w-auto">
            <Select
              value={filterStatus}
              onValueChange={val =>
                setFilterStatus(val as 'all' | 'true' | 'false')
              }
            >
              <SelectTrigger className="h-10 w-[140px] border-slate-200 border bg-slate-50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger className="h-10 w-[200px] border-slate-200 border bg-slate-50">
                <Typography level="sm" className="text-slate-600 truncate">
                  {departmentFilter === 'all'
                    ? 'All Departments'
                    : departments.find(d => d.id === departmentFilter)?.name ||
                      'Department'}
                </Typography>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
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
                      Name
                    </Typography>
                  </TableHead>
                  <TableHead className="text-right pr-6">
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Status
                    </Typography>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <FolderTree className="h-12 w-12 mb-3 text-slate-200" />
                        <Typography
                          level="base"
                          weight="medium"
                          className="text-slate-900"
                        >
                          No categories found
                        </Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map(category => (
                    <TableRow
                      key={category.id}
                      className="hover:bg-slate-50/50 transition-colors border-b border-slate-50"
                    >
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                            <FolderTree className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div className="flex flex-col">
                            <Typography
                              level="sm"
                              weight="semibold"
                              className="text-slate-900"
                            >
                              {category.name}
                            </Typography>
                            <Typography
                              level="xs"
                              className="text-slate-500 line-clamp-1 max-w-[300px]"
                            >
                              {category.description || 'No description'}
                            </Typography>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ml-auto',
                            category.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 border'
                              : 'bg-slate-50 text-slate-600 border-slate-200 border'
                          )}
                        >
                          {category.isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" /> Inactive
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 p-4">
          {!loading && categories.length > 0 && (
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={10}
              onPageChange={handlePageChange}
              showingFrom={(currentPage - 1) * 10 + 1}
              showingTo={Math.min(currentPage * 10, totalItems)}
            />
          )}
        </div>
      </Card>
    </div>
  );
};
