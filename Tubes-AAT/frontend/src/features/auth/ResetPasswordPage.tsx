import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, ShieldCheck } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as z from 'zod';

import { postApiAuthResetPassword } from '../../../sdk/auth/sdk.gen';
import { Button } from '../../components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../components/ui/form';
import { Input } from '../../components/ui/input';
import { H3, P, Typography } from '../../components/ui/typography/index';
import { safeApiCall } from '../../lib/api';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(data: ResetPasswordFormValues) {
    if (!token) {
      form.setError('root', { message: 'Invalid or missing reset token.' });
      return;
    }

    await safeApiCall(
      postApiAuthResetPassword({
        body: { token, newPassword: data.password },
      }),
      {
        successMessage: 'Password reset successful!',
        errorMessage: 'Failed to reset password. The link may be expired.',
        onSuccess: () => {
          setTimeout(() => {
            navigate('/login');
          }, 1500);
        },
      }
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] p-4 font-sans">
      <div className="flex w-full max-w-[480px] flex-col items-center gap-8 rounded-[24px] bg-white p-8 shadow-2xl md:p-12 transition-all hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
        {/* Header Section */}
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-2 animate-in fade-in zoom-in duration-500">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>

          <div className="text-center flex flex-col gap-3">
            <H3 className="text-center text-primary font-bold text-2xl tracking-tight">
              Set New Password
            </H3>
            <P className="max-w-[360px] text-center text-muted-foreground leading-relaxed">
              Your new password must be different from previously used
              passwords.
            </P>
          </div>
        </div>

        {/* Form Section */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-5 w-full"
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography
                      level="sm"
                      weight="medium"
                      className="text-primary ml-1"
                    >
                      New Password
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                      <Input
                        type="password"
                        placeholder="Min. 8 characters"
                        className="h-[52px] pl-11 rounded-xl border-slate-200 bg-slate-50 focus-visible:ring-primary/20 transition-all font-medium text-slate-700"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="ml-1" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography
                      level="sm"
                      weight="medium"
                      className="text-primary ml-1"
                    >
                      Confirm Password
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                      <Input
                        type="password"
                        placeholder="Re-enter password"
                        className="h-[52px] pl-11 rounded-xl border-slate-200 bg-slate-50 focus-visible:ring-primary/20 transition-all font-medium text-slate-700"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="ml-1" />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center font-medium animate-in fade-in slide-in-from-top-2">
                {form.formState.errors.root.message}
              </div>
            )}

            <div className="flex flex-col gap-4 mt-4 items-center">
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="auth"
                className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
              >
                {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};
