import { useState, useEffect } from 'react';
import { auth, signIn, db } from './lib/firebase.ts';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile, SkillLevel } from './types.ts';
import Dashboard from './components/Dashboard.tsx';
import Navbar from './components/Navbar.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Sparkles } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch or create profile
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          setProfile(userSnap.data() as UserProfile);
        } else {
          // Create new profile
          const newProfile: UserProfile = {
            id: user.uid,
            name: user.displayName || 'New Learner',
            email: user.email || '',
            bio: '',
            teachSkills: [],
            learnSkills: [],
            credits: 2,
            createdAt: new Date().toISOString(),
          };
          await setDoc(userRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center font-sans">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="text-olive-600"
        >
          <Sparkles size={48} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1a1a1a] font-sans selection:bg-amber-200">
      <Navbar user={user} profile={profile} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="mb-8 relative">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="bg-white p-6 rounded-full shadow-xl"
                >
                  <Sparkles size={64} className="text-amber-500" />
                </motion.div>
              </div>
              <h1 className="text-5xl font-serif font-light mb-4 tracking-tight">
                SkillLoop <span className="italic text-amber-600">AI</span>
              </h1>
              <p className="text-xl text-stone-600 max-w-lg mb-10 leading-relaxed">
                Connect with global mentors, teach what you love, and learn what you need. 
                Powered by intelligence, fueled by community.
              </p>
              <button
                onClick={signIn}
                className="flex items-center gap-3 bg-[#1a1a1a] text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-stone-800 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                <LogIn size={20} />
                Sign in with Google
              </button>
              <p className="mt-6 text-sm text-stone-500">
                Start with 2 free credits to jumpstart your journey.
              </p>
            </motion.div>
          ) : (
            profile && <Dashboard profile={profile} refreshProfile={() => {
              // Trigger profile refresh logic if needed
              const userRef = doc(db, 'users', user.uid);
              getDoc(userRef).then(snap => snap.exists() && setProfile(snap.data() as UserProfile));
            }} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
