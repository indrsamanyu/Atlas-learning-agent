import React, { useState, useEffect } from 'react';
import { BookOpen, Code2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
// @ts-ignore
import { supabase } from '../../lib/supabase';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/app');
    }
  }, [user, navigate]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    let error;
    
    if (isSignUp) {
      if (!name.trim()) {
        alert('Please enter your name');
        return;
      }
      const res = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: name.trim()
          }
        }
      });
      error = res.error;
    } else {
      const res = await supabase.auth.signInWithPassword({ email, password });
      error = res.error;
    }

    if (error) {
      alert(error.message);
    } else if (isSignUp) {
      alert('Check your email for the confirmation link!');
    }
  };

  const handleGithubSignIn = async () => {
    await supabase.auth.signInWithOAuth({ 
      provider: 'github',
      options: {
        redirectTo: window.location.origin + '/app'
      }
    });
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-sm w-full">
        <div className="flex flex-col items-center mb-8">
          <BookOpen className="w-8 h-8 text-[#FAFAFA] mb-6" />
          <h1 className="text-[#FAFAFA] text-2xl font-semibold tracking-tight mb-2">
            {isSignUp ? 'Create an account' : 'Welcome to Atlas'}
          </h1>
          <p className="text-[#71717A] text-sm">
            {isSignUp ? 'Start organizing your learning today.' : 'Sign in to your learning workspace.'}
          </p>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4 mb-6">
          {isSignUp && (
            <div>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[12px] h-11 px-4 text-[#FAFAFA] text-sm w-full outline-none transition"
                required
              />
            </div>
          )}
          <div>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[12px] h-11 px-4 text-[#FAFAFA] text-sm w-full outline-none transition"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[12px] h-11 px-4 text-[#FAFAFA] text-sm w-full outline-none transition"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 bg-[#FAFAFA] text-black hover:bg-[#E4E4E7] rounded-[12px] text-sm font-medium transition"
          >
            {isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 border-t border-[#1C1C1F]"></div>
          <span className="text-[#52525B] text-xs uppercase tracking-wider">or</span>
          <div className="flex-1 border-t border-[#1C1C1F]"></div>
        </div>

        <button
          onClick={handleGithubSignIn}
          type="button"
          className="w-full h-11 bg-[#0A0A0A] border border-[#27272A] hover:bg-[#111111] text-[#FAFAFA] rounded-[12px] text-sm font-medium transition flex items-center justify-center gap-2 mb-8"
        >
          <Code2 className="w-4 h-4" />
          Continue with GitHub
        </button>

        <p className="text-center text-[#71717A] text-sm">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button 
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#A1A1AA] hover:text-[#FAFAFA] transition"
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}
