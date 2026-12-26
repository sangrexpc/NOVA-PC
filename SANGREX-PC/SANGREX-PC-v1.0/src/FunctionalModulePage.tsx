import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Activity, ArrowDownToLine, CheckCircle2, Download, File, FolderOpen, Gamepad2, Globe, HardDrive, Plus, RefreshCw, Server, Trash2, Wifi, XCircle } from 'lucide-react';

type Props = { page: 'files' | 'downloads' | 'games' | 'network'; isAr: boolean };
type Game = { id: string; name: string; url: string };
const copy = {
  ar: {
    files:'إدارة الملفات', filesDesc:'اختر الملفات التي تريد العمل عليها. لا يستطيع المتصفح تصفح قرصك دون اختيارك.',
    choose:'اختيار ملفات', selected:'الملفات المختارة', emptyFiles:'لم تختر أي ملفات بعد.', name:'الاسم', size:'الحجم', type:'النوع', date:'آخر تعديل',
    downloads:'مركز التنزيلات', downloadsDesc:'أنشئ تقارير قابلة للتنزيل واحتفظ بسجلّها في هذه الجلسة.',
    report:'تنزيل تقرير الجهاز', exportGames:'تصدير مكتبة الألعاب', generated:'التنزيلات التي أنشأتها', noDownloads:'لا توجد تنزيلات بعد.',
    games:'مركز الألعاب', gamesDesc:'أنشئ مكتبتك المحلية واحفظ روابط تشغيل الألعاب على هذا الكمبيوتر.',
    gameName:'اسم اللعبة', gameUrl:'رابط اللعبة أو المنصة (اختياري)', addGame:'إضافة إلى المكتبة', launch:'فتح الرابط', noGames:'مكتبتك فارغة. أضف أول لعبة.',
    network:'مركز الشبكة', networkDesc:'افحص سرعة الإنترنت الفعلية وسرعة ارتباط Wi‑Fi أو كابل Ethernet، واكتشف مشاكل الاتصال على هذا الكمبيوتر.',
    online:'الإنترنت متصل حسب المتصفح', offline:'المتصفح يبلّغ عن عدم وجود اتصال', latency:'زمن استجابة اختبار الإنترنت', test:'فحص الاستقرار', testing:'جارٍ فحص الاتصال...', last:'آخر فحص', average:'متوسط التنزيل', minimum:'سرعة الرفع', maximum:'سرعة ارتباط الشبكة', jitter:'تذبذب الاستجابة', loss:'فشل الطلبات', networkNote:'اختبار السرعة يقيس الأداء بين هذا الكمبيوتر وخادم الاختبار، وقد تختلف النتيجة حسب الخادم والوقت. سرعة ارتباط Ethernet هي سرعة الكابل بين الكمبيوتر والراوتر، وليست سرعة باقة الإنترنت. لا يمكن للبرنامج تجاوز حدود الراوتر أو شركة الإنترنت، لكنه يساعد على كشف سبب ضعف الاتصال.',
    downloadSpeed:'سرعة التنزيل', uploadSpeed:'سرعة الرفع', runSpeedTest:'اختبار سرعة الإنترنت', speedTesting:'جارٍ قياس السرعة...', linkSpeed:'سرعة ارتباط الشبكة', adapters:'محولات الشبكة على هذا الكمبيوتر', agentNeeded:'ثبّت SANGREX PC Agent لقراءة سرعة ارتباط Wi‑Fi وEthernet الفعلية ومعلومات المحولات.', advice:'ملاحظات وتحسينات آمنة',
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
  const [gameName, setGameName] = useState('');
  const [gameUrl, setGameUrl] = useState('');
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [uploadMbps, setUploadMbps] = useState<number | null>(null);
  const [speedTesting, setSpeedTesting] = useState(false);
  const [adapters, setAdapters] = useState<Array<{name:string;description:string;status:string;type:string;speedBitsPerSecond:number}>>([]);
  const [latency, setLatency] = useState<number | null>(null);
  const [latencyMin, setLatencyMin] = useState<number | null>(null);
  const [latencyMax, setLatencyMax] = useState<number | null>(null);
  const [jitter, setJitter] = useState<number | null>(null);
  const [packetLoss, setPacketLoss] = useState<number | null>(null);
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
  const runSpeedTest = async () => {
    setSpeedTesting(true); setDownloadMbps(null); setUploadMbps(null);
    try {
      const downBytes = 10_000_000;
      const downStart = performance.now();
      const down = await fetch(`https://speed.cloudflare.com/__down?bytes=${downBytes}&r=${Date.now()}`, { cache: 'no-store' });
      if (!down.ok) throw new Error('download');
      const payload = await down.arrayBuffer();
      const downSeconds = (performance.now() - downStart) / 1000;
      setDownloadMbps(Number(((payload.byteLength * 8) / downSeconds / 1_000_000).toFixed(2)));

      const upBytes = 3_000_000;
      const upload = new Uint8Array(upBytes);
      crypto.getRandomValues(upload.subarray(0, Math.min(upBytes, 65_536)));
      const upStart = performance.now();
      const up = await fetch(`https://speed.cloudflare.com/__up?r=${Date.now()}`, {
        method: 'POST', body: upload, headers: { 'Content-Type': 'application/octet-stream' }, cache: 'no-store'
      });
      if (!up.ok) throw new Error('upload');
      await up.arrayBuffer();
      const upSeconds = (performance.now() - upStart) / 1000;
      setUploadMbps(Number(((upBytes * 8) / upSeconds / 1_000_000).toFixed(2)));
      setLastTest(new Date().toLocaleTimeString());
    } catch {
      setMessage(isAr ? 'تعذّر إكمال اختبار السرعة. تحقق من الاتصال أو أعد المحاولة.' : 'Speed test failed. Check the connection and try again.');
    } finally { setSpeedTesting(false); }
  };

  useEffect(() => {
    if (page !== 'network') return;
    const localToken = localStorage.getItem('sangrex-local-agent-token') || '';
    if (!localToken) return;
    fetch('http://127.0.0.1:47831/api/network', { headers: { 'X-SANGREX-Token': localToken }, cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => setAdapters(data.adapters || []))
      .catch(() => setAdapters([]));
  }, [page]);

  const addGame = () => {
    const name = gameName.trim(); if (!name) return;
    let url = gameUrl.trim();
    if (url && !/^https:\/\//i.test(url)) { setMessage(t.invalidUrl); return; }
    setGames(old => [...old, { id: crypto.randomUUID(), name, url }]);
    setGameName(''); setGameUrl(''); setMessage(t.saved);
  };
  const downloadReport = () => {
    const data = { product: 'SANGREX PC', generatedAt: new Date().toISOString(), browserOnline: navigator.onLine, websiteLatencyMs: latency, selectedFiles: files.map(f => ({ name: f.name, size: f.size, type: f.type, lastModified: f.lastModified })), games: games.map(({name,url}) => ({name,url})) };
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
      <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',flexWrap:'wrap'}}><strong><FolderOpen size={18} style={{verticalAlign:'middle',marginInlineEnd:8}}/>{t.selected}</strong><label style={action}><Plus size={16}/>{t.choose}<input type="file" multiple style={{display:'none'}} onChange={e=>setFiles(Array.from(e.target.files || []))}/></label></div>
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
          <div style={{display:'flex',alignItems:'center',gap:10}}>{online?<CheckCircle2 color="#55d6a3"/>:<XCircle color="#ff9b83"/>}<strong>{online?t.online:t.offline}</strong></div>
          <button style={action} onClick={runSpeedTest} disabled={speedTesting}>{speedTesting?<RefreshCw className="spin" size={16}/>:<Activity size={16}/>} {speedTesting?t.speedTesting:t.runSpeedTest}</button>
        </div>
        <div style={{marginTop:20,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12}}>
          {[{label:t.downloadSpeed,value:downloadMbps,unit:' Mbps'},{label:t.uploadSpeed,value:uploadMbps,unit:' Mbps'}].map((m,i)=><div key={i} style={{padding:16,borderRadius:12,background:'rgba(255,255,255,.035)',border:'1px solid rgba(255,255,255,.08)'}}><div style={{fontSize:12,opacity:.68}}>{m.label}</div><div style={{fontSize:27,fontWeight:700,marginTop:6}}>{m.value===null?'—':`${m.value}${m.unit}`}</div></div>)}
        </div>
        <button style={{...subtle,marginTop:14}} onClick={testNetwork} disabled={testing}>{testing?<RefreshCw className="spin" size={15}/>:<Activity size={15}/>} {testing?t.testing:t.test}</button>
        <div style={{marginTop:14,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:12}}>
          {[{label:t.latency,value:latency,unit:' ms'},{label:t.jitter,value:jitter,unit:' ms'},{label:t.loss,value:packetLoss,unit:'%'}].map((m,i)=><div key={i} style={{padding:13,borderRadius:12,background:'rgba(255,255,255,.025)',border:'1px solid rgba(255,255,255,.07)'}}><div style={{fontSize:12,opacity:.68}}>{m.label}</div><div style={{fontSize:22,fontWeight:700,marginTop:5}}>{m.value===null?'—':`${m.value}${m.unit}`}</div></div>)}
        </div>
        <p style={{fontSize:12,opacity:.65,marginTop:14,marginBottom:0}}>{t.networkNote}</p>
        {lastTest && <p style={{fontSize:12,opacity:.65}}>{t.last}: {lastTest}</p>}
      </div>
      <div style={panel}>
        <h3 style={{marginTop:0}}><Wifi size={18} style={{verticalAlign:'middle',marginInlineEnd:8}}/>{t.adapters}</h3>
        {adapters.length ? <div className="module-list">{adapters.map((a,i)=><div className="module-row" key={a.name+i}><Wifi size={17}/><strong style={{flex:1}}>{a.name}</strong><span>{a.type} • {a.status}</span><strong>{a.speedBitsPerSecond>0?`${(a.speedBitsPerSecond/1_000_000).toFixed(0)} Mbps`:'—'}</strong></div>)}</div> : <p className="empty">{t.agentNeeded}</p>}
        <p style={{fontSize:12,opacity:.65,marginBottom:0}}>{t.networkNote}</p>
      </div>
    </>}
    {message && <div className="notice-box" style={{marginTop:14}}><Activity size={17}/><span>{message}</span><button style={{...subtle,marginInlineStart:'auto'}} onClick={()=>setMessage('')}><XCircle size={15}/></button></div>}
  </div>;
}
