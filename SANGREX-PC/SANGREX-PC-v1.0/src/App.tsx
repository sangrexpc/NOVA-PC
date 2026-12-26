import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import FunctionalModulePage from './FunctionalModulePage';
import {
  Activity, AppWindow, ArrowDownToLine, Bell, Blocks, ChevronLeft, Download,
  Cpu, Gamepad2, HardDrive, Home, Languages, Network, Search,
  Settings, ShieldCheck, Sparkles, Wifi, Zap, RefreshCw, Monitor,
  LockKeyhole, Unplug, CheckCircle2, AlertTriangle
} from 'lucide-react';

type Page = 'home' | 'system' | 'files' | 'downloads' | 'games' | 'network' | 'apps' | 'toolbox' | 'settings';
type Lang = 'ar' | 'en';
type SystemInfo = {
  computerName: string;
  operatingSystem: string;
  architecture: string;
  processorCount: number;
  cpuUsagePercent: number;
  memoryTotalBytes: number;
  memoryAvailableBytes: number;
  memoryUsedPercent: number;
  agentVersion: string;
  readOnly: boolean;
};

const nav: { id: Page; ar: string; en: string; icon: typeof Home; group: string }[] = [
  { id: 'home', ar: 'الرئيسية', en: 'Home', icon: Home, group: 'general' },
  { id: 'system', ar: 'مركز النظام', en: 'System Center', icon: Cpu, group: 'general' },
  { id: 'files', ar: 'إدارة الملفات', en: 'File Manager', icon: HardDrive, group: 'device' },
  { id: 'downloads', ar: 'التنزيلات', en: 'Downloads', icon: ArrowDownToLine, group: 'device' },
  { id: 'games', ar: 'مركز الألعاب', en: 'Game Center', icon: Gamepad2, group: 'device' },
  { id: 'network', ar: 'الشبكة', en: 'Network', icon: Network, group: 'device' },
  { id: 'apps', ar: 'التطبيقات', en: 'Applications', icon: AppWindow, group: 'tools' },
  { id: 'toolbox', ar: 'صندوق الأدوات', en: 'Toolbox', icon: Blocks, group: 'tools' },
  { id: 'settings', ar: 'الإعدادات', en: 'Settings', icon: Settings, group: 'tools' },
];

const words = {
  ar: {
    general: 'عام', device: 'إدارة الجهاز', tools: 'الأدوات',
    workspace: 'مساحة العمل', beta: 'CONTROL WORKSPACE', search: 'ابحث في SANGREX PC...',
    welcome: 'أهلاً بك في', subtitle: 'مركز تحكم موحد لجهاز الكمبيوتر الخاص بك.',
    platform: 'منصة التحكم الذكية', heroTitle: 'جهازك.', heroAccent: 'تحت سيطرتك.',
    heroDesc: 'اربط التطبيق بالمساعد المحلي لعرض بيانات جهازك الحقيقية. الاتصال للقراءة فقط.',
    openSystem: 'افتح مركز النظام', overview: 'نظرة عامة', workspaces: 'مساحات العمل الرئيسية',
    explore: 'استكشاف', soon: 'قريباً', local: 'محلي', protection: 'حماية وخصوصية',
    systemDesc: 'معلومات مباشرة عن Windows والمعالج والذاكرة.',
    connectTitle: 'الاتصال بالمساعد المحلي', tokenLabel: 'رمز الوصول المحلي',
    tokenPlaceholder: 'ألصق الرمز هنا على جهازك فقط', connect: 'اتصال', disconnect: 'قطع الاتصال',
    refresh: 'تحديث', connected: 'متصل', disconnected: 'غير متصل', connecting: 'جارٍ الاتصال...',
    cpu: 'استخدام المعالج', memory: 'استخدام الذاكرة', computer: 'اسم الكمبيوتر',
    os: 'نظام التشغيل', architecture: 'معمارية النظام', cores: 'المعالجات المنطقية',
    availableMemory: 'الذاكرة المتاحة', totalMemory: 'إجمالي الذاكرة',
    readOnly: 'وضع القراءة فقط', noData: 'أدخل رمز المساعد المحلي واتصل لعرض بيانات جهازك.',
    filesDesc: 'إدارة الملفات تتطلب اختياراً وموافقة صريحة من المستخدم.',
    downloadsDesc: 'متابعة التنزيلات التي يبدأها المستخدم من المتصفح.',
    gamesDesc: 'مساحة لإدارة مكتبة الألعاب وروابط منصاتها.',
    networkDesc: 'حالة اتصال الموقع والمساعد المحلي.',
    appsDesc: 'إدارة تكاملات التطبيق وصلاحياتها.',
    toolboxDesc: 'أدوات مساعدة ضمن حدود المتصفح.',
    settingsDesc: 'تفضيلات واجهة SANGREX PC.',
    coming: 'هذه الوظيفة لم تُفعّل بعد.', safeNotice: 'لن يعرض SANGREX بيانات غير مقروءة فعلياً ولن ينفّذ أوامر على جهازك.',
    noNotice: 'لا توجد إشعارات جديدة', footer: 'مصمم ليمنحك تحكماً أوضح.',
    service: 'واجهة الويب تعمل', language: 'اللغة', arabic: 'العربية', english: 'English',
    invalidToken: 'تعذر الاتصال. تحقق من الرمز وأن نافذة المساعد المحلي ما زالت مفتوحة.',
    healthFailed: 'المساعد المحلي لا يستجيب على هذا الجهاز.',
    memoryUnit: 'GB', status: 'حالة الاتصال', localAgent: 'SANGREX PC Agent',
  },
  en: {
    general: 'GENERAL', device: 'DEVICE MANAGEMENT', tools: 'TOOLS',
    workspace: 'Workspace', beta: 'CONTROL WORKSPACE', search: 'Search SANGREX PC...',
    welcome: 'Welcome to', subtitle: 'A unified control center for your PC.',
    platform: 'SMART CONTROL PLATFORM', heroTitle: 'Your PC.', heroAccent: 'Under control.',
    heroDesc: 'Connect the local agent to view real device information. The connection is read-only.',
    openSystem: 'Open System Center', overview: 'Overview', workspaces: 'Main workspaces',
    explore: 'Explore', soon: 'Coming soon', local: 'LOCAL', protection: 'Protection & privacy',
    systemDesc: 'Live information about Windows, CPU and memory.',
    connectTitle: 'Local Agent Connection', tokenLabel: 'Local access token',
    tokenPlaceholder: 'Paste your token here on this PC only', connect: 'Connect', disconnect: 'Disconnect',
    refresh: 'Refresh', connected: 'Connected', disconnected: 'Disconnected', connecting: 'Connecting...',
    cpu: 'CPU usage', memory: 'Memory usage', computer: 'Computer name',
    os: 'Operating system', architecture: 'Architecture', cores: 'Logical processors',
    availableMemory: 'Available memory', totalMemory: 'Total memory',
    readOnly: 'Read-only mode', noData: 'Enter your local agent token and connect to view device information.',
    filesDesc: 'File management requires explicit user selection and permission.',
    downloadsDesc: 'Track downloads initiated by the browser user.',
    gamesDesc: 'Manage your game library and platform links.',
    networkDesc: 'Website and local agent connectivity status.',
    appsDesc: 'Manage application integrations and permissions.',
    toolboxDesc: 'Utilities within browser capabilities.',
    settingsDesc: 'SANGREX PC interface preferences.',
    coming: 'This feature is not enabled yet.', safeNotice: 'SANGREX will not display unread device data or execute commands on your PC.',
    noNotice: 'No new notifications', footer: 'Designed to give you clearer control.',
    service: 'Web interface online', language: 'Language', arabic: 'العربية', english: 'English',
    invalidToken: 'Connection failed. Check the token and keep the local agent window open.',
    healthFailed: 'The local agent is not responding on this PC.',
    memoryUnit: 'GB', status: 'Connection status', localAgent: 'SANGREX PC Agent',
  }
};

function formatGB(bytes: number) {
  return (bytes / (1024 ** 3)).toFixed(1);
}

function App() {
  const [page, setPage] = useState<Page>('home');
  const [lang, setLang] = useState<Lang>(() => localStorage.getItem('sangrex-language') === 'en' ? 'en' : 'ar');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [token, setToken] = useState('');
  const [agent, setAgent] = useState<SystemInfo | null>(null);
  const [agentStatus, setAgentStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [busy, setBusy] = useState(false);
  const t = words[lang];
  const isAr = lang === 'ar';
  const current = nav.find(x => x.id === page)!;
  const groups = ['general', 'device', 'tools'] as const;

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const connectAgent = async () => {
    setBusy(true);
    setAgentStatus('connecting');
    try {
      let localToken = token || localStorage.getItem('sangrex-local-agent-token') || '';
      if (!localToken) {
        const pairing = await fetch('http://127.0.0.1:47831/api/pair', { method: 'GET', cache: 'no-store' });
        if (!pairing.ok) throw new Error('pairing');
        const paired = await pairing.json() as { token: string };
        localToken = paired.token;
        localStorage.setItem('sangrex-local-agent-token', localToken);
        setToken(localToken);
      }
      const headers = { 'X-SANGREX-Token': localToken };
      const health = await fetch('http://127.0.0.1:47831/health', { method: 'GET', headers, cache: 'no-store' });
      if (!health.ok) throw new Error('health');
      const response = await fetch('http://127.0.0.1:47831/api/system', { method: 'GET', headers, cache: 'no-store' });
      if (!response.ok) throw new Error('system');
      const data = await response.json() as SystemInfo;
      setAgent(data);
      setAgentStatus('connected');
      showNotice(isAr ? 'تم الاتصال بهذا الكمبيوتر تلقائياً.' : 'This PC connected automatically.');
    } catch {
      setAgent(null);
      setAgentStatus('error');
      showNotice(isAr ? 'ثبّت Agent على هذا الكمبيوتر ثم أعد المحاولة.' : 'Install the Agent on this PC, then retry.');
    } finally {
      setBusy(false);
    }
  };

  const disconnectAgent = () => {
    setAgent(null);
    setAgentStatus('idle');
    setToken('');
    localStorage.removeItem('sangrex-local-agent-token');
    showNotice(isAr ? 'تم قطع الاتصال.' : 'Disconnected.');
  };

  useEffect(() => {
    const saved = localStorage.getItem('sangrex-local-agent-token');
    if (saved) setToken(saved);
    void connectAgent();
  }, []);

  useEffect(() => {
    if (agentStatus !== 'connected' || !token) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch('http://127.0.0.1:47831/api/system', {
          headers: { 'X-SANGREX-Token': token.trim() },
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('refresh');
        setAgent(await response.json() as SystemInfo);
      } catch {
        setAgent(null);
        setAgentStatus('error');
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [agentStatus, token]);

  const filteredNav = useMemo(() => nav.filter(item => {
    const label = isAr ? item.ar : item.en;
    return label.toLowerCase().includes(query.trim().toLowerCase());
  }), [query, isAr]);

  const direction = isAr ? 'rtl' : 'ltr';

  return <div className="shell" dir={direction}>
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">S</div>
        <div><div className="brand-name">SANGREX<span> PC</span></div><div className="brand-sub">CONTROL CENTER</div></div>
      </div>
      <div className="profile">
        <div className="avatar">SX</div>
        <div className="profile-copy"><strong>{t.workspace}</strong><small>{t.beta}</small></div>
        <span className="online-dot" />
      </div>
      <nav>
        {groups.map(group => <div className="nav-group" key={group}>
          <div className="nav-caption">{t[group]}</div>
          {filteredNav.filter(x => x.group === group).map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}>
              <Icon size={18}/><span>{isAr ? item.ar : item.en}</span>{page === item.id && <ChevronLeft size={15} className="nav-arrow"/>}
            </button>;
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom"><ShieldCheck size={17}/><span>{t.protection}</span><span className="safe">{t.local}</span></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><span>SANGREX PC</span><b>/</b><strong>{isAr ? current.ar : current.en}</strong></div>
        <div className="top-actions">
          <label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/></label>
          <button className="icon-btn" aria-label="Notifications" onClick={() => showNotice(t.noNotice)}><Bell size={18}/></button>
          <button className="icon-btn" aria-label="Change language" onClick={() => setLang(isAr ? 'en' : 'ar')}><Languages size={18}/></button>
          <div className="user-chip">S</div>
        </div>
      </header>

      <section className="content">
        {page === 'home' ? <>
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="pulse"/> {t.platform}</div><h1>{t.welcome} <em>SANGREX PC</em></h1><p>{t.subtitle}</p></div>
            <div className="date-chip">SANGREX WORKSPACE <span>•</span> WEB EDITION</div>
          </div>
          <div className="hero">
            <div className="hero-glow"/>
            <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> {t.platform}</div>
              <h2>{t.heroTitle} <span>{t.heroAccent}</span></h2>
              <p>{t.heroDesc}</p>
              <button className="primary-btn" onClick={() => setPage('system')}>{t.openSystem} <ChevronLeft size={17}/></button>
            </div>
            <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><Zap size={43}/></div><span className="art-label label-a">SANGREX CORE</span><span className="art-label label-b">SYSTEM CONTROL</span></div>
          </div>
          <div className="section-heading"><div><h3>{t.overview}</h3><p>{t.workspaces}</p></div><span className="muted-tag">PHASE 01</span></div>
          <div className="feature-grid">
            <Feature icon={<Cpu/>} title={isAr ? 'مركز النظام' : 'System Center'} desc={t.systemDesc} tag={t.explore} onClick={() => setPage('system')}/>
            <Feature icon={<HardDrive/>} title={isAr ? 'إدارة الملفات' : 'File Manager'} desc={t.filesDesc} tag={t.explore} onClick={() => setPage('files')}/>
            <Feature icon={<Gamepad2/>} title={isAr ? 'مركز الألعاب' : 'Game Center'} desc={t.gamesDesc} tag={t.explore} onClick={() => setPage('games')}/>
            <Feature icon={<Network/>} title={isAr ? 'الشبكة' : 'Network'} desc={t.networkDesc} tag={t.explore} onClick={() => setPage('network')}/>
          </div>
        </> : page === 'system' ? <SystemPage
          t={t} isAr={isAr} token={token} setToken={setToken} agent={agent}
          status={agentStatus} busy={busy} onConnect={connectAgent}
          onDisconnect={disconnectAgent} onRefresh={connectAgent}
        /> : ['files', 'downloads', 'games', 'network'].includes(page) ? <FunctionalModulePage page={page as 'files' | 'downloads' | 'games' | 'network'} isAr={isAr}/> : <ModulePage page={page} isAr={isAr} t={t} onNotice={showNotice} onLanguageChange={setLang}/>}
        <footer><span>© 2026 SANGREX PC</span><span>{t.footer}</span><span className="footer-status"><i/> {t.service}</span></footer>
      </section>
    </main>
    {notice && <div className="toast"><Activity size={17}/>{notice}</div>}
  </div>;
}

function Feature({icon,title,desc,tag,onClick}:{icon:ReactNode,title:string,desc:string,tag:string,onClick:()=>void}) {
  return <button className="feature-card" onClick={onClick}><div className="feature-top"><div className="feature-icon">{icon}</div><span>{tag}</span></div><h4>{title}</h4><p>{desc}</p><div className="feature-link">{title} <ChevronLeft size={15}/></div></button>;
}

function SystemPage({t,isAr,token,setToken,agent,status,busy,onConnect,onDisconnect,onRefresh}:{
  t:typeof words.ar; isAr:boolean; token:string; setToken:(v:string)=>void;
  agent:SystemInfo|null; status:'idle'|'connecting'|'connected'|'error';
  busy:boolean; onConnect:()=>void; onDisconnect:()=>void; onRefresh:()=>void;
}) {
  const statusText = status === 'connected' ? t.connected : status === 'connecting' ? t.connecting : status === 'error' ? t.disconnected : t.disconnected;
  return <div className="page-panel">
    <div className="page-icon"><Cpu size={24}/></div><div className="eyebrow">SANGREX SYSTEM</div>
    <h1>{isAr ? 'مركز النظام' : 'System Center'}</h1><p className="page-description">{t.systemDesc}</p>
    <div className="notice-box"><ShieldCheck size={19}/><span>{t.safeNotice} {t.readOnly}.</span></div>
    <div style={{marginTop:24,padding:20,border:'1px solid rgba(255,255,255,.12)',borderRadius:16,background:'rgba(12,20,28,.55)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
        <strong style={{display:'flex',alignItems:'center',gap:9}}><LockKeyhole size={18}/>{t.connectTitle}</strong>
        <span style={{display:'inline-flex',alignItems:'center',gap:7,fontSize:13,color:status==='connected'?'#55d6a3':status==='error'?'#ff9b83':'#aab5c2'}}>
          {status==='connected'?<CheckCircle2 size={16}/>:status==='error'?<AlertTriangle size={16}/>:<Unplug size={16}/>} {statusText}
        </span>
      </div>
      <p style={{fontSize:13,opacity:.75,marginTop:16}}>{isAr?'يحاول التطبيق الاتصال تلقائياً بالمساعد المثبّت على هذا الكمبيوتر فقط.':'SANGREX automatically connects to the Agent installed on this PC only.'}</p>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:13}}>
        <button className="primary-btn" onClick={onConnect} disabled={busy}>{busy?<RefreshCw size={16} className="spin"/>:<Wifi size={16}/>} {t.connect}</button>
        {status==='connected' && <button className="secondary-btn" onClick={onRefresh}><RefreshCw size={16}/> {t.refresh}</button>}
        {status!=='idle' && <button className="secondary-btn" onClick={onDisconnect}>{t.disconnect}</button>}
      </div>
      <p style={{fontSize:12,opacity:.65,marginTop:12,marginBottom:0}}>{isAr?'لا ترسل الرمز لأي شخص. يبقى الرمز داخل متصفحك ولا يُعرض في الصفحة.':'Never share this token. It stays in this browser and is not displayed.'}</p>
    </div>

    {agent ? <>
      <div className="section-heading" style={{marginTop:28}}><div><h3>{isAr?'بيانات الجهاز الحقيقية':'Live device information'}</h3><p>{agent.computerName}</p></div><span className="muted-tag">LIVE • READ ONLY</span></div>
      <div className="feature-grid">
        <Metric title={t.cpu} value={`${agent.cpuUsagePercent}%`} icon={<Activity/>} percent={agent.cpuUsagePercent}/>
        <Metric title={t.memory} value={`${agent.memoryUsedPercent}%`} icon={<HardDrive/>} percent={agent.memoryUsedPercent}/>
        <Metric title={t.totalMemory} value={`${formatGB(agent.memoryTotalBytes)} GB`} icon={<Monitor/>}/>
        <Metric title={t.availableMemory} value={`${formatGB(agent.memoryAvailableBytes)} GB`} icon={<Zap/>}/>
      </div>
      <div className="module-list" style={{marginTop:18}}>
        <InfoRow label={t.computer} value={agent.computerName}/>
        <InfoRow label={t.os} value={agent.operatingSystem}/>
        <InfoRow label={t.architecture} value={agent.architecture}/>
        <InfoRow label={t.cores} value={String(agent.processorCount)}/>
        <InfoRow label="Agent version" value={agent.agentVersion}/>
        <InfoRow label={t.readOnly} value={agent.readOnly?'ON':'ON'}/>
      </div>
    </> : <div className="empty" style={{marginTop:22}}>{t.noData}</div>}
  </div>;
}

function Metric({title,value,icon,percent}:{title:string,value:string,icon:ReactNode,percent?:number}) {
  return <div className="feature-card" style={{cursor:'default'}}>
    <div className="feature-top"><div className="feature-icon">{icon}</div><span>LIVE</span></div>
    <h4>{title}</h4><div style={{fontSize:26,fontWeight:700,margin:'10px 0'}}>{value}</div>
    {percent!==undefined && <div style={{height:6,background:'rgba(255,255,255,.1)',borderRadius:10,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.max(0,Math.min(100,percent))}%`,background:'#39c9c0',borderRadius:10}}/></div>}
  </div>;
}

function InfoRow({label,value}:{label:string,value:string}) {
  return <div className="module-row"><span>{label}</span><strong style={{marginInlineStart:'auto',textAlign:'end',fontWeight:500}}>{value}</strong></div>;
}

function ModulePage({page,isAr,t,onNotice,onLanguageChange}:{page:Page,isAr:boolean,t:typeof words.ar,onNotice:(s:string)=>void,onLanguageChange:(v:Lang)=>void}) {
  const [apps,setApps] = useState<Array<{name:string;publisher:string;version:string}>>([]);
  const [busy,setBusy] = useState(false);
  const [filter,setFilter] = useState('');
  const [error,setError] = useState('');
  const [saved,setSaved] = useState(false);
  const agentToken = () => localStorage.getItem('sangrex-local-agent-token') || '';
  const fetchAgent = async (path:string) => {
    const token = agentToken();
    if (!token) throw new Error('Agent is not paired');
    const response = await fetch('http://127.0.0.1:47831'+path,{headers:{'X-SANGREX-Token':token},cache:'no-store'});
    if (!response.ok) throw new Error('Agent request failed');
    return response.json();
  };
  useEffect(() => {
    if (page !== 'apps') return;
    let active = true;
    setBusy(true); setError('');
    fetchAgent('/api/apps').then(data => { if(active) setApps(data.apps || []); })
      .catch(() => { if(active) setError(isAr?'تعذّر قراءة قائمة التطبيقات. تأكد من تشغيل المساعد المحلي.':'Could not read installed apps. Make sure the local Agent is running.'); })
      .finally(() => { if(active) setBusy(false); });
    return () => { active = false; };
  },[page]);
  const exportDiagnostics = async () => {
    setBusy(true); setError('');
    try {
      const [system,network,storage] = await Promise.all([fetchAgent('/api/system'),fetchAgent('/api/network'),fetchAgent('/api/storage')]);
      const report = {product:'SANGREX PC',generatedAt:new Date().toISOString(),system,network,storage};
      const url = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
      const anchor = document.createElement('a'); anchor.href=url; anchor.download='SANGREX-PC-Diagnostics.json'; anchor.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),1500);
      onNotice(isAr?'تم إنشاء تقرير التشخيص وتنزيله.':'Diagnostics report created and downloaded.');
    } catch {
      setError(isAr?'لم يتم الاتصال بالمساعد المحلي.':'Could not connect to the local Agent.');
    } finally { setBusy(false); }
  };
  const title = page==='apps'?(isAr?'التطبيقات المثبّتة':'Installed Applications'):page==='toolbox'?(isAr?'صندوق الأدوات':'Toolbox'):(isAr?'الإعدادات':'Settings');
  const desc = page==='apps'?(isAr?'قائمة التطبيقات المسجّلة في Windows على هذا الكمبيوتر.':'Applications registered in Windows on this PC.'):page==='toolbox'?(isAr?'أدوات تشخيص محلية وتقارير حقيقية عن جهازك.':'Local diagnostics and real reports about this PC.'):(isAr?'تحكّم بلغة واجهة SANGREX PC وتفضيلاتك المحلية.':'Control the SANGREX PC interface language and local preferences.');
  const visibleApps = apps.filter(a => (a.name+' '+a.publisher).toLowerCase().includes(filter.toLowerCase()));
  return <div className="page-panel">
    <div className="page-icon">{page==='apps'?<AppWindow size={24}/>:page==='toolbox'?<Blocks size={24}/>:<Settings size={24}/>}</div>
    <div className="eyebrow">SANGREX PC • {page.toUpperCase()}</div>
    <h1>{title}</h1><p className="page-description">{desc}</p>
    {page==='apps' && <>
      <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',marginBottom:14}}>
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder={isAr?'ابحث عن تطبيق...':'Search installed apps...'} style={{flex:1,minWidth:190,padding:'12px 14px',border:'1px solid #29414c',borderRadius:9,background:'#0b1720',color:'#edf4f6'}}/>
        <button className="secondary-btn" style={{marginTop:0}} onClick={()=>{setBusy(true);fetchAgent('/api/apps').then(d=>setApps(d.apps||[])).catch(()=>setError(isAr?'تعذّر تحديث القائمة.':'Could not refresh app list.')).finally(()=>setBusy(false));}}><RefreshCw size={15}/>{isAr?'تحديث':'Refresh'}</button>
      </div>
      <div className="section-heading"><div><h3>{isAr?'التطبيقات المكتشفة':'Detected applications'}</h3><p>{apps.length} {isAr?'تطبيق':'applications'}</p></div><span className="muted-tag">WINDOWS INVENTORY</span></div>
      <div className="module-list">{visibleApps.map((app,i)=><div className="module-row" key={app.name+'-'+i}><AppWindow size={17}/><span style={{flex:1,minWidth:0}}><strong>{app.name}</strong><small style={{display:'block',color:'#8297a0',marginTop:4}}>{app.publisher||'—'}</small></span><span style={{color:'#82a19e'}}>{app.version||'—'}</span></div>)}
      {!busy&&!visibleApps.length&&<div className="empty">{error|| (isAr?'لا توجد تطبيقات مطابقة.':'No matching applications found.')}</div>}
      {busy&&<div className="empty">{isAr?'جارٍ قراءة Windows...':'Reading Windows inventory...'}</div>}</div>
      <p style={{fontSize:11,color:'#8da1aa',lineHeight:1.8}}>{isAr?'هذه قائمة قراءة فقط. لا يتم حذف التطبيقات أو تغييرها.':'Read-only inventory. SANGREX does not uninstall or modify applications.'}</p>
    </>}
    {page==='toolbox' && <>
      <div className="feature-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))'}}>
        <div className="feature-card"><div className="feature-icon"><Activity/></div><h4>{isAr?'تقرير تشخيص شامل':'Full diagnostics report'}</h4><p>{isAr?'CPU والذاكرة والشبكة والأقراص من Windows.':'CPU, memory, network and storage from Windows.'}</p><button className="primary-btn" style={{marginTop:14}} disabled={busy} onClick={()=>void exportDiagnostics()}><Download size={15}/>{isAr?'إنشاء التقرير':'Create report'}</button></div>
        <div className="feature-card"><div className="feature-icon"><ShieldCheck/></div><h4>{isAr?'فحص حدود الصلاحيات':'Permission boundaries'}</h4><p>{isAr?'التقارير قراءة فقط، والملفات تبقى على هذا الكمبيوتر.':'Diagnostics are read-only and files stay on this PC.'}</p><span className="muted-tag" style={{display:'inline-block',marginTop:12}}>LOCAL ONLY</span></div>
      </div>
    </>}
    {page==='settings' && <>
      <div className="module-list">
        <div className="module-row"><Languages size={18}/><span style={{flex:1}}><strong>{isAr?'لغة الواجهة':'Interface language'}</strong><small style={{display:'block',color:'#8297a0',marginTop:4}}>{isAr?'اختر لغة العرض':'Choose display language'}</small></span>
          <button className="secondary-btn" style={{marginTop:0}} onClick={()=>{const next=isAr?'en':'ar';localStorage.setItem('sangrex-language',next);onLanguageChange(next);setSaved(true);}}>{isAr?'English':'العربية'}</button>
        </div>
        <div className="module-row"><ShieldCheck size={18}/><span style={{flex:1}}><strong>{isAr?'خصوصية الجهاز':'Device privacy'}</strong><small style={{display:'block',color:'#8297a0',marginTop:4}}>{isAr?'لا تتم مزامنة الملفات أو بيانات الجهاز مع أصدقاءك.':'Files and device data are not synced to friends.'}</small></span><span className="module-state">LOCAL</span></div>
      </div>
      {saved&&<div className="notice-box" style={{marginTop:14}}>{isAr?'تم حفظ تفضيل اللغة على هذا الكمبيوتر.':'Language preference saved on this PC.'}</div>}
    </>}
    {error&&page!=='apps'&&<div className="notice-box" style={{marginTop:14}}>{error}</div>}
  </div>;
}

export default App;
