import { useState, useEffect } from 'react';
import { UserProfile, Session, SessionStatus } from '../types.ts';
import { db } from '../lib/firebase.ts';
import { collection, query, where, getDocs, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { Coins, Clock, Check, X, History, User, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SessionListProps {
  profile: UserProfile;
  refreshProfile: () => void;
}

export default function SessionList({ profile, refreshProfile }: SessionListProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      // Fetch sessions where user is learner OR teacher
      const qLearner = query(collection(db, 'sessions'), where('learnerId', '==', profile.id));
      const qTeacher = query(collection(db, 'sessions'), where('teacherId', '==', profile.id));
      
      const [snapL, snapT] = await Promise.all([getDocs(qLearner), getDocs(qTeacher)]);
      
      const sess = [
        ...snapL.docs.map(d => ({ id: d.id, ...d.data() } as Session)),
        ...snapT.docs.map(d => ({ id: d.id, ...d.data() } as Session))
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setSessions(sess);
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [profile.id]);

  const updateStatus = async (sessionId: string, status: SessionStatus) => {
    try {
      const sessionRef = doc(db, 'sessions', sessionId);
      const session = sessions.find(s => s.id === sessionId);
      if (!session) return;

      const batch = writeBatch(db);
      
      // Update session status
      batch.update(sessionRef, { status, updatedAt: new Date().toISOString() });
      
      // If completed, transfer credits
      if (status === SessionStatus.COMPLETED) {
        const learnerRef = doc(db, 'users', session.learnerId);
        const teacherRef = doc(db, 'users', session.teacherId);
        
        const learnerSnap = await getDocs(query(collection(db, 'users'), where('id', '==', session.learnerId)));
        const teacherSnap = await getDocs(query(collection(db, 'users'), where('id', '==', session.teacherId)));
        
        const lCredits = learnerSnap.docs[0].data().credits;
        const tCredits = teacherSnap.docs[0].data().credits;

        // Use credits from session object
        const creditAmount = session.credits || 1;

        batch.update(learnerRef, { credits: lCredits - creditAmount });
        batch.update(teacherRef, { credits: tCredits + creditAmount });
      }

      await batch.commit();
      fetchSessions();
      refreshProfile();
    } catch (error) {
      console.error("Error updating session:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-stone-200">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-serif mb-1">Session History</h2>
            <p className="text-stone-500 text-sm">Manage your teaching and learning requests</p>
          </div>
          <button onClick={fetchSessions} className="p-2 text-stone-400 hover:text-stone-900 transition-colors">
            <History size={20} />
          </button>
        </div>

        {sessions.length === 0 && !loading && (
          <div className="text-center py-20 text-stone-400 italic">
            <p>No activity yet. Start by requesting a session!</p>
          </div>
        )}

        <div className="space-y-4">
          <AnimatePresence>
            {sessions.map((s) => {
              const isLearner = s.learnerId === profile.id;
              const statusColors = {
                [SessionStatus.PENDING]: 'bg-amber-100 text-amber-700 border-amber-200',
                [SessionStatus.ACCEPTED]: 'bg-blue-100 text-blue-700 border-blue-200',
                [SessionStatus.COMPLETED]: 'bg-green-100 text-green-700 border-green-200',
                [SessionStatus.REJECTED]: 'bg-red-100 text-red-700 border-red-200',
              };

              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 bg-stone-50 rounded-2xl border border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white border border-stone-100 flex items-center justify-center text-stone-400">
                      <User size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusColors[s.status]}`}>
                          {s.status}
                        </span>
                        <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">
                          {isLearner ? 'Learning' : 'Teaching'}
                        </span>
                      </div>
                      <h3 className="font-medium text-stone-900">{s.skill}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] bg-stone-200 px-1.5 py-0.5 rounded text-stone-600 uppercase font-bold">{s.level}</span>
                        <div className="flex items-center gap-1 text-amber-700 font-bold text-[9px]">
                          <Coins size={10} />
                          {s.credits} Credits
                        </div>
                      </div>
                      <p className="text-[10px] text-stone-500 mt-1">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {s.status === SessionStatus.PENDING && !isLearner && (
                      <>
                        <button
                          onClick={() => updateStatus(s.id, SessionStatus.ACCEPTED)}
                          className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-green-600 transition-all"
                        >
                          <Check size={14} /> Accept
                        </button>
                        <button
                          onClick={() => updateStatus(s.id, SessionStatus.REJECTED)}
                          className="flex items-center gap-2 bg-white border border-stone-200 text-red-500 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-50 transition-all"
                        >
                          <X size={14} /> Reject
                        </button>
                      </>
                    )}

                    {s.status === SessionStatus.ACCEPTED && !isLearner && (
                      <button
                        onClick={() => updateStatus(s.id, SessionStatus.COMPLETED)}
                        className="flex items-center gap-2 bg-stone-900 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-stone-800 transition-all"
                      >
                        <Star size={14} className="text-amber-400" />
                        Mark Completed
                      </button>
                    )}

                    {(s.status === SessionStatus.COMPLETED || s.status === SessionStatus.REJECTED) && (
                      <div className="text-[10px] text-stone-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Clock size={12} /> Closed
                      </div>
                    )}

                    {s.status === SessionStatus.PENDING && isLearner && (
                      <div className="text-[10px] text-amber-600 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Clock size={12} /> Awaiting Response
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
