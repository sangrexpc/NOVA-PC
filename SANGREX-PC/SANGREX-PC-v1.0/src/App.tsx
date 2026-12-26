
import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AppWindow, ArrowDownToLine, Bell, Blocks, ChevronLeft,
  ChevronRight, Cpu, Gamepad2, HardDrive, Home, Languages, Menu, Network,
  Search, Settings, ShieldCheck, Sparkles, Command, Monitor, Gauge
} from 'lucide-react';

type Page = 'home' | 'system' | 'files' | 'downloads' | 'games' | 'network' | 'apps' | 'toolbox' | 'settings';
type Lang = 'ar' | 'en';
type PageContent = [string, string, string[]];

type Translation = {
  navGroups: string[];
  nav: Record<Page, string>;
  workspace: string;
  edition: string;
  search: string;
  online: string;
  eyebrow: string;
  welcome: string;
  subtitle: string;
  heroTag: string;
  heroTitleA: string;
  heroTitleB: string;
  heroDesc: string;
  explore: string;
  overview: string;
  overviewSub: string;
  cards: string[][];
  open: string;
  available: string;
  soon: string;
  module: string;
  contents: string;
  webNotice: string;
  test: string;
  tested: string;
  noResults: string;
  settingsTitle: string;
  settingsDesc: string;
  language: string;
  languageDesc: string;
  appearance: string;
  dark: string;
  version: string;
  status: string;
  secure: string;
  footer: string;
  all: string;
  notifications: string;
  pages: Record<Exclude<Page, 'home'>, PageContent>;
};

const copy: Record<Lang, Translation> = {
  ar: {
    navGroups: ['الرئيسية', 'إدارة الجهاز', 'الأدوات'],
    nav: {
      home: 'الرئيسية', system: 'مركز النظام', files: 'إدارة الملفات',
      downloads: 'التنزيلات', games: 'مركز الألعاب', network: 'الشبكة',
      apps: 'التطبيقات', toolbox: 'صندوق الأدوات', settings: 'الإعدادات'
    },
    workspace: 'مساحة العمل',
    edition: 'الإصدار 1.0 · معاينة',
    search: 'ابحث في SANGREX...',
    online: 'الخدمات السحابية متاحة',
    eyebrow: 'مركز التحكم الشخصي',
    welcome: 'مرحباً بك في',
    subtitle: 'كل ما تحتاجه لإدارة تجربتك الرقمية، في مساحة واحدة.',
    heroTag: 'مصمم لأداء أفضل',
    heroTitleA: 'تحكّم كامل.',
    heroTitleB: 'رؤية أوضح.',
    heroDesc: 'واجهة موحدة لأدوات النظام والألعاب والملفات والاتصال. ابدأ من لوحة تحكم واحدة، بتجربة مصممة لتكون سريعة وواضحة.',
    explore: 'استكشف مركز النظام',
    overview: 'مساحاتك الرئيسية',
    overviewSub: 'انتقل مباشرة إلى الأدوات التي تستخدمها',
    cards: [
      ['مركز النظام', 'نظرة منظمة على معلومات الجهاز وأدوات المتابعة.'],
      ['إدارة الملفات', 'مساحة للملفات والتنزيلات التي تختارها.'],
      ['مركز الألعاب', 'اجمع روابط ومنصات ألعابك في مكان واحد.'],
      ['الشبكة', 'أدوات فحص الاتصال والخدمات.']
    ],
    open: 'فتح القسم',
    available: 'جاهز للاستكشاف',
    soon: 'قريباً',
    module: 'وحدة SANGREX',
    contents: 'محتويات القسم',
    webNotice: 'تعمل هذه النسخة ضمن المتصفح. الوصول المباشر إلى ملفات Windows أو مكونات الجهاز يحتاج إلى تطبيق محلي وصلاحيات واضحة.',
    test: 'اختبار الواجهة',
    tested: 'الواجهة تعمل بشكل سليم.',
    noResults: 'لا توجد نتائج مطابقة.',
    settingsTitle: 'الإعدادات',
    settingsDesc: 'خصص طريقة عرض SANGREX PC.',
    language: 'لغة الواجهة',
    languageDesc: 'اختر اللغة التي تفضلها. سيتم حفظ اختيارك على هذا المتصفح.',
    appearance: 'المظهر',
    dark: 'داكن',
    version: 'إصدار المنصة',
    status: 'النظام متصل',
    secure: 'خصوصيتك أولاً',
    footer: 'مصمم ليمنحك تحكماً أوضح.',
    all: 'الكل',
    notifications: 'لا توجد إشعارات جديدة',
    pages: {
      system: ['مركز النظام', 'نظرة منظمة على حالة النظام ومعلومات الجهاز.', ['ملخص الجهاز', 'معلومات المتصفح', 'حالة الاتصال', 'أدوات المتابعة']],
      files: ['إدارة الملفات', 'اختر الملفات التي تريد استخدامها داخل المتصفح.', ['اختيار ملفات بموافقتك', 'معاينة الملفات المدعومة', 'تنزيل الملفات التي ينشئها التطبيق']],
      downloads: ['مركز التنزيلات', 'تابع الملفات التي تنشئها أو تنزلها من هذه المنصة.', ['تصدير التقارير', 'تنزيل الملفات الناتجة', 'سجل التنزيلات داخل المنصة']],
      games: ['مركز الألعاب', 'مساحة منظمة للوصول إلى مكتبة ألعابك وروابطها.', ['إضافة روابط الألعاب', 'تنظيم منصات اللعب', 'قائمة الألعاب المفضلة']],
      network: ['مركز الشبكة', 'أدوات مبسطة للتحقق من اتصال المتصفح بالخدمات.', ['حالة اتصال الإنترنت', 'فحص استجابة المنصة', 'معلومات الاتصال']],
      apps: ['التطبيقات', 'مساحة للتطبيقات والخدمات التي تستخدمها.', ['التطبيقات المتصلة', 'اختصارات الويب', 'إدارة التكاملات']],
      toolbox: ['صندوق الأدوات', 'مجموعة أدوات خفيفة للاستخدام اليومي.', ['إنشاء تقرير', 'فحص الواجهة', 'أدوات مساعدة']],
      settings: ['الإعدادات', 'خصص تجربة SANGREX PC حسب تفضيلاتك.', ['لغة الواجهة', 'المظهر', 'إعدادات مساحة العمل']]
    }
  },
  en: {
    navGroups: ['Workspace', 'Device management', 'Tools'],
    nav: {
      home: 'Home', system: 'System Center', files: 'File Manager',
      downloads: 'Downloads', games: 'Game Center', network: 'Network',
      apps: 'Applications', toolbox: 'Toolbox', settings: 'Settings'
    },
    workspace: 'Workspace',
    edition: 'Version 1.0 · Preview',
    search: 'Search SANGREX...',
    online: 'Cloud services available',
    eyebrow: 'PERSONAL CONTROL CENTER',
    welcome: 'Welcome to',
    subtitle: 'Everything you need to manage your digital experience, in one place.',
    heroTag: 'BUILT FOR A BETTER FLOW',
    heroTitleA: 'Take control.',
    heroTitleB: 'See more clearly.',
    heroDesc: 'A unified space for system tools, games, files and connectivity. Start from one dashboard, with an experience designed to feel fast and clear.',
    explore: 'Explore System Center',
    overview: 'Your workspaces',
    overviewSub: 'Jump straight into the tools you use',
    cards: [
      ['System Center', 'A clear overview of device information and monitoring tools.'],
      ['File Manager', 'A space for files and downloads you choose.'],
      ['Game Center', 'Bring your game platforms and links together.'],
      ['Network', 'Connection and service diagnostic tools.']
    ],
    open: 'Open section',
    available: 'READY TO EXPLORE',
    soon: 'COMING SOON',
    module: 'SANGREX MODULE',
    contents: 'IN THIS SECTION',
    webNotice: 'This edition runs in your browser. Direct access to Windows files or hardware requires a local app and explicit permissions.',
    test: 'Test interface',
    tested: 'The interface is responding correctly.',
    noResults: 'No matching items found.',
    settingsTitle: 'Settings',
    settingsDesc: 'Customize your SANGREX PC experience.',
    language: 'Interface language',
    languageDesc: 'Choose your preferred language. Your choice is saved in this browser.',
    appearance: 'Appearance',
    dark: 'Dark',
    version: 'Platform version',
    status: 'SYSTEM ONLINE',
    secure: 'Privacy first',
    footer: 'Designed to give you a clearer sense of control.',
    all: 'ALL',
    notifications: 'You are all caught up.',
    pages: {
      system: ['System Center', 'A clear overview of system status and device information.', ['Device overview', 'Browser information', 'Connection status', 'Monitoring tools']],
      files: ['File Manager', 'Choose the files you want to use in your browser.', ['Select files with your permission', 'Preview supported files', 'Download files created by the app']],
      downloads: ['Download Center', 'Track files you create or download from this platform.', ['Export reports', 'Download generated files', 'In-app download history']],
      games: ['Game Center', 'A curated space for your game library and links.', ['Add game links', 'Organize gaming platforms', 'Favorite games']],
      network: ['Network Center', 'Simple tools to check browser connectivity to services.', ['Internet connection status', 'Platform response check', 'Connection information']],
      apps: ['Applications', 'A space for the apps and services you use.', ['Connected applications', 'Web shortcuts', 'Manage integrations']],
      toolbox: ['Toolbox', 'A lightweight set of everyday utilities.', ['Create a report', 'Test the interface', 'Helpful utilities']],
      settings: ['Settings', 'Customize your SANGREX PC experience.', ['Interface language', 'Appearance', 'Workspace settings']]
    }
  }
};

const navItems = [
  { id: 'home' as Page, icon: Home, group: 0 },
  { id: 'system' as Page, icon: Cpu, group: 0 },
  { id: 'files' as Page, icon: HardDrive, group: 1 },
  { id: 'downloads' as Page, icon: ArrowDownToLine, group: 1 },
  { id: 'games' as Page, icon: Gamepad2, group: 1 },
  { id: 'network' as Page, icon: Network, group: 1 },
  { id: 'apps' as Page, icon: AppWindow, group: 2 },
  { id: 'toolbox' as Page, icon: Blocks, group: 2 },
  { id: 'settings' as Page, icon: Settings, group: 2 }
];

function App() {
  const [page, setPage] = useState<Page>('home');
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('sangrex-language');
    return saved === 'en' ? 'en' : 'ar';
  });
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);

  const t = copy[lang];
  const rtl = lang === 'ar';
  const current = t.nav[page];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    localStorage.setItem('sangrex-language', lang);
  }, [lang, rtl]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const groups = useMemo(() => [0, 1, 2].map(g => navItems.filter(n => n.group === g)), []);

  const navigate = (p: Page) => {
    setPage(p);
    setMobileNav(false);
    setQuery('');
  };

  return (
    <div className={`app-shell ${rtl ? 'rtl' : 'ltr'}`}>
      {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}

      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-symbol" aria-label="SANGREX emblem"><span /><i /><b /></div>
          <div className="brand-words"><strong>SANGREX<span> PC</span></strong><small>CONTROL STATION</small></div>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>×</button>
        </div>

        <div className="workspace-card">
          <div className="workspace-avatar"><Command size={18} /></div>
          <div className="workspace-copy"><strong>{t.workspace}</strong><small>{t.edition}</small></div>
          <span className="live-indicator" />
        </div>

        <nav className="side-nav">
          {groups.map((items, idx) => (
            <div className="nav-group" key={idx}>
              <div className="nav-caption">{t.navGroups[idx]}</div>
              {items.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.id} className={`nav-link ${page === item.id ? 'selected' : ''}`} onClick={() => navigate(item.id)}>
                    <Icon size={18} />
                    <span>{t.nav[item.id]}</span>
                    {page === item.id && <span className="selected-mark" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-mark"><ShieldCheck size={16} /></div>
          <div><strong>{t.secure}</strong><small> SANGREX PC</small></div>
          <span className="security-dot" />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div className="crumb"><span>SANGREX PC</span><i>/</i><strong>{current}</strong></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} />
              <kbd>⌘ K</kbd>
            </label>
            <button className="top-icon" aria-label="Notifications" onClick={() => setNotice(t.notifications)}><Bell size={18} /><i /></button>
            <div className="user-monogram">S</div>
          </div>
        </header>

        <div className="page-wrap">
          {page === 'home' ? (
            <>
              <section className="welcome-block">
                <div>
                  <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
                  <h1>{t.welcome} <em>SANGREX PC</em></h1>
                  <p>{t.subtitle}</p>
                </div>
                <div className="edition-pill"><span /> DESKTOP EXPERIENCE <b>01</b></div>
              </section>

              <section className="hero-panel">
                <div className="hero-noise" />
                <div className="hero-content">
                  <div className="hero-label"><Sparkles size={14} />{t.heroTag}</div>
                  <h2>{t.heroTitleA}<br /><span>{t.heroTitleB}</span></h2>
                  <p>{t.heroDesc}</p>
                  <button className="primary-action" onClick={() => navigate('system')}>
                    {t.explore}{rtl ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
                  </button>
                </div>
                <div className="hero-emblem">
                  <div className="emblem-ring ring-one" />
                  <div className="emblem-ring ring-two" />
                  <div className="emblem-diamond"><div className="mini-mark"><span /><i /><b /></div></div>
                  <div className="emblem-orbit orbit-one" />
                  <div className="emblem-orbit orbit-two" />
                  <div className="emblem-caption">SANGREX <span>CORE</span></div>
                  <div className="emblem-status"><i />{t.status}</div>
                </div>
                <div className="hero-index">SX / 001</div>
              </section>

              <section className="section-head">
                <div><span className="section-kicker">WORKSPACE</span><h3>{t.overview}</h3><p>{t.overviewSub}</p></div>
                <span className="section-count">04 <i>/ 09</i></span>
              </section>

              <div className="workspace-grid">
                {(['system', 'files', 'games', 'network'] as Page[]).map((id, i) => {
                  const Icon = navItems.find(n => n.id === id)!.icon;
                  const card = t.cards[i];
                  return (
                    <button className="workspace-tile" key={id} onClick={() => id === 'files' ? setNotice(t.webNotice) : navigate(id)}>
                      <div className="tile-top">
                        <span className="tile-icon"><Icon size={20} /></span>
                        <span className={`tile-status ${id === 'files' ? 'muted' : ''}`}>{id === 'files' ? t.soon : t.available}</span>
                      </div>
                      <h4>{card[0]}</h4>
                      <p>{card[1]}</p>
                      <div className="tile-bottom">
                        <span>{t.open}</span>{rtl ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                      </div>
                      <span className="tile-number">0{i + 1}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : page === 'settings' ? (
            <SettingsPage t={t} lang={lang} onLang={setLang} />
          ) : (
            <ModulePage page={page} t={t} query={query} onNotice={setNotice} />
          )}

          <footer className="app-footer">
            <span>© 2026 SANGREX PC</span>
            <span>{t.footer}</span>
            <span className="footer-live"><i />{t.online}</span>
          </footer>
        </div>
      </main>

      {notice && <div className="toast"><Activity size={17} /><span>{notice}</span></div>}
    </div>
  );
}

function ModulePage({ page, t, query, onNotice }: {
  page: Page;
  t: Translation;
  query: string;
  onNotice: (s: string) => void;
}) {
  const data: PageContent = page !== 'home' ? t.pages[page] : t.pages.system;
  const Icon = navItems.find(n => n.id === page)?.icon || Monitor;
  const searchText = query.trim().toLocaleLowerCase();
  const items = data[2].filter(x => x.toLocaleLowerCase().includes(searchText));

  return (
    <section className="module-layout">
      <div className="module-heading">
        <div className="module-icon"><Icon size={23} /></div>
        <div>
          <div className="eyebrow"><span className="eyebrow-line" />{t.module}</div>
          <h1>{data[0]}</h1>
          <p>{data[1]}</p>
        </div>
      </div>

      <div className="capability-note">
        <div><ShieldCheck size={19} /></div>
        <p>{t.webNotice}</p>
      </div>

      <div className="module-section-head">
        <div><span className="section-kicker">SANGREX / MODULE</span><h3>{t.contents}</h3></div>
        <span>{String(items.length).padStart(2, '0')} ITEMS</span>
      </div>

      <div className="module-list">
        {items.map((item, i) => (
          <div className="module-row" key={item}>
            <span className="module-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="module-item-name">{item}</span>
            <span className="module-item-state">{t.available}</span>
            <span className="module-chevron">{t === copy.ar ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}</span>
          </div>
        ))}
      </div>

      {items.length === 0 && <p className="empty-state">{t.noResults}</p>}
      <button className="outline-action" onClick={() => onNotice(t.tested)}><Activity size={16} />{t.test}</button>
    </section>
  );
}

function SettingsPage({ t, lang, onLang }: {
  t: Translation;
  lang: Lang;
  onLang: (v: Lang) => void;
}) {
  return (
    <section className="module-layout settings-layout">
      <div className="module-heading">
        <div className="module-icon"><Settings size={23} /></div>
        <div>
          <div className="eyebrow"><span className="eyebrow-line" />SANGREX / PREFERENCES</div>
          <h1>{t.settingsTitle}</h1>
          <p>{t.settingsDesc}</p>
        </div>
      </div>

      <div className="settings-card">
        <div className="setting-intro">
          <div className="setting-icon"><Languages size={19} /></div>
          <div><h3>{t.language}</h3><p>{t.languageDesc}</p></div>
        </div>
        <div className="language-options">
          <button className={`language-option ${lang === 'en' ? 'chosen' : ''}`} onClick={() => onLang('en')}>
            <span className="language-flag">EN</span>
            <span><strong>English</strong><small>Left to right · LTR</small></span>
            <i>{lang === 'en' ? '✓' : ''}</i>
          </button>
          <button className={`language-option ${lang === 'ar' ? 'chosen' : ''}`} onClick={() => onLang('ar')}>
            <span className="language-flag arabic">ع</span>
            <span><strong>العربية</strong><small>من اليمين إلى اليسار · RTL</small></span>
            <i>{lang === 'ar' ? '✓' : ''}</i>
          </button>
        </div>
      </div>

      <div className="settings-card compact-setting">
        <div className="setting-intro">
          <div className="setting-icon"><Monitor size={19} /></div>
          <div><h3>{t.appearance}</h3><p>{t.dark} · SANGREX graphite</p></div>
        </div>
        <span className="theme-chip"><span /> {t.dark.toUpperCase()}</span>
      </div>

      <div className="settings-card compact-setting">
        <div className="setting-intro">
          <div className="setting-icon"><Gauge size={19} /></div>
          <div><h3>{t.version}</h3><p>SANGREX PC · Web Edition</p></div>
        </div>
        <span className="version-chip">1.0.0</span>
      </div>
    </section>
  );
}

export default App;
