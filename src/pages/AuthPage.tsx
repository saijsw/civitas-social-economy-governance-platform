import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import type { AuthResponse } from '@shared/types';
import { ChevronLeft, Sparkles } from 'lucide-react';
const authSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type AuthForm = z.infer<typeof authSchema>;
export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const mode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    }
  });
  const onSubmit = async (data: AuthForm) => {
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const response = await api<AuthResponse>(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      localStorage.setItem('civitas_auth', JSON.stringify(response));
      toast.success(mode === 'register' ? 'Account created!' : 'Welcome back!');
      navigate('/app');
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Branding Side (Desktop) */}
      <div className="hidden md:flex flex-1 bg-primary items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
        <div className="relative z-10 text-primary-foreground max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 mb-12 opacity-80 hover:opacity-100 transition-opacity">
            <ChevronLeft className="w-5 h-5" /> Back to home
          </Link>
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-8">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-display font-bold mb-6 leading-tight">
            Claim your digital <br /> citizenship.
          </h2>
          <p className="text-lg opacity-80 leading-relaxed">
            Join a network where your voice carries weight and your contributions build lasting reputation.
          </p>
        </div>
      </div>
      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <Card className="w-full max-w-md border-none shadow-none md:shadow-soft md:border">
          <CardHeader className="space-y-1 text-center md:text-left">
            <CardTitle className="text-2xl font-bold">
              {mode === 'register' ? 'Create an account' : 'Welcome back'}
            </CardTitle>
            <CardDescription>
              {mode === 'register' 
                ? 'Enter your details below to get started' 
                : 'Login to your account to continue'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="John Doe" {...register('name')} />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="name@example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {mode === 'login' && (
                    <a href="#" className="text-xs text-primary hover:underline">Forgot password?</a>
                  )}
                </div>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? 'Processing...' : (mode === 'register' ? 'Sign Up' : 'Sign In')}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">
                {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}
              </span>{' '}
              <button 
                onClick={() => navigate(`/auth?mode=${mode === 'register' ? 'login' : 'register'}`)}
                className="text-primary font-medium hover:underline"
              >
                {mode === 'register' ? 'Log in' : 'Create one'}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}