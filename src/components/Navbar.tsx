import { User } from 'firebase/auth';
import { UserProfile } from '../types.ts';
import { signOut } from '../lib/firebase.ts';
import { Sparkles, LogOut, Coins, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  user: User | null;
  profile: UserProfile | null;
}

export default function Navbar({ user, profile }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-500" size={28} />
            <span className="text-2xl font-serif font-light tracking-tight">
              SkillLoop <span className="italic text-amber-600">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            {profile && (
              <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
                <Coins size={18} className="text-amber-600" />
                <span className="text-sm font-semibold text-amber-900">{profile.credits} Credits</span>
              </div>
            )}
            
            {user && (
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium">{user.displayName}</span>
                  <span className="text-xs text-stone-500">{user.email}</span>
                </div>
                {user.photoURL ? (
                  <img src={user.photoURL} alt="profile" className="w-9 h-9 rounded-full border border-stone-200" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-500">
                    <UserIcon size={20} />
                  </div>
                )}
                <button
                  onClick={() => signOut()}
                  className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                  title="Sign Out"
                >
                  <LogOut size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
