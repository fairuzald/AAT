import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import type { Department } from '../../../../sdk/department/types.gen';
import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../../components/ui/form';
import { Input } from '../../../components/ui/input';
import { Switch } from '../../../components/ui/switch';
import { Textarea } from '../../../components/ui/textarea';
import { Typography } from '../../../components/ui/typography';

const departmentFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  description: z.string().optional(),
  code: z.string().min(1, 'Code is required').max(50, 'Code is too long'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

type DepartmentFormValues = z.infer<typeof departmentFormSchema>;

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department?: Department | null;
  onSubmit: (data: DepartmentFormValues) => Promise<void>;
  loading: boolean;
}

export const DepartmentFormDialog: React.FC<DepartmentFormDialogProps> = ({
  open,
  onOpenChange,
  department,
  onSubmit,
  loading,
}) => {
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: '',
      description: '',
      code: '',
      email: '',
      phone: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (department) {
      form.reset({
        name: department.name,
        description: department.description || '',
        code: department.code,
        email: department.email || '',
        phone: department.phone || '',
        isActive: department.isActive,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        code: '',
        email: '',
        phone: '',
        isActive: true,
      });
    }
  }, [department, form]);

  const handleSubmit = async (data: DepartmentFormValues) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            <Typography level="lg" weight="semibold">
              {department ? 'Edit Department' : 'Create New Department'}
            </Typography>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium">
                      Department Name
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Public Works"
                      className="h-11 rounded-lg bg-slate-50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium">
                      Department Code
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., DEPT001"
                      className="h-11 rounded-lg bg-slate-50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Typography level="sm" weight="medium">
                      Description
                    </Typography>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief description of the department's responsibilities..."
                      className="min-h-[80px] rounded-lg bg-slate-50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Typography level="sm" weight="medium">
                        Email (Optional)
                      </Typography>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="dept@example.com"
                        className="h-11 rounded-lg bg-slate-50"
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
                      <Typography level="sm" weight="medium">
                        Phone (Optional)
                      </Typography>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="+6281234567890"
                        className="h-11 rounded-lg bg-slate-50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-dashed p-4">
                  <div className="space-y-0.5">
                    <Typography level="sm" weight="medium">
                      Active Status
                    </Typography>
                    <Typography level="xs" className="text-muted-foreground">
                      Inactive departments will not receive new reports.
                    </Typography>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? 'Saving...'
                  : department
                  ? 'Update Department'
                  : 'Create Department'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
