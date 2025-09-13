
import React, { useState } from 'react';
import { X, Mail, Lock, AlertCircle, Eye, EyeOff, Info } from 'lucide-react';
import { auth, isConfigured } from '../services/firebase';
// FIX: Update Firebase imports to use v8 compatibility API and fix "no exported member" errors.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GoogleIcon: React.FC = () => (
    <svg className="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
        <path fill="#FF3D00" d="M6.306 14.691c-1.222 3.83-1.936 7.894-1.936 12.182C4.37 31.07 5.084 35.134 6.306 38.964l-5.657 5.657C.22 39.886 0 34.922 0 30s.22-9.886.649-14.691l5.657 5.657z" />
        <path fill="#4CAF50" d="M24 48c5.166 0 9.86-1.977 13.409-5.192l-5.657-5.657c-1.746 1.356-3.897 2.182-6.252 2.182c-5.221 0-9.651-3.344-11.303-7.818l-5.657 5.657C10.511 41.522 16.793 48 24 48z" />
        <path fill="#1976D2" d="M43.611 20.083L43.59 20L42 20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l5.657 5.657c3.341-3.102 5.584-7.842 5.584-13.231c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
);


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    if (!isOpen) return null;

    if (!isConfigured) {
        return (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-amber)] w-full max-w-sm relative text-white animate-slide-up-fade flex flex-col items-center text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Info size={48} className="text-[var(--accent-amber)] mb-4" />
              <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-title)' }}>Firebase Not Configured</h2>
              <p className="text-gray-300 mb-6">
                Authentication is currently disabled. Please see the developer console for instructions on how to set up Firebase for this application.
              </p>
              <button
                onClick={onClose}
                className="w-full py-3 bg-[var(--bg-steel-gray)] text-white font-bold rounded-lg hover:bg-gray-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        );
    }


    const handleGoogleSignIn = async () => {
        if (!auth) return;
        setIsLoading(true);
        setError(null);
        // FIX: Instantiate provider using v8 compat syntax.
        const provider = new firebase.auth.GoogleAuthProvider();
        try {
            if (auth.currentUser) {
                // FIX: Use v8 compat syntax for linking accounts.
                await auth.currentUser.linkWithPopup(provider);
                onClose();
            }
        } catch (err: any) {
            console.error(err);
            // FIX: Use string literal for error code comparison.
            if (err.code === 'auth/credential-already-in-use') {
                setError("This Google account is already linked to another user. Please sign in with that account.");
            } else {
                setError("Failed to link with Google. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!auth || !auth.currentUser) {
            setError("Authentication not initialized. Please refresh.");
            setIsLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                // This correctly "upgrades" the anonymous user to a permanent one
                // by linking the new email/password credential.
                // FIX: Use v8 compat syntax for creating a credential.
                const credential = firebase.auth.EmailAuthProvider.credential(email, password);
                // FIX: Use v8 compat syntax for linking credentials.
                await auth.currentUser.linkWithCredential(credential);
            } else {
                // For sign-in, we sign the user in. The onAuthStateChanged listener
                // in App.tsx is already set up to migrate the anonymous user's data
                // to the newly signed-in permanent account.
                // FIX: Use v8 compat syntax for signing in.
                await auth.signInWithEmailAndPassword(email, password);
            }
            onClose();
        } catch (err: any) {
            console.error(err);
            // FIX: Handle authentication errors with string literals instead of AuthErrorCodes enum.
            switch (err.code) {
                case 'auth/email-already-in-use':
                case 'auth/credential-already-in-use':
                    setError("An account with this email already exists. Please sign in.");
                    break;
                case 'auth/invalid-credential':
                    setError("Invalid credentials. Please check email/password or sign up.");
                    break;
                case 'auth/weak-password':
                    setError("Password must be at least 6 characters long.");
                    break;
                default:
                    setError("An error occurred. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--bg-deep-forest)] rounded-2xl p-6 border-2 border-[var(--accent-teal)] w-full max-w-sm relative text-white animate-slide-up-fade flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>{isSignUp ? 'Create Account' : 'Sign In'}</h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                aria-label="Close"
            >
                <X size={24} />
            </button>
        </header>

        <main className="overflow-y-auto flex-grow pr-2 -mr-2">
            <p className="text-center text-gray-300 mb-6">Sign up to save your progress and compete on leaderboards!</p>

            <button onClick={handleGoogleSignIn} disabled={isLoading} className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 font-bold py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50">
                <GoogleIcon />
                Sign in with Google
            </button>

            <div className="my-6 flex items-center gap-4">
                <hr className="flex-grow border-[var(--bg-steel-gray)]" />
                <span className="text-gray-400 font-semibold">OR</span>
                <hr className="flex-grow border-[var(--bg-steel-gray)]" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
                 <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                          type="email"
                          id="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                        />
                    </div>
                </div>
                 <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2.5 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                {error && (
                    <p className="text-red-400 text-sm flex items-center gap-2"><AlertCircle size={16}/> {error}</p>
                )}

                <button type="submit" disabled={isLoading} className="w-full py-3 bg-[var(--accent-amber)] text-black font-bold rounded-lg hover:bg-amber-500 transition-colors disabled:opacity-50">
                    {isLoading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
                </button>
            </form>
            
            <p className="text-center text-sm text-gray-400 mt-6">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                <button onClick={() => { setIsSignUp(!isSignUp); setError(null); }} className="font-semibold text-[var(--accent-teal)] hover:underline ml-1">
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
            </p>
        </main>
      </div>
    </div>
  );
};

export default AuthModal;
