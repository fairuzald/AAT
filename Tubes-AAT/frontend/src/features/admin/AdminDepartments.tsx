import {
  Building2,
  CheckCircle2,
  Edit,
  MoreVertical,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  deleteApiDepartmentsId,
  getApiDepartments,
  postApiDepartments,
  putApiDepartmentsId,
} from '../../../sdk/department/sdk.gen';
import type { Department } from '../../../sdk/department/types.gen';
import { TablePagination } from '../../components/shared/TablePagination';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { Input } from '../../components/ui/input';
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
import { DepartmentFormDialog } from './components/DepartmentFormDialog';

export const AdminDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'true' | 'false'>(
    'all'
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<string | null>(
    null
  );

  useEffect(() => {
    fetchDepartments();
  }, [filterStatus]);

  const fetchDepartments = async (page = currentPage) => {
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

      const response = await safeApiCall(
        getApiDepartments({
          query: queryParams,
        }),
        {
          errorMessage: 'Failed to load departments',
          silent: true,
        }
      );

      if (response) {
        setDepartments(response.data || []);
        setTotalPages(response.meta?.totalPages || 1);
        setTotalItems(response.meta?.totalItems || 0);
        setCurrentPage(response.meta?.page || 1);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (formData: any) => {
    try {
      setActionLoading(true);

      if (editingDepartment) {
        await safeApiCall(
          putApiDepartmentsId({
            path: { id: editingDepartment.id },
            body: formData,
          }),
          {
            successMessage: 'Department updated successfully',
            errorMessage: 'Failed to update department',
          }
        );
      } else {
        await safeApiCall(
          postApiDepartments({
            body: formData,
          }),
          {
            successMessage: 'Department created successfully',
            errorMessage: 'Failed to create department',
          }
        );
      }

      setIsDialogOpen(false);
      setEditingDepartment(null);
      await fetchDepartments();
    } catch (error) {
      console.error('Error saving department:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (department: Department) => {
    await safeApiCall(
      putApiDepartmentsId({
        path: { id: department.id },
        body: { isActive: !department.isActive },
      }),
      {
        successMessage: `Department ${
          !department.isActive ? 'activated' : 'deactivated'
        }`,
        errorMessage: 'Failed to update department status',
        onSuccess: () => fetchDepartments(),
      }
    );
  };

  const handleDeleteClick = (departmentId: string) => {
    setDepartmentToDelete(departmentId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!departmentToDelete) return;

    await safeApiCall(
      deleteApiDepartmentsId({
        path: { id: departmentToDelete },
      }),
      {
        successMessage: 'Department deleted successfully',
        errorMessage: 'Failed to delete department',
        onSuccess: () => fetchDepartments(),
      }
    );
    setDeleteDialogOpen(false);
    setDepartmentToDelete(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchDepartments(page);
  };

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      setCurrentPage(1);
      fetchDepartments(1);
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
    <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm border-slate-100 ring-1 ring-slate-200/50">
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <H1 className="text-slate-900 tracking-tight">Departments</H1>
          <P className="text-slate-500 mt-1 text-lg">
            Manage city departments and their configurations.
          </P>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              setEditingDepartment(null);
              setIsDialogOpen(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all h-11 px-6 rounded-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            <Typography level="sm" weight="medium" className="text-white">
              Add Department
            </Typography>
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <StatsCard
          title="Total Departments"
          value={totalItems}
          icon={Building2}
          description="Registered departments found"
        />
        <StatsCard
          title="Active Status"
          value={departments.filter(d => d.isActive).length}
          icon={CheckCircle2}
          description="Visible on current page"
        />
      </div>

      {/* Main Content */}
      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 overflow-hidden rounded-xl">
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-[350px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, code, or description..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 h-10 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all rounded-lg"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:flex items-center text-slate-600 border-slate-200 hover:bg-slate-50"
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                <Typography level="sm">
                  Filter:{' '}
                  {filterStatus === 'all'
                    ? 'All Status'
                    : filterStatus === 'true'
                    ? 'Active Only'
                    : 'Inactive Only'}
                </Typography>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                All Departments
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('true')}>
                Active Only
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('false')}>
                Inactive Only
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
                  <TableHead className="w-[300px] py-4 pl-6">
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Department Name
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Code
                    </Typography>
                  </TableHead>
                  <TableHead className="max-w-[300px]">
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Contact Info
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
                {departments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <Building2 className="h-12 w-12 mb-3 text-slate-200" />
                        <Typography
                          level="base"
                          weight="medium"
                          className="text-slate-900"
                        >
                          No departments found
                        </Typography>
                        <Typography level="sm" className="text-slate-500 mt-1">
                          Try adjusting your filters or add a new department.
                        </Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  departments.map(dept => (
                    <TableRow
                      key={dept.id}
                      className="hover:bg-slate-50/50 transition-colors border-b border-slate-50"
                    >
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                            <Building2 className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex flex-col">
                            <Typography
                              level="sm"
                              weight="semibold"
                              className="text-slate-900"
                            >
                              {dept.name}
                            </Typography>
                            <Typography
                              level="xs"
                              className="text-slate-500 line-clamp-1 max-w-[200px]"
                              title={dept.description || ''}
                            >
                              {dept.description || 'No description provided'}
                            </Typography>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="font-mono bg-slate-100 text-slate-600 border-slate-200"
                        >
                          {dept.code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {dept.email && (
                            <div className="flex items-center gap-2 text-slate-600">
                              <span className="opacity-70 text-xs">📧</span>{' '}
                              <Typography level="xs">{dept.email}</Typography>
                            </div>
                          )}
                          {dept.phone && (
                            <div className="flex items-center gap-2 text-slate-600">
                              <span className="opacity-70 text-xs">📞</span>{' '}
                              <Typography level="xs">{dept.phone}</Typography>
                            </div>
                          )}
                          {!dept.email && !dept.phone && (
                            <Typography
                              level="xs"
                              className="text-slate-400 italic"
                            >
                              No contact info
                            </Typography>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                            dept.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          )}
                        >
                          {dept.isActive ? (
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
                          <DropdownMenuContent
                            align="end"
                            className="w-[160px]"
                          >
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingDepartment(dept);
                                setIsDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleActive(dept)}
                            >
                              {dept.isActive ? (
                                <>
                                  <XCircle className="w-4 h-4 mr-2 text-amber-500" />{' '}
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" />{' '}
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(dept.id)}
                              className="text-red-600 focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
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

        <div className="border-t border-slate-100 bg-slate-50/50 p-4">
          {!loading && departments.length > 0 && (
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

      <DepartmentFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        department={editingDepartment}
        onSubmit={handleCreateOrUpdate}
        loading={actionLoading}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              department and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Department
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
