import { useState } from 'react';
import { UserProfile } from '../types.ts';
import SkillManager from './SkillManager.tsx';
import SkillMatcher from './SkillMatcher.tsx';
import RoadmapGenerator from './RoadmapGenerator.tsx';
import TutorChat from './TutorChat.tsx';
import SessionList from './SessionList.tsx';
import { motion } from 'motion/react';
import { BookOpen, Users, Map, MessageSquare, History, Sparkles } from 'lucide-react';

interface DashboardProps {
  profile: UserProfile;
  refreshProfile: () => void;
}

export default function Dashboard({ profile, refreshProfile }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'match' | 'roadmap' | 'tutor' | 'sessions'>('match');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Sidebar - Profile & Skills */}
      <div className="lg:col-span-3 space-y-6">
        <section className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
          <SkillManager profile={profile} refreshProfile={refreshProfile} />
        </section>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-6 space-y-6">
        <div className="flex p-1 bg-stone-200 rounded-2xl mb-6">
          {[
            { id: 'match', label: 'Matches', icon: Users },
            { id: 'roadmap', label: 'Roadmaps', icon: Map },
            { id: 'tutor', label: 'Learn Guide', icon: MessageSquare },
            { id: 'sessions', label: 'Sessions', icon: History },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-stone-900 shadow-sm' 
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <tab.icon size={18} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'match' && <SkillMatcher profile={profile} refreshProfile={refreshProfile} />}
          {activeTab === 'roadmap' && <RoadmapGenerator profile={profile} />}
          {activeTab === 'tutor' && <TutorChat />}
          {activeTab === 'sessions' && <SessionList profile={profile} refreshProfile={refreshProfile} />}
        </motion.div>
      </div>

      {/* Right Sidebar - Stats & Activity */}
      <div className="lg:col-span-3 space-y-6">
        <section className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-3xl -mr-16 -mt-16" />
          <h3 className="text-lg font-serif mb-4 relative z-10">Your Journey</h3>
          <div className="space-y-4 relative z-10">
            <div className="p-4 bg-stone-50 rounded-2xl">
              <div className="text-xs uppercase tracking-widest text-stone-500 mb-1">Teaching Power</div>
              <div className="text-2xl font-serif">{profile.teachSkills.length} Skills</div>
            </div>
            <div className="p-4 bg-stone-50 rounded-2xl">
              <div className="text-xs uppercase tracking-widest text-stone-500 mb-1">Learning Goals</div>
              <div className="text-2xl font-serif">{profile.learnSkills.length} Paths</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
              <div className="text-xs uppercase tracking-widest text-amber-600 mb-1">Available Credits</div>
              <div className="text-2xl font-serif text-amber-900">{profile.credits}</div>
            </div>
          </div>
        </section>

        <section className="bg-[#1a1a1a] p-6 rounded-3xl text-white shadow-xl">
          <div className="flex items-center gap-2 mb-4 text-amber-400">
            <Sparkles size={20} />
            <h3 className="text-sm font-semibold uppercase tracking-widest">Guide Tip</h3>
          </div>
          <p className="text-stone-300 text-sm leading-relaxed">
            Start with 2 credits. Teach a beginner skill to earn 1, or master an advanced one to earn 3 per session!
          </p>
        </section>
      </div>
    </div>
  );
}
