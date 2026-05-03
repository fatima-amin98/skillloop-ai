import { useState } from 'react';
import { Skill, TestQuestion } from '../types.ts';
import { ShieldCheck, FileText, Loader2, Award, AlertCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SkillVerificationProps {
  skill: Skill;
  onVerified: (type: 'test' | 'certificate') => void;
  onCancel: () => void;
}

const STATIC_TESTS: Record<string, TestQuestion[]> = {
  default: [
    { question: "What is the primary goal of this skill in a professional setting?", options: ["Increasing individual speed", "Scalable and reliable output", "Reducing cost at all costs", "Purely theoretical interest"], correctAnswer: 1 },
    { question: "Which of the following is considered a best practice?", options: ["Ignoring version control", "Consistent naming conventions", "Hard-coding all values", "Minimal documentation"], correctAnswer: 1 },
    { question: "How would you handle a common conflict in this domain?", options: ["Restart everything", "Systematic debugging", "Wait and hope it resolves", "Blame the tools"], correctAnswer: 1 },
    { question: "Which tool is most commonly associated with intermediate proficiency here?", options: ["Basic Text Editor", "Advanced IDE/Toolsets", "Standard Browser", "Paper and Pen"], correctAnswer: 1 }
  ]
};

export default function SkillVerification({ skill, onVerified, onCancel }: SkillVerificationProps) {
  const [mode, setMode] = useState<'select' | 'test' | 'certificate'>('select');
  const [loading, setLoading] = useState(false);
  const [testQuestions, setTestQuestions] = useState<TestQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [testFinished, setTestFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [certUrl, setCertUrl] = useState('');

  const generateTest = async () => {
    setLoading(true);
    setMode('test');
    
    // Simulate generation delay
    setTimeout(() => {
      setTestQuestions(STATIC_TESTS.default);
      setLoading(false);
    }, 1000);
  };

  const handleAnswer = (optionIdx: number) => {
    const newAnswers = [...answers, optionIdx];
    setAnswers(newAnswers);

    if (currentQuestion < testQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate score
      let correct = 0;
      testQuestions.forEach((q, i) => {
        if (q.correctAnswer === newAnswers[i]) correct++;
      });
      const finalScore = (correct / testQuestions.length) * 100;
      setScore(finalScore);
      setTestFinished(true);

      if (finalScore >= 75) {
        setTimeout(() => onVerified('test'), 2000);
      }
    }
  };

  const submitCertificate = () => {
    if (!certUrl.match(/coursera|udemy|linkedin|edx|pluralsight/i)) {
      alert("Please provide a valid certificate link from a recognized platform (Coursera, Udemy, etc.)");
      return;
    }
    setLoading(true);
    // Simulate verification
    setTimeout(() => {
      setLoading(false);
      onVerified('certificate');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50" />
        
        <div className="p-8 relative z-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <div className="flex items-center gap-2 text-stone-500 mb-2">
                <ShieldCheck size={16} />
                <span className="text-xs font-bold uppercase tracking-widest italic">Verification System</span>
              </div>
              <h2 className="text-3xl font-serif">Verify: {skill.name}</h2>
            </div>
            <button onClick={onCancel} className="p-2 hover:bg-stone-100 rounded-xl">
              <AlertCircle size={20} className="text-stone-300" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'select' && (
              <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <p className="text-stone-600 leading-relaxed mb-6">
                  To teach this skill on SkillLoop AI, you must prove your expertise. Verified teachers earn 25% more matches.
                </p>
                <button 
                  onClick={generateTest}
                  className="w-full flex items-center justify-between p-6 bg-stone-50 hover:bg-white border border-stone-200 hover:border-amber-400 rounded-3xl transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl shadow-sm border border-stone-100 group-hover:bg-amber-50">
                      <FileText className="text-amber-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-stone-900">Take Assessment Test</div>
                      <div className="text-xs text-stone-500">10 questions, 75% required to pass</div>
                    </div>
                  </div>
                  <ArrowRight size={20} className="text-stone-300 group-hover:text-amber-600" />
                </button>

                <button 
                  onClick={() => setMode('certificate')}
                  className="w-full flex items-center justify-between p-6 bg-stone-50 hover:bg-white border border-stone-200 hover:border-blue-400 rounded-3xl transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl shadow-sm border border-stone-100 group-hover:bg-blue-50">
                      <Award className="text-blue-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-stone-900">Upload Certificate</div>
                      <div className="text-xs text-stone-500">Coursera, Udemy, etc.</div>
                    </div>
                  </div>
                  <ArrowRight size={20} className="text-stone-300 group-hover:text-blue-600" />
                </button>
              </motion.div>
            )}

            {mode === 'test' && (
              <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center gap-4">
                    <Loader2 size={48} className="animate-spin text-amber-500" />
                    <div className="text-stone-500 font-medium">Preparing intermediate-level assessment...</div>
                  </div>
                ) : testFinished ? (
                  <div className="text-center py-10 space-y-6">
                    <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${score >= 75 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {score >= 75 ? <ShieldCheck size={40} /> : <AlertCircle size={40} />}
                    </div>
                    <div>
                      <h3 className="text-2xl font-serif">{score >= 75 ? 'Verification Successful!' : 'Assessment Failed'}</h3>
                      <p className="text-stone-500">You scored {score}% (Passing: 75%)</p>
                    </div>
                    {score < 75 && (
                      <button onClick={onCancel} className="bg-stone-900 text-white px-8 py-3 rounded-2xl font-bold">
                        Try again later
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center bg-stone-100 px-4 py-2 rounded-full">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Question {currentQuestion + 1} of 10</span>
                      <div className="w-32 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 transition-all" 
                          style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }} 
                        />
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-medium text-stone-900 leading-snug">
                      {testQuestions[currentQuestion]?.question}
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                      {testQuestions[currentQuestion]?.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleAnswer(i)}
                          className="w-full p-5 text-left rounded-2xl border border-stone-200 hover:border-stone-900 hover:bg-stone-50 transition-all text-sm font-medium"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {mode === 'certificate' && (
              <motion.div key="cert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 italic text-sm text-blue-800 leading-relaxed">
                  "Provide a verifiable public link to your certificate. Our system recognizes certificates from Coursera, Udemy, LinkedIn Learning, and Pluralsight."
                </div>
                
                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-stone-500">Certificate URL</label>
                  <input
                    type="url"
                    value={certUrl}
                    onChange={(e) => setCertUrl(e.target.value)}
                    placeholder="https://coursera.org/verify/..."
                    className="w-full px-5 py-4 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                  <button 
                    disabled={loading || !certUrl}
                    onClick={submitCertificate}
                    className="w-full bg-[#1a1a1a] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                    Verify Credentials
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
