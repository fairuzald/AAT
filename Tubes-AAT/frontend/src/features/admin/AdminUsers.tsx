import {
  CheckCircle2,
  Filter,
  MoreVertical,
  Search,
  Shield,
  Trash2,
  User,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  deleteApiUsersId,
  getApiUsers,
  postApiUsers,
} from '../../../sdk/auth/sdk.gen';
import type { UserDao } from '../../../sdk/auth/types.gen';
import { getApiDepartments } from '../../../sdk/department/sdk.gen';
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
import { UserFormDialog } from './components/UserFormDialog';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserDao[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDao | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  // Stats
  const [stats, setStats] = useState({ total: 0, officers: 0, citizens: 0 });

  useEffect(() => {
    fetchData();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [totalRes, officerRes, citizenRes] = await Promise.all([
        safeApiCall(getApiUsers({ query: { limit: '1' } }), { silent: true }),
        safeApiCall(getApiUsers({ query: { limit: '1', role: 'officer' } }), {
          silent: true,
        }),
        safeApiCall(getApiUsers({ query: { limit: '1', role: 'citizen' } }), {
          silent: true,
        }),
      ]);
      if (totalRes && officerRes && citizenRes) {
        setStats({
          total: totalRes.meta?.totalItems || 0,
          officers: officerRes.meta?.totalItems || 0,
          citizens: citizenRes.meta?.totalItems || 0,
        });
      }
    } catch (e) {
      console.error('Failed to fetch user stats', e);
    }
  };

  const fetchData = async (page = currentPage) => {
    try {
      setLoading(true);
      const [usersResponse, departmentsResponse] = await Promise.all([
        safeApiCall(
          getApiUsers({
            query: {
              limit: '10',
              page: page.toString(),
              ...(searchTerm && { search: searchTerm }),
              ...(roleFilter !== 'all' && { role: roleFilter as any }),
              ...(departmentFilter !== 'all' && {
                departmentId: departmentFilter,
              }),
            },
          }),
          { errorMessage: 'Failed to load users', silent: true }
        ),
        safeApiCall(getApiDepartments({ query: { limit: '50' } }), {
          errorMessage: 'Failed to load departments',
          silent: true,
        }),
      ]);

      if (usersResponse) {
        setUsers(usersResponse.data || []);
        setTotalPages(usersResponse.meta?.totalPages || 1);
        setTotalItems(usersResponse.meta?.totalItems || 0);
        setCurrentPage(usersResponse.meta?.page || 1);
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

  const handleCreateOrUpdate = async (data: any) => {
    try {
      setActionLoading(true);
      await safeApiCall(postApiUsers({ body: data }), {
        successMessage: 'User created successfully',
        errorMessage: 'Failed to create user',
      });
      setIsDialogOpen(false);
      setEditingUser(null);
      await fetchData();
      fetchStats();
    } catch (error) {
      console.error('Error saving user:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteClick = (userId: string) => {
    setUserToDelete(userId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    await safeApiCall(deleteApiUsersId({ path: { id: userToDelete } }), {
      successMessage: 'User deleted successfully',
      errorMessage: 'Failed to delete user',
      onSuccess: () => fetchData(),
    });
    fetchStats();
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchData(page);
  };

  const getDepartmentName = (departmentId: string | null) => {
    if (!departmentId) return '-';
    const dept = departments.find(d => d.id === departmentId);
    return dept?.name || 'Unknown';
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      citizen: 'border-slate-300 text-slate-700 bg-slate-50',
      officer: 'border-blue-300 text-blue-700 bg-blue-50',
      admin: 'border-purple-300 text-purple-700 bg-purple-50',
    };
    return colors[role] || colors.citizen;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      setCurrentPage(1);
      fetchData(1);
    }, 500);
    return () => clearTimeout(delaySearch);
  }, [searchTerm, roleFilter, departmentFilter]);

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
          <H1 className="text-slate-900 tracking-tight">Users</H1>
          <P className="text-slate-500 mt-1 text-lg">
            Manage system users, roles, and access.
          </P>
        </div>
        <Button
          onClick={() => {
            setEditingUser(null);
            setIsDialogOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all h-11 px-6 rounded-lg"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          <Typography level="sm" weight="medium" className="text-white">
            Add User
          </Typography>
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl">
        <StatsCard
          title="Total Users"
          value={stats.total}
          icon={Users}
          description="Registered accounts"
        />
        <StatsCard
          title="Officers"
          value={stats.officers}
          icon={Shield}
          description="Department staff & admins"
        />
        <StatsCard
          title="Citizens"
          value={stats.citizens}
          icon={User}
          description="Public users"
        />
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 bg-white ring-1 ring-slate-200/50 overflow-hidden rounded-xl">
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-[350px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 h-10 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all rounded-lg"
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="h-10 w-[150px] border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <Typography level="sm" className="text-slate-600">
                    {roleFilter === 'all'
                      ? 'Role'
                      : roleFilter.charAt(0).toUpperCase() +
                        roleFilter.slice(1)}
                  </Typography>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="citizen">Citizen</SelectItem>
                <SelectItem value="officer">Officer</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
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
                      User
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Role
                    </Typography>
                  </TableHead>
                  <TableHead>
                    <Typography
                      level="xs"
                      weight="semibold"
                      className="text-slate-600"
                    >
                      Department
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
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <Users className="h-12 w-12 mb-3 text-slate-200" />
                        <Typography
                          level="base"
                          weight="medium"
                          className="text-slate-900"
                        >
                          No users found
                        </Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map(user => (
                    <TableRow
                      key={user.id}
                      className="hover:bg-slate-50/50 transition-colors border-b border-slate-50"
                    >
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">
                            {getInitials(user.fullName)}
                          </div>
                          <div className="flex flex-col">
                            <Typography
                              level="sm"
                              weight="semibold"
                              className="text-slate-900"
                            >
                              {user.fullName}
                            </Typography>
                            <Typography level="xs" className="text-slate-500">
                              {user.email}
                            </Typography>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getRoleBadgeColor(user.role)}
                        >
                          {user.role.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Typography level="sm" className="text-slate-600">
                          {getDepartmentName(user.departmentId)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <div
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                            user.isVerified
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          )}
                        >
                          {user.isVerified ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" /> Unverified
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
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(user.id)}
                              className="text-red-600 focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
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

          {!loading && users.length > 0 && (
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
        </div>
      </Card>

      <UserFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        user={editingUser}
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
              user.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
