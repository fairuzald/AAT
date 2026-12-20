import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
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
import { registerThunk } from '../../store/authSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';

const formSchema = z
  .object({
    fullName: z.string().min(1, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof formSchema>;

export const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector(s => s.auth);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    const { confirmPassword, ...registerData } = values;
    const result = await dispatch(
      registerThunk({
        ...registerData,
        phone: registerData.phone || undefined,
      })
    );
    if (registerThunk.fulfilled.match(result)) {
      navigate('/login');
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] p-4 sm:p-8">
      <div className="flex min-h-[600px] w-full max-w-[1232px] overflow-hidden rounded-[16px] bg-white shadow-xl flex-col lg:flex-row">
        {/* Left Side - Form */}
        <div className="relative flex w-full flex-col justify-center items-center p-6 sm:p-12 lg:w-[616px] lg:p-16">
          <div className="flex w-full max-w-[400px] flex-col justify-center gap-6">
            <div className="mb-2 text-center lg:text-left">
              <H3 className="mb-2 text-primary">Create Account</H3>
              <P className="text-muted-foreground">
                Join your community and start reporting issues.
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
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            className="text-primary"
                          >
                            Full Name
                          </Typography>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your Name"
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
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            className="text-primary"
                          >
                            Phone (Optional)
                          </Typography>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="WhatsApp Number"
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
                            placeholder="At least 8 characters"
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
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Typography
                            level="sm"
                            weight="medium"
                            className="text-primary"
                          >
                            Confirm Password
                          </Typography>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Re-enter your password"
                            className="h-[48px] rounded-lg border-slate-200 border bg-slate-50 focus-visible:ring-ring"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="mt-2 flex flex-col gap-4">
                    <Button
                      type="submit"
                      disabled={loading}
                      variant="auth"
                      size="lg"
                    >
                      {loading ? 'Registering...' : 'Sign Up'}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Typography level="base" className="text-muted-foreground">
                Already have an account?
              </Typography>
              <Link to="/login">
                <Typography
                  level="base"
                  weight="medium"
                  className="text-primary hover:underline"
                >
                  Log In
                </Typography>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image Overlay */}
        <div className="relative hidden w-full flex-col items-center justify-center overflow-hidden bg-primary text-center lg:flex lg:w-[616px]">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format"
              alt="Community"
              className="h-full w-full object-cover opacity-60 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col gap-2 p-8 text-white max-w-sm">
            <H3 className="text-white text-center">Join the Movement</H3>
            <P weight="medium" className="text-primary-foreground text-center">
              Be the change in your neighborhood. Report, track, and resolve
              issues together.
            </P>
          </div>
        </div>
      </div>
    </div>
  );
};
