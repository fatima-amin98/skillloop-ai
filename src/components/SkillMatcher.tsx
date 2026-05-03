import { useState } from 'react';
import { UserProfile, Match, SKILL_LEVEL_COSTS } from '../types.ts';
import { db } from '../lib/firebase.ts';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { Search, Sparkles, Send, User as UserIcon, Loader2, CheckCircle, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SkillMatcherProps {
  profile: UserProfile;
  refreshProfile: () => void;
}

export default function SkillMatcher({ profile, refreshProfile }: SkillMatcherProps) {
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);
  const [requestedId, setRequestedId] = useState<string | null>(null);

  const findMatches = async () => {
    if (profile.learnSkills.length === 0) return;
    setLoading(true);
    
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('id', '!=', profile.id));
      const querySnapshot = await getDocs(q);
      
      const otherUsers = querySnapshot.docs.map(doc => doc.data() as UserProfile);
      
      const foundMatches: Match[] = [];

      otherUsers.forEach(user => {
        user.teachSkills.forEach(teachSkill => {
          const matchingLearnSkill = profile.learnSkills.find(learnSkill => 
            teachSkill.name.toLowerCase().includes(learnSkill.name.toLowerCase()) ||
            learnSkill.name.toLowerCase().includes(teachSkill.name.toLowerCase())
          );

          if (matchingLearnSkill) {
            foundMatches.push({
              userId: user.id,
              name: user.name,
              skill: teachSkill.name,
              level: teachSkill.level,
              credits: SKILL_LEVEL_COSTS[teachSkill.level],
              explanation: `Teaching focus on ${teachSkill.name} at ${teachSkill.level} level. Perfect for your learning goals!`,
              matchScore: teachSkill.isVerified ? 95 : 80
            });
          }
        });
      });

      // Sort by verification and score, take top 5
      setMatches(foundMatches.sort((a, b) => b.matchScore - a.matchScore).slice(0, 5));
    } catch (error) {
      console.error("Error finding matches:", error);
    } finally {
      setLoading(false);
    }
  };

  const requestSession = async (match: Match) => {
    if (profile.credits < match.credits) {
      alert(`You need at least ${match.credits} credits to request this session.`);
      return;
    }

    try {
      setRequestedId(match.userId);
      await addDoc(collection(db, 'sessions'), {
        learnerId: profile.id,
        teacherId: match.userId,
        skill: match.skill,
        level: match.level,
        credits: match.credits,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      // Credits are deducted once teacher accepts/completes or at completion
      setTimeout(() => setRequestedId(null), 2000);
    } catch (error) {
      console.error("Error requesting session:", error);
      setRequestedId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-stone-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-serif mb-1">Smart Matches</h2>
            <p className="text-stone-500 text-sm">Keyword analysis of your goals vs community skills</p>
          </div>
          <button
            onClick={findMatches}
            disabled={loading || profile.learnSkills.length === 0}
            className="flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-2xl font-medium hover:bg-stone-800 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
            Find Best Teachers
          </button>
        </div>

        {profile.learnSkills.length === 0 && (
          <div className="text-center py-12 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
            <p className="text-stone-500 italic mb-4">Add some skills you want to learn to get started.</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence>
            {matches.map((match, idx) => (
              <motion.div
                key={match.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group p-6 bg-stone-50 rounded-3xl border border-transparent hover:border-amber-200 hover:bg-white transition-all shadow-sm hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-400">
                    <UserIcon size={32} />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-serif">{match.name}</h3>
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-100">
                        <Sparkles size={12} className="text-amber-600" />
                        <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">{match.matchScore}% Match</span>
                      </div>
                    </div>
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 bg-stone-900 text-white rounded uppercase tracking-tighter">Teaching</span>
                      <span className="text-sm font-medium text-stone-700">{match.skill}</span>
                      <span className="text-[10px] bg-stone-200 px-2 py-0.5 rounded text-stone-600 uppercase font-bold">{match.level}</span>
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">
                        <Coins size={10} />
                        {match.credits} CREDITS
                      </div>
                    </div>
                    <p className="text-sm text-stone-600 leading-relaxed italic border-l-2 border-stone-200 pl-4 py-1">
                      "{match.explanation}"
                    </p>
                  </div>
                  <div className="sm:self-center">
                    <button
                      onClick={() => requestSession(match)}
                      disabled={requestedId === match.userId}
                      className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all shadow-sm ${
                        requestedId === match.userId
                          ? 'bg-green-500 text-white'
                          : 'bg-white border border-stone-200 hover:border-amber-500 text-stone-900 hover:text-amber-600'
                      }`}
                    >
                      {requestedId === match.userId ? (
                        <>
                          <CheckCircle size={18} />
                          Requested
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Request Session
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {!loading && matches.length === 0 && profile.learnSkills.length > 0 && (
          <div className="text-center py-20 text-stone-400">
            <div className="mb-4 flex justify-center">
              <div className="p-4 bg-stone-100 rounded-full">
                <Search size={32} />
              </div>
            </div>
            <p>Ready to find your perfect learning partner?</p>
            <p className="text-xs mt-2 uppercase tracking-widest font-bold">Press "Find Best Teachers" to scan the community</p>
          </div>
        )}
      </div>
    </div>
  );
}
