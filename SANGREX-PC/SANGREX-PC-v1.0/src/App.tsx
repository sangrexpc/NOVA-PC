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
    workspace: 'مساحة العمل', beta: 'نسخة تجريبية', search: 'ابحث في SANGREX PC...',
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
