import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy, Flame, CheckCircle2, Circle, BookOpen, Calendar,
  AlertTriangle, CheckSquare, Sun, Moon, Users, Clock,
  Plus, Award, Activity, Sparkles, Edit3, Trash2, Cloud, HardDrive
} from 'lucide-react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isConfigured } from './firebase';

// Generate Nov 27 - Dec 30 Study Plan (34 days)
const generateStudyPlan = () => {
  const days = [];
  const topics = [
    { title: "සිංහල 1 + IQ 1 & සාරාංශකරණය (Précis)", focus: "Sinhala & IQ" },
    { title: "IQ 2 (සංඛ්‍යා රටා) + සිංහල අවබෝධය", focus: "IQ Patterns" },
    { title: "සිංහල 2 + රාජකාරි ලිපි ලේඛන", focus: "Official Letters" },
    { title: "IQ 3 (තර්කනය) + සිංහල ව්‍යාකරණ", focus: "Logic & Grammar" },
    { title: "සිංහල 3 + IQ 4 (ප්‍රතිශත හා අනුපාත)", focus: "Math & Sinhala" },
    { title: "Saturday Mock 1: Sinhala 4 + IQ 5 (Timed 2h)", focus: "Weekly Mock", isMock: true },
    { title: "සතියේ වැරදි පුනරීක්ෂණය (Error Review)", focus: "Revision" },
    { title: "සිංහල 5 + IQ 6 (කාලය හා දුර)", focus: "Time & Distance" },
    { title: "IQ 7 (දත්ත අර්ථකථනය) + සාරාංශකරණය", focus: "Data Interpretation" },
    { title: "සිංහල 6 + පද බෙදීම හා අක්ෂර වින්‍යාසය", focus: "Spelling Rules" },
    { title: "IQ 8 (ජ්‍යාමිතිය හා වර්ගඵලය) + සිංහල 7", focus: "Geometry" },
    { title: "සිංහල 8 + IQ 9 (වයස් ගැටලු හා සම්භාවිතාව)", focus: "Word Problems" },
    { title: "Saturday Mock 2: Sinhala 9 + IQ 10 (Timed 2h)", focus: "Weekly Mock", isMock: true },
    { title: "සතියේ වැරදි පුනරීක්ෂණය (Error Review)", focus: "Revision" },
    { title: "සිංහල 10 + IQ 11 (සංකේත හා කේත)", focus: "Coding-Decoding" },
    { title: "IQ 12 (ප්‍රස්ථාර හා වගු) + සිංහල රචනා/ඡේද", focus: "Charts & Comprehension" },
    { title: "සිංහල 11 + පරිපාලන වචන මාලාව", focus: "Admin Vocabulary" },
    { title: "IQ 13 (වේගවත් ගණනය කිරීම්) + සිංහල 12", focus: "Speed Math" },
    { title: "සිංහල 13 + IQ 14 (මිශ්‍ර ගැටලු)", focus: "Mixed IQ" },
    { title: "Saturday Mock 3: Sinhala 14 + IQ 15 (Timed 2h)", focus: "Weekly Mock", isMock: true },
    { title: "සතියේ වැරදි පුනරීක්ෂණය (Error Review)", focus: "Revision" },
    { title: "සිංහල 15 (Final Paper) + කාල කළමනාකරණය", focus: "Final Sinhala" },
    { title: "අතපසු වූ IQ ගැටලු නැවත විසඳීම", focus: "Weak Area Fix" },
    { title: "පසුගිය MSO විභාග ප්‍රශ්න පත්‍ර පුනරීක්ෂණය 1", focus: "Past Papers" },
    { title: "පසුගිය MSO විභාග ප්‍රශ්න පත්‍ර පුනරීක්ෂණය 2", focus: "Past Papers" },
    { title: "සාරාංශකරණය (1/3 වචන සීමාව) විශේෂ පුහුණුව", focus: "Précis Drill" },
    { title: "Saturday Mock 4: Full Exam Simulation (Timed)", focus: "Final Mock", isMock: true },
    { title: "Error Log හි ඇති සියලුම වැරදි නැවත බැලීම", focus: "Error Log Mastery" },
    { title: "වේගවත් IQ කෙටි ක්‍රම (Shortcuts) පුනරීක්ෂණය", focus: "IQ Shortcuts" },
    { title: "සිංහල අක්ෂර වින්‍යාසය හා සමාන පද පුනරීක්ෂණය", focus: "Sinhala Polish" },
    { title: "කාලය පාලනය (Time Management) අවසන් පෙරහුරුව", focus: "Pacing" },
    { title: "සැහැල්ලු පුනරීක්ෂණය (Light Revision Only)", focus: "Calm Prep" },
    { title: "විභාග ලියකියවිලි සූදානම් කිරීම & විවේකය", focus: "Checklist" },
    { title: "අවසන් දිනය: සන්සුන්ව විභාගයට මුහුණ දෙන්න!", focus: "Exam Ready" }
  ];

  const startDate = new Date(2026, 10, 27); // Nov 27
  for (let i = 0; i < 34; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const month = d.toLocaleString('en-US', { month: 'short' });
    const day = d.getDate();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const info = topics[i % topics.length];
    days.push({
      id: `day-${i + 1}`,
      dayNum: i + 1,
      dateLabel: `${month} ${day}`,
      dateStr,
      title: info.title,
      focus: info.focus,
      isMock: info.isMock || false,
      tasks: [
        `${info.title} සම්පූර්ණ කිරීම`,
        `වැරදුණු ප්‍රශ්න Error Log එකට ඇතුළත් කිරීම`
      ]
    });
  }
  return days;
};

const STUDY_PLAN = generateStudyPlan();

const INITIAL_PAPERS = [
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `SIN-${i + 1}`,
    subject: 'Sinhala',
    num: i + 1,
    label: `සිංහල ${i + 1}`,
    isMock: [4, 9, 14].includes(i + 1)
  })),
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `IQ-${i + 1}`,
    subject: 'IQ',
    num: i + 1,
    label: `IQ ${i + 1}`,
    isMock: [5, 10, 15].includes(i + 1)
  }))
];

const EXAM_CHECKLIST_ITEMS = [
  { id: 'chk-1', text: 'විභාග ප්‍රවේශ පත්‍රය (Admission Card - සහතික කළ)' },
  { id: 'chk-2', text: 'ජාතික හැඳුනුම්පත (NIC) / වලංගු විදේශ ගමන් බලපත්‍රය' },
  { id: 'chk-3', text: 'නිල් / කළු බෝල්පොයින්ට් පෑන් 3ක් (හොඳින් ලියවෙන)' },
  { id: 'chk-4', text: 'පැන්සල්, මකනය සහ අඩිරූල (IQ රූප සටහන් සඳහා)' },
  { id: 'chk-5', text: 'සාමාන්‍ය අත් ඔරලෝසුව (Smartwatch තහනම්!)' },
  { id: 'chk-6', text: 'වතුර බෝතලය (ලේබලය ඉවත් කළ විනිවිද පෙනෙන)' },
  { id: 'chk-7', text: 'විභාග මධ්‍යස්ථානයට පැය 1කට පෙර ළඟා වීමට සැලසුම් කිරීම' }
];

const DEFAULT_STATE = {
  users: [],
  scores: {},
  completedDays: {},
  completedTasks: {},
  errorLogs: [
    {
      id: 'err-1',
      user: 'System Tip',
      category: 'Sinhala - සාරාංශකරණය',
      note: 'වචන සීමාව ඉක්මවා යාම නිසා ලකුණු අඩු වේ. කෙටුම්පතක් (Rough grid) අනිවාර්යයෙන් භාවිතා කරන්න.',
      date: '2026-11-27'
    },
    {
      id: 'err-2',
      user: 'System Tip',
      category: 'IQ - කාල කළමනාකරණය',
      note: 'එක ගැටලුවකට විනාඩි 2.5කට වඩා ගත වේ නම් එය පසුවට තබා ඊළඟ ගැටලුවට යන්න.',
      date: '2026-11-27'
    }
  ],
  checklist: {},
  activityFeed: [],
  examDate: '2026-12-31'
};

const DOC_REF_PATH = ['mso_arena', 'shared_room_v1'];

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem('mso_current_user') || '');
  const [nicknameInput, setNicknameInput] = useState('');
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('mso_arena_backup');
    return saved ? JSON.parse(saved) : DEFAULT_STATE;
  });
  const [syncStatus, setSyncStatus] = useState(isConfigured ? 'connecting' : 'local');

  // Paper Modal State
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [scoreForm, setScoreForm] = useState({ marks: '', minutes: '', date: new Date().toISOString().split('T')[0], note: '' });
  const [paperFilter, setPaperFilter] = useState('ALL');

  // Error Log Form
  const [errorForm, setErrorForm] = useState({ category: 'IQ - සංඛ්‍යා රටා', note: '' });

  // Selected Day for Plan
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // Real-time Firebase Sync
  useEffect(() => {
    if (!isConfigured || !db) return;

    const docRef = doc(db, ...DOC_REF_PATH);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const merged = { ...DEFAULT_STATE, ...data };
          setState(merged);
          localStorage.setItem('mso_arena_backup', JSON.stringify(merged));
        } else {
          setDoc(docRef, DEFAULT_STATE).catch(console.error);
        }
        setSyncStatus('synced');
      },
      (err) => {
        console.error('Firestore sync error:', err);
        setSyncStatus('error');
      }
    );

    return () => unsub();
  }, []);

  const persistState = async (newState) => {
    setState(newState);
    localStorage.setItem('mso_arena_backup', JSON.stringify(newState));

    if (isConfigured && db) {
      try {
        const docRef = doc(db, ...DOC_REF_PATH);
        await setDoc(docRef, newState);
      } catch (err) {
        console.error('Failed to save to Firebase:', err);
      }
    }
  };

  // Join / Select User (Max 4 friends)
  const handleJoin = (nameToUse) => {
    const cleanName = nameToUse.trim();
    if (!cleanName) return;

    const existingUsers = state.users || [];
    if (!existingUsers.includes(cleanName) && existingUsers.length >= 4) {
      alert('දැනටමත් යාළුවන් 4 දෙනෙක් එකතු වී ඇත. කරුණාකර පවතින නමක් තෝරන්න.');
      return;
    }

    const updatedUsers = existingUsers.includes(cleanName)
      ? existingUsers
      : [...existingUsers, cleanName];

    const newState = {
      ...state,
      users: updatedUsers,
      activityFeed: existingUsers.includes(cleanName)
        ? state.activityFeed
        : [
            {
              id: `act-${Date.now()}`,
              text: `${cleanName} MSO Study Arena වෙත එකතු වුණා! 🎉`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            },
            ...(state.activityFeed || [])
          ].slice(0, 30)
    };

    setCurrentUser(cleanName);
    localStorage.setItem('mso_current_user', cleanName);
    persistState(newState);
  };

  const handleSwitchUser = () => {
    setCurrentUser('');
    localStorage.removeItem('mso_current_user');
  };

  // Calculate Streak
  const getUserStreak = (userName) => {
    const userDays = state.completedDays?.[userName] || {};
    const completedIndices = STUDY_PLAN.map((d, idx) => (userDays[d.id] ? idx : -1)).filter((i) => i !== -1);
    if (completedIndices.length === 0) return 0;

    let streak = 1;
    for (let i = completedIndices.length - 1; i > 0; i--) {
      if (completedIndices[i] - completedIndices[i - 1] === 1) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Calculate User Stats
  const userStats = useMemo(() => {
    const users = state.users || [];
    return users.map((user) => {
      const userScores = state.scores?.[user] || {};
      const entries = Object.values(userScores);
      const papersCount = entries.length;

      let totalMarks = 0;
      let totalPoints = 0;
      let mockPoints = 0;

      entries.forEach((entry) => {
        const m = Number(entry.marks) || 0;
        const mins = Number(entry.minutes) || 120;
        totalMarks += m;

        const speedBonus = mins <= 120 ? 10 : 0;
        const mockBonus = entry.isMock ? 15 : 0;
        const pts = m + speedBonus + mockBonus;

        totalPoints += pts;
        if (entry.isMock) {
          mockPoints += m;
        }
      });

      const avgMarks = papersCount > 0 ? (totalMarks / papersCount).toFixed(1) : '0.0';
      const streak = getUserStreak(user);
      const daysDone = Object.values(state.completedDays?.[user] || {}).filter(Boolean).length;

      return {
        name: user,
        papersCount,
        totalMarks,
        totalPoints,
        avgMarks: Number(avgMarks),
        streak,
        mockPoints,
        daysDone
      };
    });
  }, [state]);

  const weeklyMockWinner = useMemo(() => {
    const eligible = userStats.filter((u) => u.mockPoints > 0);
    if (eligible.length === 0) return null;
    return [...eligible].sort((a, b) => b.mockPoints - a.mockPoints)[0].name;
  }, [userStats]);

  // Open Paper Modal
  const openPaperModal = (paper) => {
    const existing = state.scores?.[currentUser]?.[paper.id];
    setSelectedPaper(paper);
    setScoreForm({
      marks: existing ? existing.marks : '',
      minutes: existing ? existing.minutes : '',
      date: existing ? existing.date : new Date().toISOString().split('T')[0],
      note: existing ? existing.note : ''
    });
  };

  // Save Paper Score
  const handleSaveScore = (e) => {
    e.preventDefault();
    if (!selectedPaper || !currentUser) return;

    const marksNum = Math.min(50, Math.max(0, Number(scoreForm.marks)));
    const minsNum = Math.max(1, Number(scoreForm.minutes));

    const speedBonus = minsNum <= 120 ? 10 : 0;
    const mockBonus = selectedPaper.isMock ? 15 : 0;
    const earnedPoints = marksNum + speedBonus + mockBonus;

    const updatedUserScores = {
      ...(state.scores?.[currentUser] || {}),
      [selectedPaper.id]: {
        marks: marksNum,
        minutes: minsNum,
        date: scoreForm.date,
        note: scoreForm.note,
        isMock: selectedPaper.isMock,
        earnedPoints
      }
    };

    const bonusTags = [];
    if (speedBonus > 0) bonusTags.push('⚡ Speed Bonus');
    if (mockBonus > 0) bonusTags.push('🏆 Mock Bonus');

    const feedEntry = {
      id: `act-${Date.now()}`,
      text: `${currentUser} ${selectedPaper.label} ට ${marksNum}/50 ගත්තා (${minsNum} min)${
        bonusTags.length ? ' • ' + bonusTags.join(' + ') : ''
      }`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newErrorLogs = scoreForm.note.trim()
      ? [
          {
            id: `err-${Date.now()}`,
            user: currentUser,
            category: `${selectedPaper.label} සටහන`,
            note: scoreForm.note.trim(),
            date: scoreForm.date
          },
          ...(state.errorLogs || [])
        ]
      : state.errorLogs;

    const newState = {
      ...state,
      scores: {
        ...(state.scores || {}),
        [currentUser]: updatedUserScores
      },
      errorLogs: newErrorLogs,
      activityFeed: [feedEntry, ...(state.activityFeed || [])].slice(0, 30)
    };

    persistState(newState);
    setSelectedPaper(null);
  };

  // Toggle Day Completion
  const toggleDayComplete = (day) => {
    const userDays = state.completedDays?.[currentUser] || {};
    const nextVal = !userDays[day.id];

    const newState = {
      ...state,
      completedDays: {
        ...(state.completedDays || {}),
        [currentUser]: {
          ...userDays,
          [day.id]: nextVal
        }
      },
      activityFeed: nextVal
        ? [
            {
              id: `act-${Date.now()}`,
              text: `${currentUser} "${day.dateLabel} - ${day.focus}" දවසේ ඉලක්කය සම්පූර්ණ කළා! ✅`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            },
            ...(state.activityFeed || [])
          ].slice(0, 30)
        : state.activityFeed
    };

    persistState(newState);
  };

  // Toggle Task Checkbox
  const toggleTaskComplete = (taskKey) => {
    const userTasks = state.completedTasks?.[currentUser] || {};
    const newState = {
      ...state,
      completedTasks: {
        ...(state.completedTasks || {}),
        [currentUser]: {
          ...userTasks,
          [taskKey]: !userTasks[taskKey]
        }
      }
    };
    persistState(newState);
  };

  // Add Error Log
  const handleAddError = (e) => {
    e.preventDefault();
    if (!errorForm.note.trim()) return;
    const newEntry = {
      id: `err-${Date.now()}`,
      user: currentUser,
      category: errorForm.category,
      note: errorForm.note.trim(),
      date: new Date().toISOString().split('T')[0]
    };
    const newState = {
      ...state,
      errorLogs: [newEntry, ...(state.errorLogs || [])]
    };
    persistState(newState);
    setErrorForm({ ...errorForm, note: '' });
  };

  // Toggle Exam Checklist
  const toggleChecklist = (itemId) => {
    const userChk = state.checklist?.[currentUser] || {};
    const newState = {
      ...state,
      checklist: {
        ...(state.checklist || {}),
        [currentUser]: {
          ...userChk,
          [itemId]: !userChk[itemId]
        }
      }
    };
    persistState(newState);
  };

  // Countdown Calculation
  const daysLeft = useMemo(() => {
    const target = new Date(state.examDate || '2026-12-31');
    const now = new Date();
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [state.examDate]);

  const currentDayObj = STUDY_PLAN[selectedDayIndex] || STUDY_PLAN[0];
  const myStats = userStats.find((u) => u.name === currentUser) || {
    papersCount: 0,
    totalPoints: 0,
    avgMarks: 0,
    streak: 0,
    daysDone: 0
  };

  const cardBg = darkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-slate-200 shadow-sm';
  const subText = darkMode ? 'text-slate-400' : 'text-slate-500';

  // NICKNAME ENTRY SCREEN
  if (!currentUser) {
    const existingUsers = state.users || [];
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 transition-colors ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-gradient-to-br from-indigo-50 via-white to-amber-50 text-slate-900'}`}>
        <div className={`max-w-md w-full rounded-3xl border p-6 sm:p-8 ${cardBg}`}>
          <div className="flex justify-between items-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-500">
              <Trophy className="w-3.5 h-3.5" /> MSO Grade III Study Arena
            </span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-xl border ${darkMode ? 'border-slate-700 hover:bg-slate-700' : 'border-slate-200 hover:bg-slate-100'}`}
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>

          <h1 className="text-2xl font-bold mb-2">ආයුබෝවන්! තරගයට සූදානම්ද?</h1>
          <p className={`text-sm mb-6 ${subText}`}>
            යාළුවන් 4 දෙනාගේ පොදු Leaderboard එකට එකතු වීමට ඔබේ නම (Nickname) තෝරන්න හෝ ඇතුළත් කරන්න. Password අවශ්‍ය නැත.
          </p>

          {existingUsers.length > 0 && (
            <div className="mb-6">
              <p className={`text-xs font-semibold uppercase tracking-wider mb-2.5 ${subText}`}>
                දැනට සිටින සාමාජිකයින් ({existingUsers.length}/4) — ඔබේ නම ක්ලික් කරන්න:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {existingUsers.map((u) => (
                  <button
                    key={u}
                    onClick={() => handleJoin(u)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500 hover:text-white font-semibold text-sm transition"
                  >
                    <span className="truncate">{u}</span>
                    <Sparkles className="w-4 h-4 shrink-0 opacity-75" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {existingUsers.length < 4 ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleJoin(nicknameInput);
              }}
              className="space-y-3"
            >
              <label className="block text-xs font-semibold uppercase tracking-wider">
                අලුත් Nickname එකක් ඇතුළත් කරන්න ({4 - existingUsers.length} ඉඩ ඇත)
              </label>
              <input
                type="text"
                required
                maxLength={18}
                placeholder="උදා: Kasun, Lahiru, Nimal..."
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md transition"
              >
                Arena එකට ඇතුළු වන්න →
              </button>
            </form>
          ) : (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400">
              සාමාජිකයින් 4 දෙනාම ලියාපදිංචි වී ඇත. ඉහත ඇති ඔබේ නම තෝරා ඇතුළු වන්න.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-24 transition-colors ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Top Navbar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow">
              MSO
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm sm:text-base leading-tight">MSO Study Arena</h1>
                {syncStatus === 'synced' ? (
                  <span title="Cloud Sync Active (4 Friends)" className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold">
                    <Cloud className="w-3 h-3" /> Live
                  </span>
                ) : (
                  <span title="Local Storage Mode" className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 font-semibold">
                    <HardDrive className="w-3 h-3" /> Local
                  </span>
                )}
              </div>
              <p className={`text-[11px] ${subText}`}>යාළුවන් {(state.users || []).length}/4 සක්‍රීයයි</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSwitchUser}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                darkMode ? 'border-slate-700 bg-slate-800 hover:bg-slate-700' : 'border-slate-200 bg-slate-100 hover:bg-slate-200'
              }`}
              title="පරිශීලකයා මාරු කරන්න"
            >
              <Users className="w-3.5 h-3.5 text-indigo-500" />
              <span>{currentUser}</span>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle Light/Dark Mode"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                darkMode ? 'border-slate-700 bg-slate-800 text-amber-400' : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Desktop & Tablet Tab Bar */}
        <div className="max-w-5xl mx-auto px-4 flex gap-1 overflow-x-auto no-scrollbar border-t border-slate-200/50 dark:border-slate-800/80">
          {[
            { id: 'home', label: '1. Home (අද දවස)', icon: Flame },
            { id: 'papers', label: '2. Papers (30)', icon: BookOpen },
            { id: 'leaderboard', label: '3. Leaderboard', icon: Trophy },
            { id: 'plan', label: '4. Plan (Nov 27-Dec 30)', icon: Calendar },
            { id: 'errors', label: '5. Errors & Checklist', icon: AlertTriangle }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  active
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                    : `border-transparent ${subText} hover:text-indigo-500`
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Hero Countdown & Personal Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-6 shadow-md flex flex-col justify-between">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full font-semibold">
                      MSO Grade III Exam Countdown
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold mt-3">
                      තව දින {daysLeft} යි!
                    </h2>
                    <p className="text-indigo-100 text-xs sm:text-sm mt-1">
                      සෑම පේපරයක්ම පැය 2ට අඩුවෙන් ඉවර කර +10 Speed Bonus ලබාගන්න.
                    </p>
                  </div>
                  <div className="text-right">
                    <label className="block text-[10px] uppercase text-indigo-200 mb-1">විභාග දිනය</label>
                    <input
                      type="date"
                      value={state.examDate || '2026-12-31'}
                      onChange={(e) => persistState({ ...state, examDate: e.target.value })}
                      className="text-xs bg-white/15 border border-white/30 rounded-lg px-2 py-1 text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-6 pt-4 border-t border-white/20 text-center">
                  <div>
                    <div className="text-xl font-bold">{myStats.totalPoints}</div>
                    <div className="text-[11px] text-indigo-100">මුළු Points</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold">{myStats.papersCount}/30</div>
                    <div className="text-[11px] text-indigo-100">පේපර් ගණන</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold">{myStats.avgMarks}</div>
                    <div className="text-[11px] text-indigo-100">සාමාන්‍යය</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold flex items-center justify-center gap-1">
                      {myStats.streak} <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
                    </div>
                    <div className="text-[11px] text-indigo-100">Streak දින</div>
                  </div>
                </div>
              </div>

              {/* Quick Friends Snapshot */}
              <div className={`rounded-2xl border p-5 flex flex-col justify-between ${cardBg}`}>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-sm flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" /> Top Ranks
                    </h3>
                    <button
                      onClick={() => setActiveTab('leaderboard')}
                      className="text-xs text-indigo-500 font-semibold hover:underline"
                    >
                      සියල්ල බලන්න →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {[...userStats]
                      .sort((a, b) => b.totalPoints - a.totalPoints)
                      .map((u, idx) => (
                        <div
                          key={u.name}
                          className={`flex items-center justify-between p-2.5 rounded-xl text-xs ${
                            u.name === currentUser
                              ? 'bg-indigo-500/15 border border-indigo-500/30 font-bold'
                              : darkMode
                              ? 'bg-slate-900/60'
                              : 'bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                              {idx + 1}
                            </span>
                            <span className="truncate">{u.name}</span>
                            {weeklyMockWinner === u.name && <span title="Weekly Mock Winner">🏅</span>}
                          </div>
                          <span className="font-bold text-indigo-500">{u.totalPoints} pts</span>
                        </div>
                      ))}
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('papers')}
                  className="mt-4 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> අලුත් පේපර් ලකුණක් දාන්න
                </button>
              </div>
            </div>

            {/* Today's Plan Checklist + Live Activity Feed */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Today's Tasks */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs font-semibold text-indigo-500">අද දවසේ ඉලක්කය</span>
                    <h3 className="font-bold text-base">
                      {currentDayObj.dateLabel} — {currentDayObj.focus}
                    </h3>
                  </div>
                  <select
                    value={selectedDayIndex}
                    onChange={(e) => setSelectedDayIndex(Number(e.target.value))}
                    className={`text-xs rounded-lg border px-2.5 py-1.5 outline-none ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    {STUDY_PLAN.map((d, i) => (
                      <option key={d.id} value={i}>
                        Day {d.dayNum} ({d.dateLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5 mb-4">
                  {currentDayObj.tasks.map((t, i) => {
                    const key = `${currentDayObj.id}-t${i}`;
                    const checked = !!state.completedTasks?.[currentUser]?.[key];
                    return (
                      <button
                        key={key}
                        onClick={() => toggleTaskComplete(key)}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left text-sm transition ${
                          checked
                            ? 'border-emerald-500/40 bg-emerald-500/10 line-through opacity-75'
                            : darkMode
                            ? 'border-slate-700 hover:bg-slate-700/50'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => toggleDayComplete(currentDayObj)}
                  className={`w-full py-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                    state.completedDays?.[currentUser]?.[currentDayObj.id]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 dark:bg-indigo-600 text-white hover:opacity-90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {state.completedDays?.[currentUser]?.[currentDayObj.id]
                    ? 'අද දවස සම්පූර්ණයි! (Streak +1)'
                    : 'අද දවසේ වැඩ ඉවරයි ලෙස Mark කරන්න'}
                </button>
              </div>

              {/* Live Activity Feed */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" /> යාළුවන්ගේ සජීවී Updates (Activity Feed)
                </h3>
                {(state.activityFeed || []).length === 0 ? (
                  <p className={`text-sm py-8 text-center ${subText}`}>
                    තවම updates නැත. පේපරයක ලකුණු ඇතුළත් කළ විට මෙතැන දිස්වනු ඇත!
                  </p>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {state.activityFeed.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl text-xs sm:text-sm flex items-start justify-between gap-3 ${
                          darkMode ? 'bg-slate-900/80' : 'bg-slate-50'
                        }`}
                      >
                        <span className="leading-relaxed">{item.text}</span>
                        <span className={`text-[11px] shrink-0 ${subText}`}>{item.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAPERS (SINHALA 15 + IQ 15) */}
        {activeTab === 'papers' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">ප්‍රශ්න පත්‍ර ලකුණු (Sinhala 15 & IQ 15)</h2>
                <p className={`text-xs sm:text-sm ${subText}`}>
                  පේපරයක් මත ක්ලික් කර ඔබේ ලකුණු (/50), ගත වූ කාලය සහ වැරදි සටහන ඇතුළත් කරන්න. යාළුවන්ගේ ලකුණුද පහතින් පෙනේ.
                </p>
              </div>

              <div className="flex gap-1.5 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl">
                {['ALL', 'Sinhala', 'IQ'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setPaperFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      paperFilter === f
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : `${subText} hover:text-indigo-500`
                    }`}
                  >
                    {f === 'ALL' ? 'සියල්ල (30)' : f === 'Sinhala' ? 'සිංහල (15)' : 'IQ (15)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {INITIAL_PAPERS.filter((p) => paperFilter === 'ALL' || p.subject === paperFilter).map((paper) => {
                const myEntry = state.scores?.[currentUser]?.[paper.id];
                const friendsEntries = (state.users || [])
                  .filter((u) => u !== currentUser && state.scores?.[u]?.[paper.id])
                  .map((u) => ({ user: u, ...state.scores[u][paper.id] }));

                return (
                  <div
                    key={paper.id}
                    onClick={() => openPaperModal(paper)}
                    className={`cursor-pointer rounded-2xl border p-4 transition hover:border-indigo-500 ${cardBg}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                            paper.subject === 'Sinhala'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                          }`}
                        >
                          {paper.label}
                        </span>
                        {paper.isMock && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-500">
                            MOCK (+15)
                          </span>
                        )}
                      </div>
                      <Edit3 className="w-4 h-4 text-slate-400" />
                    </div>

                    {myEntry ? (
                      <div className="mt-3 p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-indigo-500">ඔබේ ලකුණු ({currentUser})</span>
                          <span className="text-base font-extrabold">{myEntry.marks}/50</span>
                        </div>
                        <div className={`flex items-center justify-between text-[11px] mt-1 ${subText}`}>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {myEntry.minutes} min {myEntry.minutes <= 120 && '⚡'}
                          </span>
                          <span>{myEntry.date}</span>
                        </div>
                      </div>
                    ) : (
                      <div className={`mt-3 p-2.5 rounded-xl border border-dashed text-center text-xs ${subText} ${darkMode ? 'border-slate-700' : 'border-slate-300'}`}>
                        + ලකුණු ඇතුළත් කරන්න
                      </div>
                    )}

                    {/* Friends' scores on the same paper */}
                    {friendsEntries.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                        {friendsEntries.map((fe) => (
                          <div key={fe.user} className="flex items-center justify-between text-xs">
                            <span className={subText}>{fe.user}</span>
                            <span className="font-semibold">
                              {fe.marks}/50 <span className={`text-[10px] ${subText}`}>({fe.minutes}m)</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">තරගකාරී Leaderboard (යාළුවන් 4 දෙනා)</h2>
                <p className={`text-xs sm:text-sm ${subText}`}>
                  ලකුණු 1 = 1 Point | පැය 2ට අඩුවෙන් කළොත් +10 Bonus | Saturday Mock +15 Bonus
                </p>
              </div>
              {weeklyMockWinner && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold">
                  <Award className="w-5 h-5" />
                  <span>සතියේ Mock ජයග්‍රාහකයා: 🏅 {weeklyMockWinner}</span>
                </div>
              )}
            </div>

            {/* 3 Ranking Categories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1. Total Points */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-indigo-500">
                  <Trophy className="w-4 h-4" /> මුළු Points අනුව
                </h3>
                <div className="space-y-2.5">
                  {[...userStats]
                    .sort((a, b) => b.totalPoints - a.totalPoints)
                    .map((u, i) => (
                      <div key={u.name} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm w-5">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                          <div>
                            <div className="font-bold text-sm flex items-center gap-1">
                              {u.name} {weeklyMockWinner === u.name && '🏅'}
                            </div>
                            <div className={`text-[11px] ${subText}`}>{u.papersCount} papers</div>
                          </div>
                        </div>
                        <span className="font-extrabold text-indigo-500">{u.totalPoints} pts</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* 2. Average Marks */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-emerald-500">
                  <Sparkles className="w-4 h-4" /> සාමාන්‍ය ලකුණු (Average /50)
                </h3>
                <div className="space-y-2.5">
                  {[...userStats]
                    .sort((a, b) => b.avgMarks - a.avgMarks)
                    .map((u, i) => (
                      <div key={u.name} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm w-5">#{i + 1}</span>
                          <div>
                            <div className="font-bold text-sm">{u.name}</div>
                            <div className={`text-[11px] ${subText}`}>මුළු ලකුණු: {u.totalMarks}</div>
                          </div>
                        </div>
                        <span className="font-extrabold text-emerald-500">{u.avgMarks} / 50</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* 3. Streak */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-amber-500">
                  <Flame className="w-4 h-4" /> අඛණ්ඩ Streak දින
                </h3>
                <div className="space-y-2.5">
                  {[...userStats]
                    .sort((a, b) => b.streak - a.streak)
                    .map((u, i) => (
                      <div key={u.name} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm w-5">#{i + 1}</span>
                          <div>
                            <div className="font-bold text-sm">{u.name}</div>
                            <div className={`text-[11px] ${subText}`}>සම්පූර්ණ දින: {u.daysDone}/34</div>
                          </div>
                        </div>
                        <span className="font-extrabold text-amber-500 flex items-center gap-1">
                          {u.streak} <Flame className="w-4 h-4 fill-amber-500" />
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STUDY PLAN (NOV 27 - DEC 30) */}
        {activeTab === 'plan' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold">දින 34 පාඩම් සැලැස්ම (Nov 27 – Dec 30)</h2>
                <p className={`text-xs sm:text-sm ${subText}`}>
                  දිනපතා ඉලක්ක සම්පූර්ණ කර ✓ ලකුණු කරන්න. ඔබේ සම්පූර්ණ කළ දින: {myStats.daysDone}/34
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STUDY_PLAN.map((day) => {
                const isDone = !!state.completedDays?.[currentUser]?.[day.id];
                const friendsDone = (state.users || []).filter(
                  (u) => u !== currentUser && state.completedDays?.[u]?.[day.id]
                );

                return (
                  <div
                    key={day.id}
                    onClick={() => toggleDayComplete(day)}
                    className={`cursor-pointer rounded-2xl border p-4 flex items-start justify-between gap-3 transition ${
                      isDone
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : `${cardBg} hover:border-indigo-500`
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-500">
                            Day {day.dayNum} • {day.dateLabel}
                          </span>
                          {day.isMock && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-500 font-bold">
                              MOCK DAY
                            </span>
                          )}
                        </div>
                        <p className={`text-sm font-semibold mt-0.5 ${isDone ? 'line-through opacity-80' : ''}`}>
                          {day.title}
                        </p>
                        {friendsDone.length > 0 && (
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
                            ✓ ඉවර කළ යාළුවන්: {friendsDone.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: ERROR LOG & EXAM CHECKLIST */}
        {activeTab === 'errors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Error Log */}
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-500" /> Error Log (නැවත නැවත වන වැරදි)
                </h2>
                <p className={`text-xs ${subText}`}>
                  පේපර් කරද්දී වරදින කොටස් මෙතැන ලියා තබන්න. හැමෝටම පේන නිසා අනිත් අයටත් ඉගෙන ගන්න පුළුවන්.
                </p>
              </div>

              <form onSubmit={handleAddError} className="space-y-2.5">
                <select
                  value={errorForm.category}
                  onChange={(e) => setErrorForm({ ...errorForm, category: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  <option>IQ - සංඛ්‍යා රටා (Number Series)</option>
                  <option>IQ - කාලය, දුර හා වේගය</option>
                  <option>IQ - ප්‍රතිශත හා අනුපාත</option>
                  <option>IQ - තර්කනය (Logic)</option>
                  <option>Sinhala - සාරාංශකරණය (Précis)</option>
                  <option>Sinhala - අක්ෂර වින්‍යාසය / ව්‍යාකරණ</option>
                  <option>Sinhala - අවබෝධය (Comprehension)</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="වැරදුණු දේ සහ මතක තබා ගත යුතු ක්‍රමය..."
                    value={errorForm.note}
                    onChange={(e) => setErrorForm({ ...errorForm, note: e.target.value })}
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0"
                  >
                    එකතු කරන්න
                  </button>
                </div>
              </form>

              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {(state.errorLogs || []).map((err) => (
                  <div
                    key={err.id}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      darkMode ? 'bg-slate-900/70 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-500">{err.category}</span>
                      <div className="flex items-center gap-2">
                        <span className={subText}>
                          {err.user} • {err.date}
                        </span>
                        {err.user === currentUser && (
                          <button
                            onClick={() =>
                              persistState({
                                ...state,
                                errorLogs: state.errorLogs.filter((item) => item.id !== err.id)
                              })
                            }
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="leading-relaxed">{err.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Exam Day Checklist */}
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-emerald-500" /> විභාග දවසේ Checklist
                </h2>
                <p className={`text-xs ${subText}`}>
                  විභාග ශාලාවට යාමට පෙර අනිවාර්යයෙන්ම පරීක්ෂා කළ යුතු දේවල් ({currentUser})
                </p>
              </div>

              <div className="space-y-2.5">
                {EXAM_CHECKLIST_ITEMS.map((item) => {
                  const checked = !!state.checklist?.[currentUser]?.[item.id];
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleChecklist(item.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left text-xs sm:text-sm transition ${
                        checked
                          ? 'border-emerald-500/40 bg-emerald-500/10 line-through opacity-75'
                          : darkMode
                          ? 'border-slate-700 hover:bg-slate-700/40'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                      )}
                      <span>{item.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Score Entry Modal */}
      {selectedPaper && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-3xl border p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {selectedPaper.label} — ලකුණු ඇතුළත් කිරීම
              </h3>
              <button
                onClick={() => setSelectedPaper(null)}
                className={`text-xs px-2.5 py-1 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`}
              >
                වසන්න ✕
              </button>
            </div>

            <form onSubmit={handleSaveScore} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">ලකුණු (/50 න්)</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    required
                    placeholder="උදා: 42"
                    value={scoreForm.marks}
                    onChange={(e) => setScoreForm({ ...scoreForm, marks: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ගත වූ කාලය (විනාඩි)</label>
                  <input
                    type="number"
                    min="1"
                    max="300"
                    required
                    placeholder="උදා: 110"
                    value={scoreForm.minutes}
                    onChange={(e) => setScoreForm({ ...scoreForm, minutes: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">කළ දිනය</label>
                <input
                  type="date"
                  required
                  value={scoreForm.date}
                  onChange={(e) => setScoreForm({ ...scoreForm, date: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                    darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">වැරදි ගැන සටහනක් (Error Log එකටද එකතු වේ)</label>
                <textarea
                  rows="2"
                  placeholder="අමාරු වූ ප්‍රශ්න හෝ වැරදුණු තැන්..."
                  value={scoreForm.note}
                  onChange={(e) => setScoreForm({ ...scoreForm, note: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border outline-none ${
                    darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="p-3 rounded-xl bg-indigo-500/10 text-xs text-indigo-500 space-y-1">
                <div>• විනාඩි 120 (පැය 2) හෝ ඊට අඩු නම්: <strong>+10 Speed Bonus</strong></div>
                {selectedPaper.isMock && <div>• Saturday Mock පේපරයක් නිසා: <strong>+15 Mock Bonus</strong></div>}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow transition"
              >
                ලකුණු Save කර Leaderboard යාවත්කාලීන කරන්න
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
