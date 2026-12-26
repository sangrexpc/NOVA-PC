import { useState } from 'react';
import {
  Activity, AppWindow, ArrowDownToLine, Bell, Blocks, ChevronLeft, Cpu,
  Gamepad2, HardDrive, Home, Network, Search, Settings, ShieldCheck,
  Sparkles, Wifi, Zap
} from 'lucide-react';

type Page = 'home' | 'system' | 'files' | 'downloads' | 'games' | 'network' | 'apps' | 'toolbox' | 'settings';
const nav: { id: Page; label: string; icon: typeof Home; group: string }[] = [
  { id:'home', label:'الرئيسية', icon:Home, group:'عام' },
  { id:'system', label:'مركز النظام', icon:Cpu, group:'عام' },
  { id:'files', label:'إدارة الملفات', icon:HardDrive, group:'إدارة الجهاز' },
  { id:'downloads', label:'التنزيلات', icon:ArrowDownToLine, group:'إدارة الجهاز' },
  { id:'games', label:'مركز الألعاب', icon:Gamepad2, group:'إدارة الجهاز' },
  { id:'network', label:'الشبكة', icon:Network, group:'إدارة الجهاز' },
  { id:'apps', label:'التطبيقات', icon:AppWindow, group:'الأدوات' },
  { id:'toolbox', label:'صندوق الأدوات', icon:Blocks, group:'الأدوات' },
  { id:'settings', label:'الإعدادات', icon:Settings, group:'الأدوات' },
];

function App() {
  const [page, setPage] = useState<Page>('home');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const current = nav.find(x => x.id === page)!;
  const groups = [...new Set(nav.map(x => x.group))];

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  };

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">N</div>
        <div><div className="brand-name">NOVA<span> PC</span></div><div className="brand-sub">CONTROL CENTER</div></div>
      </div>
      <div className="profile">
        <div className="avatar">NP</div>
        <div className="profile-copy"><strong>مساحة العمل</strong><small>الإصدار التجريبي 0.1</small></div>
        <span className="online-dot" />
      </div>
      <nav>
        {groups.map(group => <div className="nav-group" key={group}>
          <div className="nav-caption">{group}</div>
          {nav.filter(x => x.group === group).map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}>
              <Icon size={18}/><span>{item.label}</span>{page === item.id && <ChevronLeft size={15} className="nav-arrow"/>}
            </button>;
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom"><ShieldCheck size={17}/><span>حماية وخصوصية</span><span className="safe">محلي</span></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><span>NOVA PC</span><b>/</b><strong>{current.label}</strong></div>
        <div className="top-actions">
          <label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث في NOVA..." /></label>
          <button className="icon-btn" aria-label="الإشعارات" onClick={() => showNotice('لا توجد إشعارات جديدة')}><Bell size={18}/></button>
          <div className="user-chip">N</div>
        </div>
      </header>

      <section className="content">
        {page === 'home' ? <>
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="pulse"/> منصة التحكم الذكية</div><h1>أهلاً بك في <em>NOVA PC</em></h1><p>كل أدوات جهازك، في مكان واحد.</p></div>
            <div className="date-chip">NOVA WORKSPACE <span>•</span> WEB EDITION</div>
          </div>
          <div className="hero">
            <div className="hero-glow"/>
            <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> تحكّم بتجربتك الرقمية</div>
              <h2>جهازك. <span>تحت سيطرتك.</span></h2>
              <p>لوحة موحدة لمتابعة النظام والوصول إلى أدوات الإدارة. سيتم تفعيل وظائف الجهاز الفعلية تدريجياً عبر التكاملات المصرّح بها.</p>
              <button className="primary-btn" onClick={() => setPage('system')}>استكشف مركز النظام <ChevronLeft size={17}/></button>
            </div>
            <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><Zap size={43}/></div><span className="art-label label-a">NOVA CORE</span><span className="art-label label-b">SYSTEM ONLINE</span></div>
          </div>
          <div className="section-heading"><div><h3>نظرة عامة</h3><p>مساحات العمل الرئيسية</p></div><span className="muted-tag">PHASE 01</span></div>
          <div className="feature-grid">
            <Feature icon={<Cpu/>} title="مركز النظام" desc="معلومات النظام وأدوات المراقبة" tag="استكشاف" onClick={() => setPage('system')}/>
            <Feature icon={<HardDrive/>} title="إدارة الملفات" desc="مساحة مخصصة لأدوات الملفات" tag="قريباً" onClick={() => showNotice('إدارة الملفات تحتاج إلى تكامل محلي آمن لم يتم تنفيذه بعد.')}/>
            <Feature icon={<Gamepad2/>} title="مركز الألعاب" desc="إدارة مكتبة الألعاب" tag="استكشاف" onClick={() => setPage('games')}/>
            <Feature icon={<Network/>} title="الشبكة" desc="أدوات الاتصال والتشخيص" tag="استكشاف" onClick={() => setPage('network')}/>
          </div>
        </> : <PageContent page={page} query={query} onNotice={showNotice}/>}
        <footer><span>© 2026 NOVA PC</span><span>مصمم ليمنحك تحكماً أوضح.</span><span className="footer-status"><i/> الخدمات السحابية متاحة</span></footer>
      </section>
    </main>
    {notice && <div className="toast"><Activity size={17}/>{notice}</div>}
  </div>;
}

function Feature({icon,title,desc,tag,onClick}:{icon:React.ReactNode,title:string,desc:string,tag:string,onClick:()=>void}) {
  return <button className="feature-card" onClick={onClick}><div className="feature-top"><div className="feature-icon">{icon}</div><span>{tag}</span></div><h4>{title}</h4><p>{desc}</p><div className="feature-link">فتح القسم <ChevronLeft size={15}/></div></button>;
}

function PageContent({page,query,onNotice}:{page:Page,query:string,onNotice:(s:string)=>void}) {
  const data:Record<Page,{title:string,desc:string,icon:typeof Cpu,items:string[]}> = {
    home:{title:'الرئيسية',desc:'لوحة التحكم الرئيسية',icon:Home,items:[]},
    system:{title:'مركز النظام',desc:'نقطة موحدة لمعلومات الجهاز ومراقبته.',icon:Cpu,items:['معلومات نظام التشغيل','المعالج والذاكرة','الأقراص ومساحة التخزين','مراقبة الموارد']},
    files:{title:'إدارة الملفات',desc:'إدارة الملفات تتطلب صلاحيات محلية لا يمنحها المتصفح تلقائياً.',icon:HardDrive,items:['اختيار ملفات بموافقة المستخدم','تنزيل الملفات التي ينشئها التطبيق']},
    downloads:{title:'مركز التنزيلات',desc:'إدارة التنزيلات التي يبدأها المستخدم من المتصفح.',icon:ArrowDownToLine,items:['سجل التنزيلات داخل التطبيق','تنزيل التقارير']},
    games:{title:'مركز الألعاب',desc:'مساحة لإدارة مكتبة الألعاب والتكاملات.',icon:Gamepad2,items:['إضافة ألعاب يدوياً','روابط منصات الألعاب']},
    network:{title:'مركز الشبكة',desc:'أدوات تشخيص اتصال المتصفح والخدمات السحابية.',icon:Wifi,items:['حالة اتصال الإنترنت','زمن استجابة خدمة NOVA','تشخيص الوصول إلى API']},
    apps:{title:'إدارة التطبيقات',desc:'إدارة تطبيقات الويب والتكاملات المتصلة.',icon:AppWindow,items:['التطبيقات المتصلة','صلاحيات التكامل']},
    toolbox:{title:'صندوق الأدوات',desc:'أدوات مساعدة تعمل ضمن حدود المتصفح.',icon:Blocks,items:['إنشاء تقرير نصي','فحص اتصال الخدمة']},
    settings:{title:'الإعدادات',desc:'تفضيلات واجهة NOVA PC.',icon:Settings,items:['واجهة عربية واتجاه RTL','تفضيلات العرض','إعدادات مساحة العمل']},
  };
  const item = data[page]; const Icon = item.icon;
  const filtered = item.items.filter(x => x.includes(query.trim()));
  return <div className="page-panel">
    <div className="page-icon"><Icon size={24}/></div><div className="eyebrow">NOVA MODULE</div>
    <h1>{item.title}</h1><p className="page-description">{item.desc}</p>
    <div className="notice-box"><ShieldCheck size={19}/><span>شفافية أولاً: لن تعرض NOVA بيانات جهاز غير مقروءة فعلياً، ولن تدّعي تنفيذ عملية غير متاحة للمتصفح.</span></div>
    <h3 className="list-title">محتويات القسم</h3>
    <div className="module-list">{filtered.map((x,i)=><div className="module-row" key={x}><span className="module-number">0{i+1}</span><span>{x}</span><span className="module-state">ضمن نطاق الويب</span></div>)}</div>
    {filtered.length===0 && <p className="empty">لا توجد عناصر تطابق البحث.</p>}
    <button className="secondary-btn" onClick={() => onNotice('تم التحقق من تفاعل الواجهة بنجاح.')}>اختبار تفاعل الواجهة <Activity size={16}/></button>
  </div>;
}

export default App;
