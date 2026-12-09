import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarCheck2, KeyRound, Mail, MessagesSquare, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { TextField } from '../../components/FormField';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { ApiError, errorMessage } from '../../services/api';

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Enter your password').max(128),
});
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/app';
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  if (status === 'authenticated') return <Navigate to={from} replace />;

  const onSubmit = async (values: FormValues) => {
    setFormError(null);
    try {
      await login(values.email, values.password);
      navigate(from.startsWith('/app') ? from : '/app', { replace: true });
    } catch (err) {
      setFormError(err instanceof ApiError && err.code === 'RATE_LIMITED' ? 'Too many attempts. Please wait a few minutes.' : errorMessage(err));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative isolate hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-forest-soft via-forest-deep to-midnight p-12 text-white lg:flex">
        <div className="orb -top-24 -right-24 -z-10 size-96 bg-gold/25 animate-float-slow" aria-hidden />
        <div className="orb -bottom-32 -left-16 -z-10 size-80 bg-forest-soft/70" aria-hidden />
        <div className="grain absolute inset-0 -z-10 opacity-60" aria-hidden />
        <p className="eyebrow-gold relative text-champagne">BookMyStay Suite</p>

        {/* Decorative layered glass panes: the three modules, floating in depth. */}
        <div className="pointer-events-none relative mx-auto h-56 w-full max-w-md" style={{ perspective: '1200px' }} aria-hidden>
          <div className="absolute inset-0" style={{ transform: 'rotateX(14deg) rotateY(-18deg)', transformStyle: 'preserve-3d' }}>
            {[
              { icon: CalendarCheck2, label: 'Direct bookings', cls: 'top-0 left-0', z: 0, delay: '0s' },
              { icon: MessagesSquare, label: 'AI receptionist', cls: 'top-16 left-24', z: 40, delay: '-2s' },
              { icon: Users, label: 'Guest CRM', cls: 'top-32 left-48', z: 80, delay: '-4s' },
            ].map(({ icon: Icon, label, cls, z, delay }) => (
              <div key={label} className={`absolute ${cls}`} style={{ transform: `translateZ(${z}px)` }}>
                <div className="glass-dark flex w-52 items-center gap-3 rounded-2xl p-4 animate-float" style={{ animationDelay: delay }}>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-champagne to-gold text-forest-deep">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-label-md text-white">{label}</span>
                    <span className="h-1.5 w-20 rounded-full bg-white/20" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <h1 className="text-display-lg text-white">
            Run your property <span className="text-gradient-gold italic">from your phone.</span>
          </h1>
          <p className="mt-4 max-w-md text-body-lg text-forest-100">
            Direct bookings, an AI receptionist that knows when to call you, and a guest register that survives staff turnover.
          </p>
        </div>
        <ul className="relative flex flex-col gap-2 text-body-sm text-forest-100">
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-gold" aria-hidden /> Sessions are encrypted and expire automatically
          </li>
        </ul>
      </section>

      <section className="relative flex items-center justify-center overflow-hidden px-4 py-10">
        <div className="orb top-10 right-0 -z-10 size-80 bg-champagne/40" aria-hidden />
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <Logo to="/" />
          </div>
          <div className="card-elevated bg-white/85 p-6 backdrop-blur-xl sm:p-10">
            <h2 className="text-headline-md">Staff sign in</h2>
            <p className="mt-1 text-body-md text-slate">Owners, managers and front-desk team.</p>

            <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              {formError && (
                <div role="alert" className="rounded-lg border border-danger/30 bg-danger-50 px-4 py-3 text-body-sm text-danger">
                  {formError}
                </div>
              )}
              <TextField
                label="Email"
                type="email"
                autoComplete="username"
                inputMode="email"
                leading={<Mail className="size-4" />}
                error={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                leading={<KeyRound className="size-4" />}
                error={errors.password?.message}
                {...register('password')}
              />
              <Button type="submit" size="lg" fullWidth loading={isSubmitting} className="mt-2">
                Sign in
              </Button>
            </form>
          </div>
          <p className="mt-6 text-center text-body-sm text-slate">Can’t sign in? Contact your property owner.</p>
        </div>
      </section>
    </div>
  );
}
