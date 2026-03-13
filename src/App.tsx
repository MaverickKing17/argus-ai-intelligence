import React, { useEffect, useState } from 'react';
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
  Shield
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
import { ChatWidget } from './components/ChatWidget';
import { cn, formatCurrency } from './lib/utils';

const chartData = [
  { name: 'Jan', protected: 400000, leakage: 24000 },
  { name: 'Feb', protected: 450000, leakage: 21000 },
  { name: 'Mar', protected: 510000, leakage: 28000 },
  { name: 'Apr', protected: 490000, leakage: 22000 },
  { name: 'May', protected: 530000, leakage: 19000 },
  { name: 'Jun', protected: 480000, leakage: 25000 },
];

export default function App() {
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('Command Center');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(setData);
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const triggerNotification = (msg: string) => setNotification(msg);

  if (!data) return <div className="h-screen flex items-center justify-center font-serif text-2xl italic text-argus-gold">Initializing Argus...</div>;

  return (
    <div className="flex min-h-screen bg-argus-bg text-argus-ink">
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
          <button className="flex items-center gap-3 text-sm font-medium text-white/40 hover:text-white transition-colors w-full px-4">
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
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-argus-bg" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="text-right">
                <p className="text-sm font-bold text-white">Barry Cohen Group</p>
                <p className="text-[10px] uppercase tracking-widest text-argus-gold font-bold">Principal Partner</p>
              </div>
              <div className="w-10 h-10 bg-argus-card rounded-full overflow-hidden border-2 border-argus-gold/20">
                <img src="https://picsum.photos/seed/agent/100/100" alt="Profile" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </header>

        {activeTab === 'Command Center' ? (
          <>
            {/* Top Stats */}
            <div className="grid grid-cols-4 gap-6 mb-8">
              <StatCard 
                title="Total GCI Protected" 
                value={formatCurrency(data.gciProtected)} 
                trend="+12.4%" 
                trendUp={true} 
                icon={<ShieldCheck className="text-argus-gold" />}
              />
              <StatCard 
                title="Active Revenue Leakage" 
                value={formatCurrency(data.revenueLeakage)} 
                trend="-8.2%" 
                trendUp={false} 
                icon={<TrendingUp className="text-red-500" />}
                isNegative
              />
              <StatCard 
                title="AI-Rescued Commission" 
                value={formatCurrency(data.aiRescued)} 
                trend="+18.7%" 
                trendUp={true} 
                icon={<Zap className="text-argus-gold" />}
              />
              <StatCard 
                title="Lead Conversion Rate" 
                value={`${data.conversionRate}%`} 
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
                          <stop offset="5%" stopColor="#C5A059" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#C5A059" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#FFFFFF10" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#FFFFFF40'}} tickFormatter={(v) => `$${v/1000}k`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1A1A1A', borderRadius: '12px', border: '1px solid #FFFFFF10', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#C5A059' }}
                      />
                      <Area type="monotone" dataKey="protected" stroke="#C5A059" strokeWidth={3} fillOpacity={1} fill="url(#colorProtected)" />
                      <Area type="monotone" dataKey="leakage" stroke="#EF4444" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/5 text-white rounded-3xl p-8 flex flex-col relative overflow-hidden border border-white/5">
                <div className="relative z-10">
                  <h3 className="font-serif text-2xl font-bold mb-2">Real-Time Alerts</h3>
                  <p className="text-xs text-white/40 mb-8">3 Critical actions required</p>
                  
                  <div className="space-y-4">
                    <AlertItem 
                      type="critical" 
                      title="High-Value Lead at Risk" 
                      desc="Yorkville penthouse prospect showing declining engagement."
                      time="30m ago"
                    />
                    <AlertItem 
                      type="warning" 
                      title="Commission Leakage Detected" 
                      desc="Forest Hill transaction showing 12% GCI variance."
                      time="1h ago"
                    />
                    <AlertItem 
                      type="info" 
                      title="AI Sentiment Shift" 
                      desc="Bridle Path lead sentiment changed from HOT to WARM."
                      time="2h ago"
                    />
                  </div>
                </div>
                <div className="mt-auto relative z-10">
                  <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors border border-white/10">
                    View All Alerts
                  </button>
                </div>
                {/* Decorative element */}
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-argus-gold/10 rounded-full blur-3xl" />
              </div>
            </div>

            {/* Lead Intelligence Core */}
            <section className="bg-argus-card rounded-3xl p-8 border border-white/5 shadow-2xl mb-12">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-white">Lead Intelligence Core</h3>
                  <p className="text-xs text-white/40 italic">Deep asset profiling & sentiment analysis matrix</p>
                </div>
                <button className="flex items-center gap-2 text-sm font-bold text-argus-gold hover:underline">
                  <span>Export Intel</span>
                  <ExternalLink size={14} />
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
                    {data.leads.map((lead: any) => (
                      <tr 
                        key={lead.id} 
                        className="group hover:bg-white/10 transition-all cursor-pointer"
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
                              console.log(`Lead Intelligence Access: ${lead.name}`);
                              triggerNotification(`Accessing ${lead.name}'s Profile`);
                            }}
                            className="p-2 hover:bg-argus-gold/20 rounded-lg text-argus-gold transition-colors relative z-10"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="w-16 h-16 bg-argus-gold/10 rounded-full flex items-center justify-center mb-6">
              <Shield className="text-argus-gold" size={32} />
            </div>
            <h3 className="font-serif text-3xl font-bold mb-4 text-white">{activeTab} Protocol</h3>
            <p className="text-white/40 max-w-md italic">
              Accessing encrypted data for {activeTab}. Argus Intelligence is processing the request for the Principal Partner.
            </p>
            <div className="mt-8 flex gap-4">
              <div className="w-2 h-2 bg-argus-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-argus-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-argus-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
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

      <ChatWidget />

      {/* JSON-LD Schema for SEO */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "ARGUS Sales Closer",
          "operatingSystem": "Web",
          "applicationCategory": "BusinessApplication",
          "description": "Financial Command Centre for luxury real estate teams.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        })}
      </script>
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
          ? "bg-white/10 text-white shadow-2xl border border-white/10" 
          : "text-white/40 hover:text-white hover:bg-white/5"
      )}
    >
      <span className={cn("transition-colors", active ? "text-argus-gold" : "group-hover:text-argus-gold")}>
        {icon}
      </span>
      <span>{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 bg-argus-gold rounded-full shadow-[0_0_8px_#C5A059]" />}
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
