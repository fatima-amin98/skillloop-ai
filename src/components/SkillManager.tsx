import { useState } from 'react';
import { UserProfile, Skill, SkillLevel } from '../types.ts';
import { db } from '../lib/firebase.ts';
import { doc, updateDoc } from 'firebase/firestore';
import { Plus, X, BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SkillVerification from './SkillVerification.tsx';

interface SkillManagerProps {
  profile: UserProfile;
  refreshProfile: () => void;
}

export default function SkillManager({ profile, refreshProfile }: SkillManagerProps) {
  const [newSkill, setNewSkill] = useState('');
  const [level, setLevel] = useState<SkillLevel>(SkillLevel.BEGINNER);
  const [type, setType] = useState<'teach' | 'learn'>('teach');
  const [verifyingSkill, setVerifyingSkill] = useState<Skill | null>(null);

  const startAddSkill = async () => {
    if (!newSkill.trim()) return;
    const skillObj: Skill = { name: newSkill.trim(), level, isVerified: false };
    
    if (type === 'teach') {
      setVerifyingSkill(skillObj);
    } else {
      await saveSkill(skillObj, 'learn');
    }
  };

  const saveSkill = async (skill: Skill, skillType: 'teach' | 'learn') => {
    const field = skillType === 'teach' ? 'teachSkills' : 'learnSkills';
    const updatedSkills = [...profile[field], skill];

    try {
      await updateDoc(doc(db, 'users', profile.id), {
        [field]: updatedSkills
      });
      setNewSkill('');
      setVerifyingSkill(null);
      refreshProfile();
    } catch (error) {
      console.error("Error adding skill:", error);
    }
  };

  const removeSkill = async (index: number, skillType: 'teach' | 'learn') => {
    const field = skillType === 'teach' ? 'teachSkills' : 'learnSkills';
    const updatedSkills = profile[field].filter((_, i) => i !== index);

    try {
      await updateDoc(doc(db, 'users', profile.id), {
        [field]: updatedSkills
      });
      refreshProfile();
    } catch (error) {
      console.error("Error removing skill:", error);
    }
  };

  return (
    <div className="space-y-8">
      {verifyingSkill && (
        <SkillVerification 
          skill={verifyingSkill} 
          onVerified={(method) => saveSkill({ ...verifyingSkill, isVerified: true, verificationType: method }, 'teach')}
          onCancel={() => setVerifyingSkill(null)}
        />
      )}

      <div>
        <div className="flex items-center gap-2 mb-4 text-stone-900">
          <BookOpen size={20} className="text-stone-400" />
          <h2 className="text-xl font-serif">Skills Portfolio</h2>
        </div>

        <div className="space-y-4">
          <div className="flex bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setType('teach')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'teach' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500'
              }`}
            >
              I CAN TEACH
            </button>
            <button
              onClick={() => setType('learn')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'learn' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500'
              }`}
            >
              I WANT TO LEARN
            </button>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g. Python, Digital Marketing"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-all text-sm"
              onKeyDown={(e) => e.key === 'Enter' && startAddSkill()}
            />
            
            <div className="grid grid-cols-3 gap-2">
              {Object.values(SkillLevel).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`py-2 text-[10px] uppercase tracking-wider font-bold rounded-lg border transition-all ${
                    level === l 
                      ? 'bg-stone-900 border-stone-900 text-white' 
                      : 'border-stone-200 text-stone-500 hover:border-stone-400'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              onClick={startAddSkill}
              className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 rounded-xl text-sm font-medium hover:bg-stone-800 transition-all"
            >
              <Plus size={18} />
              {type === 'teach' ? 'Verify & Add' : 'Add Skill'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-3 flex items-center gap-2">
            <GraduationCap size={14} /> Teaching
          </h3>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {profile.teachSkills.map((s, i) => (
                <motion.div
                  key={`teach-${s.name}-${i}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="group flex items-center gap-2 bg-stone-900 text-white pl-3 pr-1 py-1 rounded-full text-xs"
                >
                  {s.isVerified && <ShieldCheck size={12} className="text-amber-400" />}
                  <span>{s.name}</span>
                  <span className="text-[8px] bg-stone-700 px-1.5 py-0.5 rounded uppercase">{s.level.substring(0, 3)}</span>
                  <button onClick={() => removeSkill(i, 'teach')} className="p-1 hover:text-red-400 transition-colors">
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {profile.teachSkills.length === 0 && <p className="text-xs text-stone-400 italic">No teaching skills added yet.</p>}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-3 flex items-center gap-2">
            <BookOpen size={14} /> Learning
          </h3>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {profile.learnSkills.map((s, i) => (
                <motion.div
                  key={`learn-${s.name}-${i}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="group flex items-center gap-2 bg-amber-100 text-amber-900 pl-3 pr-1 py-1 rounded-full text-xs border border-amber-200"
                >
                  <span>{s.name}</span>
                  <span className="text-[8px] bg-amber-200 px-1.5 py-0.5 rounded uppercase">{s.level.substring(0, 3)}</span>
                  <button onClick={() => removeSkill(i, 'learn')} className="p-1 hover:text-red-500 transition-colors">
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {profile.learnSkills.length === 0 && <p className="text-xs text-stone-400 italic">No learning skills added yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
