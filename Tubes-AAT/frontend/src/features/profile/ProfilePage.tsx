import {
  Building2,
  CheckCircle2,
  Edit2,
  Mail,
  Phone,
  Save,
  Shield,
  User,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { getApiUsersMe, putApiUsersMe } from '../../../sdk/auth/sdk.gen';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Separator } from '../../components/ui/separator';
import { H2, H3, Muted, P } from '../../components/ui/typography';
import { safeApiCall } from '../../lib/api';
import { cn } from '../../lib/utils';
import { restoreAuthState } from '../../store/authSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';

interface ProfileFormData {
  fullName: string;
  phone: string;
}

const getRoleLabel = (role: string) => {
  switch (role) {
    case 'admin':
      return 'System Administrator';
    case 'officer':
      return 'Government Officer';
    default:
      return 'Private Citizen';
  }
};

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty },
  } = useForm<ProfileFormData>({
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
    },
  });

  // Fetch fresh profile data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      const response = await safeApiCall(getApiUsersMe(), { silent: true });
      if (response && response.data && response.data.data) {
        // Update local form with fresh data
        const profile = response.data.data;
        setValue('fullName', profile.fullName);
        setValue('phone', profile.phone || '');
      }
    };
    fetchProfile();
  }, [setValue]);

  const onSubmit = async (data: ProfileFormData) => {
    setLoading(true);
    try {
      const response = await safeApiCall(
        putApiUsersMe({
          body: {
            fullName: data.fullName,
            phone: data.phone || undefined,
          },
        }),
        {
          successMessage: 'Profile updated successfully',
          errorMessage: 'Failed to update profile',
        }
      );

      if (response && response.data && response.data.data) {
        const updatedUser = response.data.data as any;
        dispatch(restoreAuthState(updatedUser));
        setIsEditing(false);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <H2 className="text-slate-900 tracking-tight">
                Account Settings
              </H2>
              <P className="text-slate-500 mt-1">
                Manage your personal profile and preferences.
              </P>
            </div>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                className="shadow-sm bg-slate-900 hover:bg-slate-800 text-white transition-all"
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
            {isEditing && (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    reset();
                    setIsEditing(false);
                  }}
                  className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit(onSubmit)}
                  disabled={loading || !isDirty}
                  className={cn(
                    'min-w-[100px] transition-all',
                    'bg-blue-600 hover:bg-blue-700 text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  {loading ? (
                    'Saving...'
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8">
          {/* Left Column: Profile Card */}
          <div className="space-y-6">
            <Card className="border-none shadow-lg shadow-slate-200/50 bg-white overflow-hidden ring-1 ring-slate-200/60 rounded-2xl">
              {/* Cover Banner */}
              <div className="h-32 w-full relative overflow-hidden bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80"
                  alt="Profile Cover"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80" />

                <div className="absolute bottom-3 right-3 z-10">
                  <Badge className="bg-black/30 hover:bg-black/40 text-white border-white/20 border backdrop-blur-md shadow-sm">
                    {user.role.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <CardContent className="pt-0 relative px-6 pb-8">
                {/* Avatar */}
                <div className="-mt-12 mb-4 relative inline-block z-10">
                  <div className="h-24 w-24 rounded-2xl bg-white p-1 shadow-md ring-1 ring-slate-100 rotate-3 transition-transform hover:rotate-0 duration-300">
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80"
                      alt="Profile Avatar"
                      className="h-full w-full rounded-xl object-cover"
                    />
                  </div>
                  {/* Verification Badge */}
                  <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                    <CheckCircle2 className="h-5 w-5 text-blue-500 fill-blue-50" />
                  </div>
                </div>

                <div className="space-y-1">
                  <H3 className="text-xl font-bold text-slate-900 leading-tight">
                    {user.fullName}
                  </H3>
                  <Muted className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" />
                    {getRoleLabel(user.role)}
                  </Muted>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span
                      className={cn(!user.phone && 'text-slate-400 italic')}
                    >
                      {user.phone || 'No phone number added'}
                    </span>
                  </div>
                  {user.role === 'officer' && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>
                        {/* Optional: Add dept name if available */} Department
                        Assigned
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick stats or helpful info could go here */}
            <Card className="border-none shadow-md bg-white p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-900">
                    Secure Account
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Your data is encrypted and secure.
                    {user.role === 'citizen' &&
                      ' You can file reports anonymously.'}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Edit Form */}
          <div className="space-y-6">
            <Card className="border-none shadow-lg shadow-slate-200/50 bg-white ring-1 ring-slate-200/60 rounded-2xl">
              <CardHeader className="border-b border-slate-100 pb-6">
                <CardTitle className="text-lg">Personal Information</CardTitle>
                <CardDescription>
                  Update your personal details here. Some fields may be
                  read-only based on your account type.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-8 space-y-8">
                {/* Identity Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-emerald-600" />
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                      Identity
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">
                        Full Name
                      </label>
                      <Input
                        {...register('fullName')}
                        disabled={!isEditing}
                        className={cn(
                          'bg-slate-50 border-slate-200 border focus:bg-white transition-all',
                          !isEditing &&
                            'border-transparent bg-transparent pl-0 focus:ring-0 shadow-none font-medium text-lg px-0'
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">
                        Role
                      </label>
                      <Input
                        value={getRoleLabel(user.role)}
                        disabled
                        className="bg-slate-50 border-slate-200 border text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Contact Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                      Contact Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">
                        Email Address
                      </label>
                      <Input
                        value={user.email}
                        disabled
                        className="bg-slate-50 border-slate-200 border text-slate-500 cursor-not-allowed"
                      />
                      <p className="text-[11px] text-slate-400">
                        Email cannot be changed for security reasons.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">
                        Phone Number
                      </label>
                      <Input
                        {...register('phone')}
                        disabled={!isEditing}
                        placeholder={isEditing ? '+62...' : 'Not set'}
                        className={cn(
                          'bg-slate-50 border-slate-200 border focus:bg-white transition-all',
                          !isEditing &&
                            'border-transparent bg-transparent pl-0 focus:ring-0 shadow-none font-medium text-slate-900 px-0'
                        )}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
