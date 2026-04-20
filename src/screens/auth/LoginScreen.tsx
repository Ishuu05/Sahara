import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { HeartHandshake, Mail, Lock, Loader2 } from 'lucide-react';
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
      setError('Invalid email or password. Please try again.');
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
            {loading ? <Loader2 className="animate-spin" /> : "Login"}
          </button>
        </form>

        <div className="mt-8 text-center space-y-2">
          <p className="text-textSecondary">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Register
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
