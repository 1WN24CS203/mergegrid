'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';
import { Github } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

function getSafeRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return '/dashboard';
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    return rawRedirect;
  }
  return '/dashboard';
}

function SearchParamsSync({
  onRedirectChange,
  onErrorParam,
}: {
  onRedirectChange: (redirect: string) => void;
  onErrorParam: (errMsg: string) => void;
}) {
  const searchParams = useSearchParams();
  React.useEffect(() => {
    onRedirectChange(getSafeRedirect(searchParams.get('redirect')));
    const errorParam = searchParams.get('error');
    if (errorParam) {
      onErrorParam(
        errorParam === 'auth_failed'
          ? 'GitHub authentication was canceled or not completed.'
          : decodeURIComponent(errorParam)
      );
    }
  }, [searchParams, onRedirectChange, onErrorParam]);
  return null;
}

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [redirectTo, setRedirectTo] = useState('/dashboard');
  const { toast } = useToast();

  const handleErrorParam = React.useCallback(
    (msg: string) => {
      toast({ type: 'error', title: 'Authentication notice', message: msg });
    },
    [toast]
  );

  React.useEffect(() => {
    try {
      const rememberedEmail = localStorage.getItem('mergegrid_remembered_email');
      if (rememberedEmail) setEmail(rememberedEmail);
      const pref = localStorage.getItem('mergegrid_remember_me');
      if (pref === '0') setRememberMe(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleDemoLogin = () => {
    document.cookie = 'mergegrid_demo_session=developer; path=/; max-age=31536000; SameSite=Lax';
    let hasSavedDemoProfile = false;
    try {
      const raw = localStorage.getItem('mergegrid_user_profile');
      const parsed = raw ? JSON.parse(raw) : null;
      hasSavedDemoProfile = Boolean(parsed?.username && parsed?.college && parsed.college !== 'Engineering Guild');
    } catch {
      // Ignore
    }

    if (!hasSavedDemoProfile) {
      document.cookie = 'mergegrid_demo_onboarded=; path=/; max-age=0';
      toast({ type: 'info', title: 'Initial Setup Required', message: 'Set your demo username and college to continue.' });
      window.location.assign(`/onboarding?redirect=${encodeURIComponent(redirectTo)}`);
      return;
    }

    document.cookie = 'mergegrid_demo_onboarded=1; path=/; max-age=31536000; SameSite=Lax';
    toast({ type: 'success', title: 'Welcome to MergeGrid!', message: 'Signed in as Developer.' });
    // Full navigation guarantees middleware + server layout see the fresh cookie on the 1st try
    window.location.assign(redirectTo);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast({ type: 'error', title: 'Please fill in all fields' });
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const authPromise = supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out. Please check your connection and try again.')), 12000)
      );

      const { data, error } = await Promise.race([authPromise, timeoutPromise]);

      if (error) {
        toast({
          type: 'error',
          title: 'Sign-in failed',
          message: error.message || 'Check your email and password or use Instant Demo mode above.',
        });
        setLoading(false);
        return;
      }

      if (data?.session) {
        const loggedUser = data.session.user;

        // Block signing in to an account that was marked deleted
        if (loggedUser?.user_metadata?.account_deleted === true) {
          await supabase.auth.signOut({ scope: 'global' });
          toast({
            type: 'error',
            title: 'Account Deleted',
            message: 'This account was permanently deleted. Please create a new account on Sign Up.',
          });
          setLoading(false);
          return;
        }

        if (loggedUser?.user_metadata?.onboarded !== true) {
          document.cookie = 'mergegrid_onboarded_uid=; path=/; max-age=0';
          toast({ type: 'info', title: 'Complete Setup', message: 'Please finish setting up your username and college.' });
          window.location.assign(`/onboarding?redirect=${encodeURIComponent(redirectTo)}`);
          return;
        }

        try {
          if (rememberMe) {
            localStorage.setItem('mergegrid_remembered_email', cleanEmail);
            localStorage.setItem('mergegrid_remember_me', '1');
          } else {
            localStorage.removeItem('mergegrid_remembered_email');
            localStorage.setItem('mergegrid_remember_me', '0');
          }
        } catch {
          // Ignore storage errors
        }

        document.cookie = `mergegrid_onboarded_uid=${loggedUser.id}; path=/; max-age=31536000; SameSite=Lax`;
        toast({ type: 'success', title: 'Welcome back!' });
        // Bypass stale Next.js router cache redirects so login always lands on 1st attempt
        window.location.assign(redirectTo);
        return;
      }

      toast({
        type: 'error',
        title: 'Session not established',
        message: 'Please verify your email or try signing in again.',
      });
      setLoading(false);
    } catch (err: unknown) {
      toast({
        type: 'error',
        title: 'Unable to sign in',
        message:
          (err instanceof Error ? err.message : null) ||
          'Connection issue. You can also try Instant Demo mode above.',
      });
      setLoading(false);
    }
  };

  const handleSupabaseGitHubOAuth = async () => {
    if (oauthLoading) return;
    setOauthLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (error) {
        const msg =
          error.message.toLowerCase().includes('not enabled') ||
          error.message.toLowerCase().includes('unsupported')
            ? 'GitHub provider is disabled in your Supabase dashboard. Enable it under Authentication > Providers > GitHub, or use Instant Demo Sign-in.'
            : error.message;
        toast({ type: 'error', title: 'GitHub login notice', message: msg });
        setOauthLoading(false);
      } else if (data?.url) {
        window.location.href = data.url;
      } else {
        setOauthLoading(false);
      }
    } catch {
      toast({
        type: 'error',
        title: 'GitHub OAuth notice',
        message: 'Could not connect to GitHub OAuth. Check Supabase credentials or use Instant Demo Sign-in.',
      });
      setOauthLoading(false);
    }
  };

  return (
    <div>
      <Suspense fallback={null}>
        <SearchParamsSync
          onRedirectChange={setRedirectTo}
          onErrorParam={handleErrorParam}
        />
      </Suspense>
      {/* Mobile logo */}
      <div className="flex justify-center lg:hidden mb-8">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="MergeGrid" className="w-8 h-8 object-contain" />
          <span className="text-xl font-bold text-neutral-900">
            Merge<span className="text-brand-600">Grid</span>
          </span>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">
          Welcome back
        </h2>
        <p className="text-sm text-neutral-500 mt-1.5">
          Sign in to your MergeGrid developer workspace
        </p>
      </div>

      {/* Demo Sign In Accent Box */}
      <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-brand-50 to-emerald-50 border border-brand-200/80 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-600 text-white rounded-lg shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                Explore in 1-Click
              </p>
              <p className="text-xs text-neutral-500">
                No credentials needed to preview full app
              </p>
            </div>
          </div>
          <Button
            size="sm"
            type="button"
            onClick={handleDemoLogin}
            className="bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm"
          >
            Enter Demo <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* GitHub OAuth Button */}
      <Button
        type="button"
        variant="outline"
        size="lg"
        loading={oauthLoading}
        className="w-full mb-6 border-neutral-300 hover:bg-neutral-50 flex items-center justify-center gap-2"
        onClick={handleSupabaseGitHubOAuth}
      >
        <Github className="w-4 h-4" /> Continue with GitHub
      </Button>

      {/* Divider */}
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-neutral-50 px-3 text-xs text-neutral-400 uppercase tracking-wider">
            or continue with email
          </span>
        </div>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={<Mail className="w-4 h-4" />}
          autoComplete="email"
          required
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-[34px] text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-xs text-neutral-600">Remember me (keep signed in)</span>
          </label>
          <Link
            href="/forgot-password"
            className="text-xs text-brand-600 hover:text-brand-700 transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>

      <p className="text-center text-sm text-neutral-500 mt-6">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="text-brand-600 hover:text-brand-700 font-semibold transition-colors"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return <LoginForm />;
}
