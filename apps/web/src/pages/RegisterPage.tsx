import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { useAuth } from '../auth/AuthContext';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';

// Mirrors the API's RegisterDto, so most mistakes are caught before a request.
const schema = z.object({
  displayName: z.string().trim().min(1, 'Enter your name').max(80, 'At most 80 characters'),
  email: z.string().trim().pipe(z.email('Enter a valid email')),
  password: z.string().min(8, 'At least 8 characters').max(72, 'At most 72 characters'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: createAccount } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createAccount(values);
    } catch (error) {
      setError('root', { message: (error as Error).message });
    }
  });

  return (
    <AuthLayout title="Create an account">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <TextField
          label="Name"
          autoComplete="name"
          error={errors.displayName?.message}
          {...register('displayName')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        {errors.root && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign up
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-accent underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
