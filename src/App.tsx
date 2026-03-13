import React, { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Map, 
  Settings, 
  LogOut, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Search,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  ExternalLink,
  Shield,
  LogIn,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  setDoc,
  getDoc
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { ChatWidget } from './components/ChatWidget';
import { cn, formatCurrency } from './lib/utils';

// --- Types ---
interface Lead {
  id: string;
  name: string;
  location: string;
  asset: string;
  sentiment: 'HOT' | 'WARM' | 'NEUTRAL' | 'COLD';
  score: number;
  time: string;
  agentUid: string;
}

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  desc: string;
  time: string;
}

interface Analytics {
  gciProtected: number;
  revenueLeakage: number;
  aiRescued: number;
  conversionRate: number;
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex flex-col items-center justify-center bg-argus-bg text-white p-8 text-center">
          <AlertTriangle className="text-red-500 mb-6" size={64} />
          <h1 className="font-serif text-3xl font-bold mb-4">System Protocol Failure</h1>
          <p className="text-white/40 mb-8 max-w-md italic">
            An unexpected error has occurred in the Argus core. Our engineers have been notified.
          </p>
          <pre className="bg-white/5 p-4 rounded-xl text-xs text-red-400 mb-8 max-w-2xl overflow-auto border border-white/10">
            {JSON.stringify(this.state.error, null, 2)}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-argus-gold text-argus-bg rounded-full font-bold hover:scale-105 transition-transform"
          >
            Reboot System
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Context ---
const FirebaseContext = createContext<{
  user: FirebaseUser | null;
  loading: boolean;
  leads: Lead[];
  alerts: Alert[];
  analytics: Analytics | null;
} | null>(null);

const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase must be used within a FirebaseProvider');
  return context;
};

const chartData = [
  { name: 'Jan', protected: 400000, leakage: 24000 },
  { name: 'Feb', protected: 450000, leakage: 21000 },
  { name: 'Mar', protected: 510000, leakage: 28000 },
  { name: 'Apr', protected: 490000, leakage: 22000 },
  { name: 'May', protected: 530000, leakage: 19000 },
  { name: 'Jun', protected: 480000, leakage: 25000 },
];

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <ArgusDashboard />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}

function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);

      if (u) {
        // Ensure user document exists
        const userRef = doc(db, 'users', u.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: u.uid,
            name: u.displayName || 'Elite Agent',
            email: u.email,
            role: 'agent',
            photoURL: u.photoURL,
            agency: 'Argus Elite Brokerage'
          });
        }

        // Real-time Leads
        const leadsQuery = query(collection(db, 'leads'), where('agentUid', '==', u.uid));
        const unsubLeads = onSnapshot(leadsQuery, (snapshot) => {
          setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead)));
        });

        // Real-time Alerts
        const alertsQuery = query(collection(db, 'alerts'), where('agentUid', '==', u.uid));
        const unsubAlerts = onSnapshot(alertsQuery, (snapshot) => {
          setAlerts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Alert)));
        });

        // Real-time Analytics
        const analyticsRef = doc(db, 'analytics', u.uid);
        const unsubAnalytics = onSnapshot(analyticsRef, (snapshot) => {
          if (snapshot.exists()) {
            setAnalytics(snapshot.data() as Analytics);
          } else {
            // Seed initial analytics if none exist
            setDoc(analyticsRef, {
              gciProtected: 2847392,
              revenueLeakage: 127450,
              aiRescued: 1924501,
              conversionRate: 34.2,
              agentUid: u.uid
            });
          }
        });

        return () => {
          unsubLeads();
          unsubAlerts();
          unsubAnalytics();
        };
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, loading, leads, alerts, analytics }}>
      {children}
    </FirebaseContext.Provider>
  );
}

function ArgusDashboard() {
  const { user, loading, leads, alerts, analytics } = useFirebase();
  const [activeTab, setActiveTab] = useState('Command Center');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const triggerNotification = (msg: string) => setNotification(msg);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-argus-bg">
      <div className="w-12 h-12 border-4 border-argus-gold/20 border-t-argus-gold rounded-full animate-spin mb-4" />
      <p className="font-serif text-xl italic text-argus-gold">Authenticating Protocol...</p>
    </div>
  );

  if (!user) return (
    <div className="h-screen flex flex-col items-center justify-center bg-argus-bg text-white p-8">
      <div className="w-20 h-20 bg-argus-gold/10 rounded-3xl flex items-center justify-center mb-8 border border-argus-gold/20 shadow-[0_0_50px_rgba(212,175,55,0.1)]">
        <Shield className="text-argus-gold" size={40} />
      </div>
      <h1 className="font-serif text-5xl font-bold mb-4 tracking-tight">ARGUS ELITE</h1>
      <p className="text-white/40 mb-12 max-w-md text-center italic leading-relaxed">
        The definitive Command Center for ultra-high-net-worth real estate brokerage. 
        Secure access required.
      </p>
      <button 
        onClick={handleLogin}
        className="flex items-center gap-3 px-10 py-4 bg-argus-gold text-argus-bg rounded-full font-bold hover:scale-105 transition-all shadow-2xl"
      >
        <LogIn size={20} />
        <span>Initialize Secure Session</span>
      </button>
      <p className="mt-12 text-[10px] uppercase tracking-[0.3em] text-white/20 font-bold">
        Encrypted End-to-End • ISO 27001 Certified
      </p>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-argus-bg text-white">
      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] bg-argus-gold text-argus-bg px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-3 border border-white/20"
          >
            <Shield size={18} />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-64 bg-argus-sidebar border-r border-white/5 flex flex-col fixed h-full z-20">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-12">
            <div className="w-8 h-8 bg-argus-gold rounded flex items-center justify-center">
              <Shield className="text-argus-bg" size={20} />
            </div>
            <h1 className="font-serif text-xl font-bold tracking-tight text-argus-gold">ARGUS</h1>
          </div>

          <nav className="space-y-1">
            <NavItem 
              icon={<LayoutDashboard size={18} />} 
              label="Command Center" 
              active={activeTab === 'Command Center'} 
              onClick={() => setActiveTab('Command Center')}
            />
            <NavItem 
              icon={<Users size={18} />} 
              label="Lead Intelligence" 
              active={activeTab === 'Lead Intelligence'} 
              onClick={() => setActiveTab('Lead Intelligence')}
            />
            <NavItem 
              icon={<Map size={18} />} 
              label="Territory Mastery" 
              active={activeTab === 'Territory Mastery'} 
              onClick={() => setActiveTab('Territory Mastery')}
            />
            <NavItem 
              icon={<TrendingUp size={18} />} 
              label="GCI Analytics" 
              active={activeTab === 'GCI Analytics'} 
              onClick={() => setActiveTab('GCI Analytics')}
            />
            <NavItem 
              icon={<Settings size={18} />} 
              label="Admin Protocol" 
              active={activeTab === 'Admin Protocol'} 
              onClick={() => setActiveTab('Admin Protocol')}
            />
          </nav>
        </div>

        <div className="mt-auto p-8 space-y-4">
          <div className="p-4 bg-white/5 rounded-xl border border-white/5">
            <p className="text-[10px] uppercase tracking-widest text-argus-gold font-bold mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-white/80">Live AI Oversight</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-sm font-medium text-white/40 hover:text-white transition-colors w-full px-4"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 pb-24">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="font-serif text-4xl font-bold mb-2 text-white">{activeTab}</h2>
            <p className="text-white/40 italic">Real-time GCI protection analytics and revenue optimization insights</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="text" 
                placeholder="Search intel..." 
                className="bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-argus-gold/20 text-white"
              />
            </div>
            <button className="relative p-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors">
              <Bell size={20} className="text-white/80" />
              {alerts.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-argus-bg" />}
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="text-right">
                <p className="text-sm font-bold text-white">{user.displayName}</p>
                <p className="text-[10px] uppercase tracking-widest text-argus-gold font-bold">Principal Partner</p>
              </div>
              <div className="w-10 h-10 bg-argus-card rounded-full overflow-hidden border-2 border-argus-gold/20">
                <img src={user.photoURL || "https://picsum.photos/seed/agent/100/100"} alt="Profile" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </header>

        {activeTab === 'Command Center' && (
          <>
            {/* Top Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
              <StatCard 
                title="Total GCI Protected" 
                value={formatCurrency(analytics?.gciProtected || 0)} 
                trend="+12.4%" 
                trendUp={true} 
                icon={<ShieldCheck className="text-argus-gold" />}
              />
              <StatCard 
                title="Active Revenue Leakage" 
                value={formatCurrency(analytics?.revenueLeakage || 0)} 
                trend="-8.2%" 
                trendUp={false} 
                icon={<TrendingUp className="text-red-500" />}
                isNegative
              />
              <StatCard 
                title="AI-Rescued Commission" 
                value={formatCurrency(analytics?.aiRescued || 0)} 
                trend="+18.7%" 
                trendUp={true} 
                icon={<Zap className="text-argus-gold" />}
              />
              <StatCard 
                title="Lead Conversion Rate" 
                value={`${analytics?.conversionRate || 0}%`} 
                trend="+5.3%" 
                trendUp={true} 
                icon={<Users className="text-argus-gold" />}
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-3 gap-8 mb-12">
              <div className="col-span-2 bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white">GCI Velocity & Leakage Trends</h3>
                    <p className="text-xs text-white/40">Real-time commission protection analytics</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-1.5 bg-argus-gold text-argus-bg rounded-full text-xs font-bold">Combined</button>
                    <button className="px-4 py-1.5 bg-white/5 text-white rounded-full text-xs font-bold border border-white/10">Line</button>
                  </div>
                </div>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorProtected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#FFFFFF10" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} tickFormatter={(v) => `$${v/1000}k`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1C1C21', borderRadius: '12px', border: '1px solid #FFFFFF10', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#D4AF37' }}
                      />
                      <Area type="monotone" dataKey="protected" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorProtected)" />
                      <Area type="monotone" dataKey="leakage" stroke="#EF4444" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-argus-card rounded-3xl p-8 flex flex-col relative overflow-hidden border border-white/5 shadow-2xl">
                <div className="relative z-10">
                  <h3 className="font-serif text-2xl font-bold mb-2">Real-Time Alerts</h3>
                  <p className="text-xs text-white/40 mb-8">{alerts.length} Critical actions required</p>
                  
                  <div className="space-y-4">
                    {alerts.length > 0 ? alerts.map(alert => (
                      <AlertItem 
                        key={alert.id}
                        type={alert.type} 
                        title={alert.title} 
                        desc={alert.desc}
                        time={alert.time}
                      />
                    )) : (
                      <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/5 italic text-white/20 text-sm">
                        No active GCI threats detected.
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-auto relative z-10 pt-8">
                  <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold transition-colors border border-white/10">
                    View All Alerts
                  </button>
                </div>
                {/* Decorative element */}
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-argus-gold/5 rounded-full blur-3xl" />
              </div>
            </div>

            {/* Lead Intelligence Core Preview */}
            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl mb-12">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-white">Lead Intelligence Core</h3>
                  <p className="text-xs text-white/40 italic">Deep asset profiling & sentiment analysis matrix</p>
                </div>
                <button 
                  onClick={() => setActiveTab('Lead Intelligence')}
                  className="flex items-center gap-2 text-sm font-bold text-argus-gold hover:underline"
                >
                  <span>View Full Intel</span>
                  <ChevronRight size={14} />
                </button>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-white/10">
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Identity</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Asset Class</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Sentiment</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Qualified Score</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Temporal</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.length > 0 ? leads.slice(0, 4).map((lead) => (
                      <tr 
                        key={lead.id} 
                        className="group hover:bg-white/5 transition-all cursor-pointer"
                        onClick={() => triggerNotification(`Profiling ${lead.name}...`)}
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-argus-gold">
                              {lead.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-white">{lead.name}</p>
                              <p className="text-[10px] text-white/30">{lead.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-sm font-medium text-white/80">{lead.asset}</td>
                        <td className="py-4">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase",
                            lead.sentiment === 'HOT' ? "bg-red-500/20 text-red-400" :
                            lead.sentiment === 'WARM' ? "bg-orange-500/20 text-orange-400" :
                            lead.sentiment === 'NEUTRAL' ? "bg-blue-500/20 text-blue-400" :
                            "bg-white/10 text-white/40"
                          )}>
                            {lead.sentiment}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2 max-w-[120px]">
                            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-argus-gold rounded-full" 
                                style={{ width: `${lead.score}%` }} 
                              />
                            </div>
                            <span className="text-xs font-bold text-white/60">{lead.score}%</span>
                          </div>
                        </td>
                        <td className="py-4 text-xs text-white/30">{lead.time}</td>
                        <td className="py-4 text-right">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerNotification(`Accessing ${lead.name}'s Profile`);
                            }}
                            className="p-2 hover:bg-argus-gold/20 rounded-lg text-argus-gold transition-colors relative z-10"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center italic text-white/20 text-sm">
                          No lead intelligence data available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === 'Lead Intelligence' && (
          <div className="space-y-8">
            <div className="grid grid-cols-3 gap-6">
              <StatCard title="Total Leads" value={leads.length} trend="+14%" trendUp={true} icon={<Users className="text-argus-gold" />} />
              <StatCard title="Hot Prospects" value={leads.filter(l => l.sentiment === 'HOT').length} trend="+22%" trendUp={true} icon={<Zap className="text-red-500" />} />
              <StatCard title="Avg. Qualification" value="84%" trend="+2%" trendUp={true} icon={<ShieldCheck className="text-argus-gold" />} />
            </div>

            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-serif text-2xl font-bold text-white">Full Intelligence Matrix</h3>
                <div className="flex gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={14} />
                    <input type="text" placeholder="Filter leads..." className="bg-white/5 border border-white/10 rounded-full pl-8 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-argus-gold/20 text-white" />
                  </div>
                  <button className="px-4 py-1.5 bg-white/5 text-white rounded-full text-xs font-bold border border-white/10">Filter</button>
                </div>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-white/10">
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Identity</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Asset Class</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Sentiment</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Qualified Score</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Temporal</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-white/30 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="group hover:bg-white/5 transition-all cursor-pointer">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-argus-gold">
                              {lead.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-white">{lead.name}</p>
                              <p className="text-[10px] text-white/30">{lead.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-sm font-medium text-white/80">{lead.asset}</td>
                        <td className="py-4">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase",
                            lead.sentiment === 'HOT' ? "bg-red-500/20 text-red-400" :
                            lead.sentiment === 'WARM' ? "bg-orange-500/20 text-orange-400" :
                            lead.sentiment === 'NEUTRAL' ? "bg-blue-500/20 text-blue-400" :
                            "bg-white/10 text-white/40"
                          )}>
                            {lead.sentiment}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2 max-w-[120px]">
                            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-argus-gold rounded-full" style={{ width: `${lead.score}%` }} />
                            </div>
                            <span className="text-xs font-bold text-white/60">{lead.score}%</span>
                          </div>
                        </td>
                        <td className="py-4 text-xs text-white/30">{lead.time}</td>
                        <td className="py-4 text-right">
                          <button className="p-2 hover:bg-argus-gold/20 rounded-lg text-argus-gold transition-colors">
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'Territory Mastery' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-8">
              <div className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
                <h3 className="font-serif text-2xl font-bold text-white mb-6">Market Enclave Dominance</h3>
                <div className="space-y-6">
                  {[
                    { name: 'Yorkville', share: 42, volume: '$124M', trend: '+8%' },
                    { name: 'Bridle Path', share: 28, volume: '$89M', trend: '+12%' },
                    { name: 'Forest Hill', share: 35, volume: '$102M', trend: '+4%' },
                    { name: 'The Annex', share: 15, volume: '$45M', trend: '-2%' },
                  ].map((enclave) => (
                    <div key={enclave.name} className="group cursor-pointer">
                      <div className="flex justify-between items-end mb-2">
                        <div>
                          <p className="text-sm font-bold text-white group-hover:text-argus-gold transition-colors">{enclave.name}</p>
                          <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">{enclave.volume} Volume</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-400">{enclave.trend}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-argus-gold rounded-full" style={{ width: `${enclave.share}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-argus-gold/10 rounded-full flex items-center justify-center mb-6">
                  <Map className="text-argus-gold" size={40} />
                </div>
                <h4 className="font-serif text-xl font-bold text-white mb-2">Interactive Territory Matrix</h4>
                <p className="text-xs text-white/40 max-w-xs italic mb-8">
                  Argus Intelligence is mapping real-time asset movements across Toronto's luxury enclaves.
                </p>
                <button className="px-8 py-3 bg-argus-gold text-argus-bg rounded-full font-bold text-sm hover:scale-105 transition-transform">
                  Initialize 3D Mapping
                </button>
              </div>
            </div>

            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
              <h3 className="font-serif text-2xl font-bold text-white mb-8">Asset Class Velocity</h3>
              <div className="grid grid-cols-4 gap-6">
                {[
                  { label: 'Penthouses', value: 'High', color: 'text-red-400' },
                  { label: 'Estate Lots', value: 'Steady', color: 'text-emerald-400' },
                  { label: 'Commercial', value: 'Moderate', color: 'text-blue-400' },
                  { label: 'Heritage', value: 'Rare', color: 'text-argus-gold' },
                ].map(item => (
                  <div key={item.label} className="p-6 bg-white/5 rounded-2xl border border-white/5 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-2">{item.label}</p>
                    <p className={cn("text-lg font-bold", item.color)}>{item.value}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'GCI Analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-3 gap-6">
              <div className="col-span-2 bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
                <h3 className="font-serif text-2xl font-bold text-white mb-8">Revenue Optimization Matrix</h3>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#FFFFFF10" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} />
                      <Tooltip contentStyle={{ backgroundColor: '#1C1C21', borderRadius: '12px', border: '1px solid #FFFFFF10' }} />
                      <Area type="monotone" dataKey="protected" stroke="#D4AF37" strokeWidth={3} fill="#D4AF3720" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
                  <p className="text-[10px] uppercase tracking-widest text-argus-gold font-bold mb-2">Projected GCI (Q2)</p>
                  <p className="font-serif text-4xl font-bold text-white">$4.2M</p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400 font-bold">
                    <ArrowUpRight size={14} />
                    <span>+18.5% from Q1</span>
                  </div>
                </div>
                <div className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
                  <p className="text-[10px] uppercase tracking-widest text-red-400 font-bold mb-2">Leakage Risk</p>
                  <p className="font-serif text-4xl font-bold text-white">$127k</p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-red-400 font-bold">
                    <ArrowDownRight size={14} />
                    <span>-4.2% improvement</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Admin Protocol' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
              <h3 className="font-serif text-2xl font-bold text-white mb-8">Principal Partner Profile</h3>
              <div className="flex items-center gap-8 mb-12">
                <div className="w-32 h-32 bg-argus-gold/10 rounded-full border-4 border-argus-gold/20 overflow-hidden">
                  <img src={user.photoURL || ""} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-bold text-white">{user.displayName}</h4>
                  <p className="text-argus-gold font-bold uppercase tracking-widest text-xs">Principal Partner • Argus Elite</p>
                  <p className="text-white/40 text-sm">{user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Security Clearance</p>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-sm font-medium">Level 5 (Omniscient)</span>
                    <ShieldCheck className="text-emerald-500" size={18} />
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">System Access</p>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-sm font-medium">Full Protocol Override</span>
                    <Zap className="text-argus-gold" size={18} />
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl">
              <h3 className="font-serif text-2xl font-bold text-white mb-8">System Governance</h3>
              <div className="space-y-4">
                {[
                  { label: 'AI Oversight Sensitivity', value: 'Maximum' },
                  { label: 'Data Encryption Protocol', value: 'Quantum-Safe' },
                  { label: 'Lead Intercept Speed', value: '< 200ms' },
                  { label: 'Privacy Compliance', value: 'PIPEDA / Law 25' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
                    <span className="text-sm text-white/60">{item.label}</span>
                    <span className="text-sm font-bold text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-24 pt-12 border-t border-white/5">
          <div className="grid grid-cols-4 gap-12 mb-12">
            <div className="col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-6 bg-argus-gold rounded flex items-center justify-center">
                  <Shield className="text-argus-bg" size={14} />
                </div>
                <h4 className="font-serif text-lg font-bold text-white">ARGUS Elite</h4>
              </div>
              <p className="text-xs text-white/40 leading-relaxed mb-6">
                The standard of technological excellence for Toronto's multi-million dollar closers. 
                Intercepting missed calls, qualifying sentiment, and maximizing GCI with Zero Friction.
              </p>
              <p className="text-[10px] font-bold text-white/20">© 2026 ARGUS ELITE. TECHNOLOGY FOR THE TOP 1%.</p>
            </div>
            
            <div>
              <h5 className="text-[10px] uppercase tracking-widest text-argus-gold font-bold mb-6">Enclaves</h5>
              <ul className="space-y-3 text-xs font-medium text-white/40">
                <li onClick={() => triggerNotification('Accessing Yorkville Secure Enclave...')} className="hover:text-argus-gold cursor-pointer transition-colors">Yorkville Core</li>
                <li onClick={() => triggerNotification('Accessing Bridle Path Secure Enclave...')} className="hover:text-argus-gold cursor-pointer transition-colors">The Bridle Path</li>
                <li onClick={() => triggerNotification('Accessing Forest Hill Secure Enclave...')} className="hover:text-argus-gold cursor-pointer transition-colors">Forest Hill South</li>
                <li onClick={() => triggerNotification('Accessing The Annex Secure Enclave...')} className="hover:text-argus-gold cursor-pointer transition-colors">The Annex</li>
              </ul>
            </div>

            <div>
              <h5 className="text-[10px] uppercase tracking-widest text-argus-gold font-bold mb-6">Governance</h5>
              <ul className="space-y-3 text-xs font-medium text-white/40">
                <li onClick={() => triggerNotification('Loading Privacy Protocols...')} className="hover:text-argus-gold cursor-pointer transition-colors">Privacy Policy (PIPEDA/Law 25)</li>
                <li onClick={() => triggerNotification('Loading Terms of Engagement...')} className="hover:text-argus-gold cursor-pointer transition-colors">Terms of Engagement</li>
                <li onClick={() => triggerNotification('Loading Transparency Report...')} className="hover:text-argus-gold cursor-pointer transition-colors">AI Transparency Report</li>
                <li onClick={() => triggerNotification('Loading Accessibility Statement...')} className="hover:text-argus-gold cursor-pointer transition-colors">Accessibility Statement</li>
              </ul>
            </div>

            <div>
              <h5 className="text-[10px] uppercase tracking-widest text-argus-gold font-bold mb-6">Ecosystem</h5>
              <ul className="space-y-3 text-xs font-medium text-white/40">
                <li onClick={() => triggerNotification('Loading Security Whitepaper...')} className="hover:text-argus-gold cursor-pointer transition-colors">Security Whitepaper</li>
                <li onClick={() => triggerNotification('Loading System Status...')} className="hover:text-argus-gold cursor-pointer transition-colors">Status Page</li>
                <li onClick={() => triggerNotification('Loading DMCA Protocols...')} className="hover:text-argus-gold cursor-pointer transition-colors">DMCA</li>
                <li onClick={() => triggerNotification('Loading Cookie Policy...')} className="hover:text-argus-gold cursor-pointer transition-colors">Cookie Policy</li>
              </ul>
            </div>
          </div>
          
          <div className="flex justify-between items-center py-6 border-t border-white/5">
            <div className="flex gap-8">
              <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500/60">
                <ShieldCheck size={12} />
                <span>PCI-DSS LEVEL 1</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-blue-500/60">
                <ShieldCheck size={12} />
                <span>ISO 27001 CERTIFIED</span>
              </div>
            </div>
            <div className="text-[10px] font-bold text-white/20">
              ENCRYPTED END-TO-END VIA ARGUS QUANTUM PROTOCOL
            </div>
          </div>
        </footer>
      </main>

      <ChatWidget user={user} />
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all group",
        active 
          ? "bg-white/5 text-white shadow-2xl border border-white/10" 
          : "text-white/40 hover:text-white hover:bg-white/5"
      )}
    >
      <span className={cn("transition-colors", active ? "text-argus-gold" : "group-hover:text-argus-gold")}>
        {icon}
      </span>
      <span>{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 bg-argus-gold rounded-full shadow-[0_0_8px_#D4AF37]" />}
    </button>
  );
}

function StatCard({ title, value, trend, trendUp, icon, isNegative = false }: any) {
  return (
    <div className="bg-argus-card rounded-3xl p-6 border border-white/5 shadow-2xl hover:border-white/10 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-white/5 rounded-xl group-hover:bg-white/10 transition-colors">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold",
          trendUp ? "text-emerald-400" : "text-red-400"
        )}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{trend}</span>
        </div>
      </div>
      <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-1">{title}</p>
      <p className="font-serif text-2xl font-bold text-white">{value}</p>
      <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: '70%' }}
          className={cn("h-full", isNegative ? "bg-red-500" : "bg-argus-gold")}
        />
      </div>
    </div>
  );
}

function AlertItem({ type, title, desc, time }: any) {
  return (
    <div className={cn("p-4 rounded-2xl border-l-4 bg-white/5 border-white/10 hover:bg-white/10 transition-all cursor-pointer group border-l-argus-gold")}>
      <div className="flex justify-between items-start mb-1">
        <h4 className="text-sm font-bold text-white group-hover:text-argus-gold transition-colors">{title}</h4>
        <span className="text-[10px] text-white/20">{time}</span>
      </div>
      <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
      <div className="mt-3 flex justify-end">
        <button className="text-[10px] font-bold uppercase tracking-widest text-argus-gold hover:underline">
          Action Required
        </button>
      </div>
    </div>
  );
}
