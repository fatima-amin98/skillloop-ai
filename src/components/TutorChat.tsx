import { useState } from 'react';
import { RefreshCcw, BookOpen, Lightbulb, GraduationCap, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const LEARNING_RESOURCES = [
  { 
    title: "How to learn faster?", 
    content: "The best way is the 'Feynman Technique': explain the concept to someone else in simple terms. If you struggle, you found a gap in your knowledge." 
  },
  { 
    title: "Effective Skill Exchange", 
    content: "Be specific about what you need and what you can give. 1 hour of focused pairing is worth 10 hours of solo watching." 
  },
  { 
    title: "Where to find resources?", 
    content: "We recommend official documentation, GitHub open source projects, and community forums like StackOverflow or Discord servers." 
  },
  { 
    title: "Staying Motivated", 
    content: "Set micro-goals. Instead of 'Learn Python', try 'Write a script that renames 100 files'. Small wins keep you going." 
  }
];

export default function TutorChat() {
  const [selectedTip, setSelectedTip] = useState<number | null>(null);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden flex flex-col h-[600px] shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-stone-900 rounded-xl text-amber-400">
            <BookOpen size={24} />
          </div>
          <div>
            <h2 className="font-serif text-lg leading-tight">Learning Guide</h2>
            <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">24/7 Knowledge Base</p>
          </div>
        </div>
        <button onClick={() => setSelectedTip(null)} className="p-2 text-stone-400 hover:text-stone-900 transition-colors">
          <RefreshCcw size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 mb-6">
          <div className="flex items-center gap-2 text-amber-800 font-bold mb-2">
            <Lightbulb size={18} />
            <span className="text-sm">Pro Tip</span>
          </div>
          <p className="text-sm text-amber-900 leading-relaxed">
            The most successful learners on SkillLoop spend 15 minutes preparing their questions before every teaching session.
          </p>
        </div>

        <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-4 px-2">Common Learning Advice</h3>
        
        <div className="space-y-2">
          {LEARNING_RESOURCES.map((tip, i) => (
            <button
              key={i}
              onClick={() => setSelectedTip(selectedTip === i ? null : i)}
              className="w-full text-left p-4 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-100 transition-all group"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-stone-700 group-hover:text-stone-900">{tip.title}</span>
                <ChevronRight size={16} className={`text-stone-300 transition-transform ${selectedTip === i ? 'rotate-90' : ''}`} />
              </div>
              <AnimatePresence>
                {selectedTip === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-sm text-stone-500 leading-relaxed border-t border-stone-200 pt-3">
                      {tip.content}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </div>

      <div className="p-8 border-t border-stone-100 bg-stone-50/30">
        <div className="flex flex-col items-center text-center gap-4">
          <GraduationCap size={40} className="text-stone-300" />
          <div>
            <h4 className="text-sm font-bold text-stone-900">Need more specific help?</h4>
            <p className="text-xs text-stone-500 mt-1">Request a 1-on-1 session with a certified teacher in your match list.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
