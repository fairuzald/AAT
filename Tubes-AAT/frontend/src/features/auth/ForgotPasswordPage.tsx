import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, KeyRound } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import * as z from 'zod';

import { postApiAuthForgotPassword } from '../../../sdk/auth/sdk.gen';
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

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  // Removed redirect logic as per previous fix

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(data: ForgotPasswordFormValues) {
    await safeApiCall(
      postApiAuthForgotPassword({
        body: { email: data.email },
      }),
      {
        successMessage:
          'Reset link sent! If an account exists, check your inbox.',
        errorMessage: 'Failed to send reset link. Please try again.',
        onSuccess: () => {
          form.reset();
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
            <KeyRound className="w-8 h-8 text-primary" />
          </div>

          <div className="text-center flex flex-col gap-3">
            <H3 className="text-center text-primary font-bold text-2xl tracking-tight">
              Trouble Logging In?
            </H3>
            <P className="max-w-[360px] text-center text-muted-foreground leading-relaxed">
              Enter your email address and we&apos;ll send you a secure link to
              get back into your account.
            </P>
          </div>
        </div>

        {/* Form Section */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-6 w-full"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography
                      level="sm"
                      weight="medium"
                      className="text-primary ml-1"
                    >
                      Email Address
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      className="h-[52px] rounded-xl border-slate-200 bg-slate-50 focus-visible:ring-primary/20 transition-all font-medium text-slate-700"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="ml-1" />
                </FormItem>
              )}
            />

            <div className="flex flex-col gap-4 mt-2 items-center">
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="auth"
                className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
              >
                {isSubmitting ? 'Sending Link...' : 'Send Recovery Link'}
              </Button>

              <Link
                to="/login"
                className="group flex items-center gap-2 text-slate-500 hover:text-primary transition-colors py-2"
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                <Typography
                  level="sm"
                  weight="medium"
                  className="group-hover:text-primary transition-colors"
                >
                  Return to Login
                </Typography>
              </Link>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};
