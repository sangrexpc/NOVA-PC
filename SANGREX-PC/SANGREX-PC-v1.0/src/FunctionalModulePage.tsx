import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Activity, ArrowDownToLine, CheckCircle2, Download, File, FolderOpen, Gamepad2, Globe, HardDrive, Plus, RefreshCw, Server, Trash2, Wifi, XCircle } from 'lucide-react';

type Props = { page: 'files' | 'downloads' | 'games' | 'network'; isAr: boolean };
type Game = { id: string; name: string; url: string };
type ServerEntry = { id: string; name: string; url: string };
const copy = {
  ar: {
    files:'إدارة الملفات', filesDesc:'اختر الملفات التي تريد العمل عليها. لا يستطيع المتصفح تصفح قرصك دون اختيارك.',
    choose:'اختيار ملفات', selected:'الملفات المختارة', emptyFiles:'لم تختر أي ملفات بعد.', name:'الاسم', size:'الحجم', type:'النوع', date:'آخر تعديل',
    downloads:'مركز التنزيلات', downloadsDesc:'أنشئ تقارير قابلة للتنزيل واحتفظ بسجلّها في هذه الجلسة.',
    report:'تنزيل تقرير الجهاز', exportGames:'تصدير مكتبة الألعاب', generated:'التنزيلات التي أنشأتها', noDownloads:'لا توجد تنزيلات بعد.',
    games:'مركز الألعاب', gamesDesc:'أنشئ مكتبتك المحلية واحفظ روابط تشغيل الألعاب على هذا الكمبيوتر.',
    gameName:'اسم اللعبة', gameUrl:'رابط اللعبة أو المنصة (اختياري)', addGame:'إضافة إلى المكتبة', launch:'فتح الرابط', noGames:'مكتبتك فارغة. أضف أول لعبة.',
    network:'مركز الشبكة', networkDesc:'اختبر اتصال الإنترنت وزمن استجابة موقع SANGREX. هذه القياسات لا تغيّر إعدادات الراوتر.',
    online:'الإنترنت متصل حسب المتصفح', offline:'المتصفح يبلّغ عن عدم وجود اتصال', latency:'زمن استجابة موقع SANGREX', test:'فحص استقرار الاتصال', testing:'جارٍ فحص 5 محاولات...', last:'آخر فحص', average:'المتوسط', minimum:'الأقل', maximum:'الأعلى', jitter:'تذبذب الاستجابة', loss:'فشل الطلبات', networkNote:'هذا الفحص يقيس الوصول إلى موقع SANGREX فقط، وليس سرعة باقة الإنترنت أو سرعة كابل Ethernet. قراءة سرعة كرت الشبكة وتحسين إعدادات Windows تحتاج مساعد SANGREX المحلي.',
    servers:'قائمة سيرفرات الألعاب', serverName:'اسم السيرفر', serverUrl:'عنوان WebSocket (wss:// أو ws://)', addServer:'حفظ السيرفر', noServers:'لم تضف سيرفرات بعد.',
    serverNote:'هذه القائمة تحفظ عناوين السيرفرات وتجهّزها للاتصال. إنشاء سيرفر ألعاب فعلي واستضافته يحتاج خدمة خادم مستقلة؛ لم نفعّل الاستضافة بعد.',
    remove:'حذف', bytes:'بايت', kb:'KB', mb:'MB', saved:'تم الحفظ', error:'تعذّر إتمام العملية', chooseFirst:'اختر ملفاً أولاً', invalidUrl:'أدخل رابطاً صحيحاً يبدأ بـ https:// أو wss:// أو ws://',
    security:'الملفات تبقى على جهازك. لا يتم رفعها إلى SANGREX تلقائياً.'
  },
  en: {
    files:'File Manager', filesDesc:'Choose the files you want to work with. The browser cannot browse your drive without your selection.',
    choose:'Choose files', selected:'Selected files', emptyFiles:'No files selected yet.', name:'Name', size:'Size', type:'Type', date:'Last modified',
    downloads:'Downloads Center', downloadsDesc:'Generate downloadable reports and keep a session history.',
    report:'Download system report', exportGames:'Export game library', generated:'Downloads created by you', noDownloads:'No downloads yet.',
    games:'Game Center', gamesDesc:'Build a local library and save game launch or platform links on this PC.',
    gameName:'Game name', gameUrl:'Game or platform URL (optional)', addGame:'Add to library', launch:'Open link', noGames:'Your library is empty. Add your first game.',
    network:'Network Center', networkDesc:'Test internet connectivity and SANGREX website response time. These checks do not change router settings.',
    online:'Browser reports internet connectivity', offline:'Browser reports no internet connection', latency:'SANGREX website response', test:'Run connection stability check', testing:'Running 5 checks...', last:'Last check', average:'Average', minimum:'Minimum', maximum:'Maximum', jitter:'Response variation', loss:'Failed requests', networkNote:'This test measures access to SANGREX only. It does not measure your ISP plan speed or Ethernet link speed. Reading adapter speed and safely tuning Windows requires the SANGREX local agent.',
    servers:'Game server list', serverName:'Server name', serverUrl:'WebSocket address (wss:// or ws://)', addServer:'Save server', noServers:'No servers added yet.',
    serverNote:'This list stores server addresses for a future connection flow. Hosting a real game server requires a separate server service; hosting is not enabled yet.',
    remove:'Remove', bytes:'bytes', kb:'KB', mb:'MB', saved:'Saved', error:'Could not complete the operation', chooseFirst:'Choose a file first', invalidUrl:'Enter a valid https://, wss:// or ws:// address',
    security:'Files stay on your PC. They are not automatically uploaded to SANGREX.'
  }
};
const panel: CSSProperties = { marginTop: 20, padding: 20, border: '1px solid rgba(255,255,255,.12)', borderRadius: 16, background: 'rgba(12,20,28,.55)' };
const field: CSSProperties = { minWidth: 0, padding: '12px 13px', borderRadius: 10, border: '1px solid rgba(255,255,255,.16)', background: '#0b1118', color: 'inherit', outline: 'none' };
const action: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 15px', borderRadius: 10, border: '1px solid rgba(57,201,192,.35)', background: 'rgba(57,201,192,.12)', color: 'inherit', cursor: 'pointer' };
const subtle: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 11px', borderRadius: 9, border: '1px solid rgba(255,255,255,.13)', background: 'rgba(255,255,255,.04)', color: 'inherit', cursor: 'pointer' };
function formatSize(n: number, t: typeof copy.ar) { return n < 1024 ? `${n} ${t.bytes}` : n < 1024*1024 ? `${(n/1024).toFixed(1)} ${t.kb}` : `${(n/1024/1024).toFixed(2)} ${t.mb}`; }
function saveFile(name: string, body: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function readList<T>(key: string): T[] { try { return JSON.parse(localStorage.getItem(key) || '[]') as T[]; } catch { return []; } }

export default function FunctionalModulePage({ page, isAr }: Props) {
  const t = copy[isAr ? 'ar' : 'en'];
  const [files, setFiles] = useState<File[]>([]);
  const [games, setGames] = useState<Game[]>(() => readList<Game>('sangrex-games-v1'));
  const [servers, setServers] = useState<ServerEntry[]>(() => readList<ServerEntry>('sangrex-servers-v1'));
  const [gameName, setGameName] = useState('');
  const [gameUrl, setGameUrl] = useState('');
  const [serverName, setServerName] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [latency, setLatency] = useState<number | null>(null);\n  const [latencyMin, setLatencyMin] = useState<number | null>(null);\n  const [latencyMax, setLatencyMax] = useState<number | null>(null);\n  const [jitter, setJitter] = useState<number | null>(null);\n  const [packetLoss, setPacketLoss] = useState<number | null>(null);
  const [testing, setTesting] = useState(false);
  const [lastTest, setLastTest] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setOnline(true); const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline); window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);
  useEffect(() => { localStorage.setItem('sangrex-games-v1', JSON.stringify(games)); }, [games]);
  useEffect(() => { localStorage.setItem('sangrex-servers-v1', JSON.stringify(servers)); }, [servers]);

  const testNetwork = async () => {
    setTesting(true); setLatency(null); setLatencyMin(null); setLatencyMax(null); setJitter(null); setPacketLoss(null);
    const samples: number[] = []; let failed = 0;
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      try {
        const response = await fetch(`${window.location.origin}/?sangrex_netcheck=${Date.now()}_${i}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('http');
        samples.push(Math.round(performance.now() - start));
      } catch { failed++; }
      if (i < 4) await new Promise(resolve => window.setTimeout(resolve, 250));
    }
    if (samples.length) {
      const avg = Math.round(samples.reduce((a,b)=>a+b,0) / samples.length);
      const diffs = samples.slice(1).map((v,i)=>Math.abs(v-samples[i]));
      setLatency(avg); setLatencyMin(Math.min(...samples)); setLatencyMax(Math.max(...samples));
      setJitter(diffs.length ? Math.round(diffs.reduce((a,b)=>a+b,0)/diffs.length) : 0);
      setPacketLoss(Math.round(failed / 5 * 100));
      setLastTest(new Date().toLocaleTimeString());
    } else { setMessage(t.error); }
    setTesting(false);
  };
  const addGame = () => {
    const name = gameName.trim(); if (!name) return;
    let url = gameUrl.trim();
    if (url && !/^https:\/\//i.test(url)) { setMessage(t.invalidUrl); return; }
    setGames(old => [...old, { id: crypto.randomUUID(), name, url }]);
    setGameName(''); setGameUrl(''); setMessage(t.saved);
  };
  const addServer = () => {
    const name = serverName.trim(); const url = serverUrl.trim();
    if (!name || !/^wss?:\/\//i.test(url)) { setMessage(t.invalidUrl); return; }
    setServers(old => [...old, { id: crypto.randomUUID(), name, url }]);
    setServerName(''); setServerUrl(''); setMessage(t.saved);
  };
  const downloadReport = () => {
    const data = { product: 'SANGREX PC', generatedAt: new Date().toISOString(), browserOnline: navigator.onLine, websiteLatencyMs: latency, selectedFiles: files.map(f => ({ name: f.name, size: f.size, type: f.type, lastModified: f.lastModified })), games: games.map(({name,url}) => ({name,url})), servers: servers.map(({name,url}) => ({name,url})) };
    saveFile('sangrex-pc-report.json', JSON.stringify(data, null, 2));
    setHistory(old => [`sangrex-pc-report.json • ${new Date().toLocaleTimeString()}`, ...old]);
  };
  const exportGames = () => {
    saveFile('sangrex-games.json', JSON.stringify(games, null, 2));
    setHistory(old => [`sangrex-games.json • ${new Date().toLocaleTimeString()}`, ...old]);
  };

  const title = page === 'files' ? t.files : page === 'downloads' ? t.downloads : page === 'games' ? t.games : t.network;
  const desc = page === 'files' ? t.filesDesc : page === 'downloads' ? t.downloadsDesc : page === 'games' ? t.gamesDesc : t.networkDesc;
  const Icon = page === 'files' ? HardDrive : page === 'downloads' ? ArrowDownToLine : page === 'games' ? Gamepad2 : Wifi;
  return <div className="page-panel">
    <div className="page-icon"><Icon size={24}/></div><div className="eyebrow">SANGREX PC • {page.toUpperCase()}</div>
    <h1>{title}</h1><p className="page-description">{desc}</p>
    {page === 'files' && <div style={panel}>
      <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',flexWrap:'wrap'}}><strong><FolderOpen size={18} style={{verticalAlign:'middle',marginInlineEnd:8}}/>{t.selectedFiles}</strong><label style={action}><Plus size={16}/>{t.choose}<input type="file" multiple style={{display:'none'}} onChange={e=>setFiles(Array.from(e.target.files || []))}/></label></div>
      {files.length === 0 ? <p className="empty">{t.emptyFiles}</p> : <div className="module-list" style={{marginTop:15}}>{files.map((f,i)=><div className="module-row" key={f.name+i}><File size={17}/><span style={{flex:1,minWidth:0,overflowWrap:'anywhere'}}>{f.name}</span><span>{formatSize(f.size,t)}</span><span style={{opacity:.6}}>{f.type || '—'}</span></div>)}</div>}
      <p style={{fontSize:12,opacity:.65,marginBottom:0}}>{t.security}</p>
    </div>}
    {page === 'downloads' && <div style={panel}>
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button style={action} onClick={downloadReport}><Download size={16}/>{t.report}</button><button style={subtle} onClick={exportGames}><Gamepad2 size={16}/>{t.exportGames}</button></div>
      <h3 className="list-title">{t.generated}</h3>
      {history.length ? <div className="module-list">{history.map((x,i)=><div className="module-row" key={i}><Download size={16}/><span>{x}</span></div>)}</div> : <p className="empty">{t.noDownloads}</p>}
    </div>}
    {page === 'games' && <div style={panel}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10}}>
        <input style={field} value={gameName} onChange={e=>setGameName(e.target.value)} placeholder={t.gameName}/>
        <input style={field} value={gameUrl} onChange={e=>setGameUrl(e.target.value)} placeholder={t.gameUrl}/>
        <button style={action} onClick={addGame}><Plus size={16}/>{t.addGame}</button>
      </div>
      {games.length ? <div className="module-list" style={{marginTop:16}}>{games.map(g=><div className="module-row" key={g.id}><Gamepad2 size={18}/><strong style={{flex:1}}>{g.name}</strong>{g.url && <a href={g.url} target="_blank" rel="noreferrer" style={{color:'#62d6cf'}}>{t.launch}</a>}<button style={subtle} aria-label={t.remove} onClick={()=>setGames(old=>old.filter(x=>x.id!==g.id))}><Trash2 size={15}/></button></div>)}</div> : <p className="empty">{t.noGames}</p>}
    </div>}
    {page === 'network' && <>
      <div style={panel}>
        <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',flexWrap:'wrap'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>{online?<CheckCircle2 color="#55d6a3"/>:<XCircle color="#ff9b83"}/><strong>{online?t.online:t.offline}</strong></div>
          <button style={action} onClick={testNetwork} disabled={testing}>{testing?<RefreshCw className="spin" size={16}/>:<Activity size={16}/>} {testing?t.testing:t.test}</button>
        </div>
        <div style={{marginTop:20,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:12}}>
          {[{label:t.average,value:latency},{label:t.minimum,value:latencyMin},{label:t.maximum,value:latencyMax},{label:t.jitter,value:jitter},{label:t.loss,value:packetLoss===null?null:packetLoss}].map((m,i)=><div key={i} style={{padding:14,borderRadius:12,background:'rgba(255,255,255,.035)',border:'1px solid rgba(255,255,255,.08)'}}><div style={{fontSize:12,opacity:.68}}>{m.label}</div><div style={{fontSize:25,fontWeight:700,marginTop:6}}>{m.value===null?'—':`${m.value}${i===4?'%':' ms'}`}</div></div>)}
        </div>
        <p style={{fontSize:12,opacity:.65,marginTop:14,marginBottom:0}}>{t.networkNote}</p>
        {lastTest && <p style={{fontSize:12,opacity:.65}}>{t.last}: {lastTest}</p>}
      </div>
      <div style={panel}>
        <h3 style={{marginTop:0}}><Server size={18} style={{verticalAlign:'middle',marginInlineEnd:8}}/>{t.servers}</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:10}}>
          <input style={field} value={serverName} onChange={e=>setServerName(e.target.value)} placeholder={t.serverName}/>
          <input style={field} value={serverUrl} onChange={e=>setServerUrl(e.target.value)} placeholder={t.serverUrl}/>
          <button style={action} onClick={addServer}><Plus size={16}/>{t.addServer}</button>
        </div>
        {servers.length ? <div className="module-list" style={{marginTop:14}}>{servers.map(s=><div className="module-row" key={s.id}><Server size={17}/><strong style={{flex:1}}>{s.name}</strong><span style={{opacity:.7,overflowWrap:'anywhere'}}>{s.url}</span><button style={subtle} onClick={()=>setServers(old=>old.filter(x=>x.id!==s.id))}><Trash2 size={15}/></button></div>)}</div> : <p className="empty">{t.noServers}</p>}
        <p style={{fontSize:12,opacity:.65,marginBottom:0}}>{t.serverNote}</p>
      </div>
    </>}
    {message && <div className="notice-box" style={{marginTop:14}}><Activity size={17}/><span>{message}</span><button style={{...subtle,marginInlineStart:'auto'}} onClick={()=>setMessage('')}><XCircle size={15}/></button></div>}
  </div>;
}
