import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import * as z from 'zod';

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
import { loginThunk } from '../../store/authSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';

const formSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof formSchema>;

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, user, error } = useAppSelector(s => s.auth);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Redirect if user is already logged in or logs in successfully
  useEffect(() => {
    if (user) {
      if (user.role === 'citizen') {
        navigate('/citizen/reports');
      } else if (user.role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    }
  }, [user, navigate]);

  const onSubmit = async (values: FormValues) => {
    await dispatch(loginThunk(values));
    // Navigation is handled by the useEffect above monitoring 'user' state
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] p-4 sm:p-8">
      <div className="flex min-h-[600px] w-full max-w-[1232px] overflow-hidden rounded-[16px] bg-white shadow-xl flex-col lg:flex-row">
        {/* Left Side - Form */}
        <div className="relative flex w-full flex-col justify-center items-center p-6 sm:p-12 lg:w-[616px] lg:p-16">
          <div className="flex w-full max-w-[400px] flex-col justify-center gap-8">
            <div className="mb-2 text-center lg:text-left">
              <H3 className="mb-2 text-primary">Welcome Back</H3>
              <P className="text-muted-foreground">
                Please enter your details to sign in.
              </P>
            </div>

            <div className="flex flex-col gap-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="flex w-full flex-col gap-3"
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
                            className="text-primary"
                          >
                            Email
                          </Typography>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="mail@website.com"
                            className="h-[48px] rounded-lg border-slate-200 border bg-slate-50 focus-visible:ring-ring"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            className="text-primary"
                          >
                            Password
                          </Typography>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            className="h-[48px] rounded-lg border-slate-200 border bg-slate-50 focus-visible:ring-ring"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end">
                    <Link to="/forgot-password">
                      <Typography
                        level="sm"
                        className="text-primary hover:underline hover:text-primary/90"
                      >
                        Forgot Password?
                      </Typography>
                    </Link>
                  </div>

                  <div className="mt-2 flex flex-col gap-4">
                    <Button
                      type="submit"
                      disabled={loading}
                      variant="auth"
                      size="lg"
                    >
                      {loading ? 'Logging in...' : 'Log In'}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Typography level="base" className="text-muted-foreground">
                Don&apos;t have an account?
              </Typography>
              <Link to="/register">
                <Typography
                  level="base"
                  weight="medium"
                  className="text-primary hover:underline"
                >
                  Sign Up
                </Typography>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image Overlay */}
        <div className="relative hidden w-full flex-col items-center justify-center overflow-hidden bg-primary text-center lg:flex lg:w-[616px]">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?q=80&w=2000&auto=format"
              alt="City Skyline"
              className="h-full w-full object-cover opacity-60 mix-blend-overlay"
              style={{ objectPosition: 'center' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col gap-2 p-8 text-white max-w-sm">
            <H3 className="text-white text-center">Smart City • LAPOR-KU</H3>
            <P weight="medium" className="text-primary-foreground text-center">
              Access your personal account and start improving your city today.
            </P>
          </div>
        </div>
      </div>
    </div>
  );
};
