import {
  CheckCircle2,
  Edit,
  Filter,
  FolderTree,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  deleteApiCategoriesId,
  getApiCategories,
  getApiCategoriesId,
  getApiDepartments,
  postApiCategories,
  putApiCategoriesId,
} from '../../../sdk/department/sdk.gen';
import type {
  Category,
  CategoryList,
  Department,
} from '../../../sdk/department/types.gen';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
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
import { CategoryFormDialog } from './components/CategoryFormDialog';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryList[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'true' | 'false'>(
    'all'
  );
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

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
        setStats(prev => ({ ...prev, total: totalRes.meta?.totalItems || 0 }));
      }
      if (activeRes) {
        setStats(prev => ({
          ...prev,
          active: activeRes.meta?.totalItems || 0,
        }));
      }
    } catch (e) {
      console.error('Failed stats', e);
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

      if (filterStatus !== 'all') queryParams.isActive = filterStatus;
      if (departmentFilter !== 'all')
        queryParams.departmentId = departmentFilter;

      const [categoriesResponse, departmentsResponse] = await Promise.all([
        safeApiCall(
          getApiCategories({
            query: queryParams,
          }),
          { errorMessage: 'Failed to load categories', silent: true }
        ),
        safeApiCall(getApiDepartments({ query: { limit: '50' } }), {
          errorMessage: 'Failed to load departments',
          silent: true,
        }),
      ]);

      if (categoriesResponse) {
        setCategories(categoriesResponse.data || []);
        setTotalPages(categoriesResponse.meta?.totalPages || 1);
        setTotalItems(categoriesResponse.meta?.totalItems || 0);
        setCurrentPage(categoriesResponse.meta?.page || 1);
      }

      if (departmentsResponse) {
        setDepartments(departmentsResponse.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = async (categoryList: CategoryList) => {
    const response = await safeApiCall(
      getApiCategoriesId({ path: { id: categoryList.id } }),
      { errorMessage: 'Failed to load category details', silent: true }
    );

    if (response && response.data) {
      const detail = response.data as any;
      setEditingCategory({
        id: categoryList.id,
        name: categoryList.name,
        description: categoryList.description,
        departmentId: detail.department?.id || '',
        isActive: categoryList.isActive,
        createdAt: categoryList.createdAt,
        updatedAt: categoryList.updatedAt,
      });
      setIsDialogOpen(true);
    }
  };

  const handleCreateOrUpdate = async (data: any) => {
    try {
      setActionLoading(true);
      if (editingCategory) {
        await safeApiCall(
          putApiCategoriesId({ path: { id: editingCategory.id }, body: data }),
          {
            successMessage: 'Category updated successfully',
            errorMessage: 'Failed to update category',
          }
        );
      } else {
        await safeApiCall(postApiCategories({ body: data }), {
          successMessage: 'Category created successfully',
          errorMessage: 'Failed to create category',
        });
      }
      setIsDialogOpen(false);
      setEditingCategory(null);
      await fetchData();
      fetchStats();
    } catch (error) {
      console.error('Error saving category:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (category: CategoryList) => {
    await safeApiCall(
      putApiCategoriesId({
        path: { id: category.id },
        body: { isActive: !category.isActive },
      }),
      {
        successMessage: `Category ${
          !category.isActive ? 'activated' : 'deactivated'
        }`,
        errorMessage: 'Failed to update category status',
        onSuccess: () => fetchData(),
      }
    );
  };

  const handleDeleteClick = (categoryId: string) => {
    setCategoryToDelete(categoryId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    await safeApiCall(
      deleteApiCategoriesId({ path: { id: categoryToDelete } }),
      {
        successMessage: 'Category deleted successfully',
        errorMessage: 'Failed to delete category',
        onSuccess: () => fetchData(),
      }
    );
    fetchStats();
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <H1 className="text-slate-900 tracking-tight">Categories</H1>
          <P className="text-slate-500 mt-1 text-lg">
            Manage report categories available to citizens.
          </P>
        </div>
        <Button
          onClick={() => {
            setEditingCategory(null);
            setIsDialogOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all h-11 px-6 rounded-lg"
        >
          <Plus className="w-4 h-4 mr-2" />
          <Typography level="sm" weight="medium" className="text-white">
            Add Category
          </Typography>
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <StatsCard
          title="Total Categories"
          value={stats.total}
          icon={FolderTree}
          description="Defined categories"
        />
        <StatsCard
          title="Active Categories"
          value={stats.active}
          icon={CheckCircle2}
          description="Available for reports"
        />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 overflow-hidden rounded-xl">
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-[350px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 h-10 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all rounded-lg"
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <Select
              value={filterStatus}
              onValueChange={(val: any) => setFilterStatus(val)}
            >
              <SelectTrigger className="h-10 w-[150px] border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <Typography level="sm" className="text-slate-600">
                    {filterStatus === 'all'
                      ? 'Status'
                      : filterStatus === 'true'
                      ? 'Active'
                      : 'Inactive'}
                  </Typography>
                </div>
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
              <SelectTrigger className="h-10 w-[200px] border-slate-200 bg-slate-50">
                <Typography level="sm" className="text-slate-600 truncate">
                  {departmentFilter === 'all'
                    ? 'Department'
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
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Description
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
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12">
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
                          <Typography
                            level="sm"
                            weight="semibold"
                            className="text-slate-900"
                          >
                            {category.name}
                          </Typography>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <Typography
                          level="xs"
                          className="text-slate-600 line-clamp-2"
                        >
                          {category.description || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <div
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                            category.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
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
                              onClick={() => handleEditClick(category)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleActive(category)}
                            >
                              {category.isActive ? (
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
                              onClick={() => handleDeleteClick(category.id)}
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

        {!loading && categories.length > 0 && (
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

      <CategoryFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        category={editingCategory}
        departments={departments}
        onSubmit={handleCreateOrUpdate}
        loading={actionLoading}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              category.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Category
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
