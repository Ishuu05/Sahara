import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { HeartHandshake, User, Mail, Phone, Lock, Loader2, MapPin, Building } from 'lucide-react';
import { cn } from '../../lib/utils';
import { INDIAN_STATES, ROLE_INVITE_CODE } from '../../constants/constants';

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    state: '',
    district: '',
    role: 'civilian' as 'civilian' | 'government',
    inviteCode: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.role === 'government' && formData.inviteCode !== ROLE_INVITE_CODE) {
      setError('Invalid official access code.');
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        state: formData.state,
        district: formData.district,
        role: formData.role,
        createdAt: new Date().toISOString(),
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col items-center px-6 pt-12 pb-8 overflow-y-auto">
      <div className="flex flex-col items-center mb-8">
        <div className="bg-primary p-2 rounded-xl mb-3 text-white">
          <HeartHandshake size={32} />
        </div>
        <h1 className="text-2xl font-bold text-primary">Join Sahara</h1>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl p-6 mb-10 card-shadow">
        <div className="flex bg-slate-100 p-1.5 rounded-xl mb-8">
          <button
            type="button"
            className={cn(
              "flex-1 h-10 rounded-lg font-semibold transition-all",
              formData.role === 'civilian' ? "bg-white text-primary shadow-sm" : "text-textSecondary"
            )}
            onClick={() => setFormData({ ...formData, role: 'civilian' })}
          >
            Civilian
          </button>
          <button
            type="button"
            className={cn(
              "flex-1 h-10 rounded-lg font-semibold transition-all",
              formData.role === 'government' ? "bg-white text-primary shadow-sm" : "text-textSecondary"
            )}
            onClick={() => setFormData({ ...formData, role: 'government' })}
          >
            Official
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                <input
                  type="text" required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                <input
                  type="email" required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                  <input
                    type="tel" required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                  <input
                    type="password" required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">State</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                  <select
                    required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary appearance-none bg-white"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">District</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                  <input
                    type="text" required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                    placeholder="Enter district"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {formData.role === 'government' && (
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1 ml-1">Official Access Code</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={17} />
                  <input
                    type="text" required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-divider outline-none focus:border-primary"
                    placeholder="Enter access code"
                    value={formData.inviteCode}
                    onChange={(e) => setFormData({ ...formData, inviteCode: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>

          {error && <p className="text-critical text-sm mt-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "w-full h-14 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-6",
              loading && "opacity-70 cursor-not-allowed"
            )}
          >
            {loading ? <Loader2 className="animate-spin" /> : "Complete Registration"}
          </button>
        </form>

        <p className="mt-8 text-center text-textSecondary">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
