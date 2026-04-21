import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { HeartHandshake, Mail, Lock, Loader2, Globe } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password login is not enabled in Firebase. Please use Google Sign-In or check console settings.');
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError('Google Sign-In failed. ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col items-center px-6 pt-12 pb-8">
      <div className="flex flex-col items-center mb-10">
        <div className="bg-primary p-3 rounded-2xl mb-4 text-white">
          <HeartHandshake size={48} />
        </div>
        <h1 className="text-3xl font-bold text-primary">Sahara</h1>
        <p className="text-textSecondary opacity-75">सहारा</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl p-6 card-shadow">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          Sign In
        </h2>

        <div className="space-y-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-12 border border-divider rounded-xl flex items-center justify-center gap-3 font-semibold hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            Sign in with Google
          </button>

          <div className="flex items-center gap-3 my-2">
            <div className="h-px bg-divider flex-1" />
            <span className="text-[10px] font-bold text-textSecondary uppercase tracking-widest">OR</span>
            <div className="h-px bg-divider flex-1" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-textSecondary mb-1.5 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={18} />
                <input
                  type="email"
                  required
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-divider focus:border-primary outline-none transition-all"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-textSecondary mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={18} />
                <input
                  type="password"
                  required
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-divider focus:border-primary outline-none transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-critical text-sm mt-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "w-full h-14 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]",
                loading && "opacity-70 cursor-not-allowed"
              )}
            >
              {loading ? <Loader2 className="animate-spin" /> : "Login with Email"}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center space-y-4">
          <p className="text-textSecondary">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Sign Up
            </Link>
          </p>
          <button 
            type="button" 
            className="text-primary text-sm font-medium hover:underline"
            onClick={() => {/* Implement forgot password if needed */}}
          >
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
}
