import { useState, useEffect } from 'react';
import { UserProfile, Roadmap, RoadmapItem } from '../types.ts';
import { db } from '../lib/firebase.ts';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { Map, Zap, Loader2, Trash2, ExternalLink, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RoadmapGeneratorProps {
  profile: UserProfile;
}

const ROADMAP_TEMPLATES: Record<string, RoadmapItem[]> = {
  default: [
    { day: 1, task: "Phase 1: Foundations", resources: ["Official Documentation", "Intro Video"], practice: "Reviewing basic syntax and concepts." },
    { day: 2, task: "Phase 2: Core Logistics", resources: ["Codecademy", "YouTube Tutorial"], practice: "Implementing simple examples." },
    { day: 3, task: "Phase 3: Integration", resources: ["GitHub Examples"], practice: "Connecting multiple modules together." },
    { day: 4, task: "Phase 4: Optimization", resources: ["Best Practices Blog"], practice: "Refactoring code for performance." },
    { day: 5, task: "Phase 5: Real World", resources: ["StackOverflow", "Case Studies"], practice: "Building a small project." },
    { day: 6, task: "Phase 6: Advanced Topics", resources: ["Deep Dive Articles"], practice: "Exploring non-standard configurations." },
    { day: 7, task: "Phase 7: Mastery", resources: ["Portfolio Build"], practice: "Completing first major deliverable." },
  ]
};

export default function RoadmapGenerator({ profile }: RoadmapGeneratorProps) {
  const [selectedSkill, setSelectedSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);

  useEffect(() => {
    const fetchRoadmaps = async () => {
      const q = query(collection(db, 'roadmaps'), where('userId', '==', profile.id));
      const snap = await getDocs(q);
      setRoadmaps(snap.docs.map(d => ({ id: d.id, ...d.data() } as Roadmap)));
    };
    fetchRoadmaps();
  }, [profile.id]);

  const generateRoadmap = async () => {
    if (!selectedSkill) return;
    setLoading(true);

    try {
      // Simulated delay for "Generation" feeling
      await new Promise(r => setTimeout(r, 1000));

      const plan = ROADMAP_TEMPLATES.default;
      const newRoadmap = {
        userId: profile.id,
        skill: selectedSkill,
        plan,
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'roadmaps'), newRoadmap);
      setRoadmaps([{ id: docRef.id, ...newRoadmap }, ...roadmaps]);
      setSelectedSkill('');
    } catch (error) {
      console.error("Error generating roadmap:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteRoadmap = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'roadmaps', id));
      setRoadmaps(roadmaps.filter(r => r.id !== id));
    } catch (error) {
      console.error("Error deleting roadmap:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-3xl border border-stone-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-serif mb-1">Roadmap Builder</h2>
            <p className="text-stone-500 text-sm">Structured fast-track plans for any skill</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="flex-1 sm:w-48 px-4 py-3 rounded-2xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200 transition-all bg-stone-50"
            >
              <option value="">Select a skill...</option>
              {profile.learnSkills.map(s => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
            <button
              onClick={generateRoadmap}
              disabled={loading || !selectedSkill}
              className="flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-2xl font-medium hover:bg-stone-800 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
              Generate
            </button>
          </div>
        </div>

        <div className="space-y-12">
          {roadmaps.length === 0 && !loading && (
            <div className="text-center py-20 bg-stone-50 rounded-3xl border border-dashed border-stone-200">
              <div className="mb-4 flex justify-center text-stone-300">
                <Map size={48} />
              </div>
              <p className="text-stone-500 italic">No roadmaps generated yet. Select a skill to begin.</p>
            </div>
          )}

          <AnimatePresence>
            {roadmaps.map((roadmap) => (
              <motion.div
                key={roadmap.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-stone-50 rounded-3xl overflow-hidden border border-stone-200"
              >
                <div className="bg-stone-900 text-white p-6 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-amber-400" />
                    <h3 className="text-lg font-serif">7-Day Plan: {roadmap.skill}</h3>
                  </div>
                  <button
                    onClick={() => deleteRoadmap(roadmap.id)}
                    className="p-2 hover:bg-red-500 rounded-xl transition-colors text-stone-400 hover:text-white"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                    {roadmap.plan.map((day) => (
                      <div key={day.day} className="flex flex-col h-full">
                        <div className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-2">Day {day.day}</div>
                        <div className="flex-1 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex flex-col gap-3">
                          <h4 className="text-xs font-bold leading-tight group-hover:text-amber-600 transition-colors">{day.task}</h4>
                          <p className="text-[10px] text-stone-500 leading-relaxed line-clamp-3 italic">"{day.practice}"</p>
                          <div className="mt-auto space-y-1">
                            {day.resources.slice(0, 1).map((res, i) => (
                              <div key={i} className="flex items-center gap-1 text-[9px] text-amber-700 font-semibold opacity-70 hover:opacity-100 transition-opacity">
                                <ExternalLink size={10} />
                                <span className="truncate">Resource</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
