import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { Activity, BusFront, ClipboardList, LayoutDashboard, LogOut, MapPin, ShieldCheck, Ticket, Users, Bell, Menu, RefreshCw } from 'lucide-react'

type Profile = { id: string; full_name: string; role: string; station_id: string | null; is_active: boolean }
type Report = { id: string; subject: string; category: string; status: string; created_at: string; station_id: string | null }
type Station = { id: string; station_number: number; name: string; is_active: boolean }

const roleNames: Record<string, string> = {
  OWNER: 'مالك المنظومة', SUPER_ADMIN: 'مدير عام', ADMIN: 'مسؤول النظام',
  STATION_MANAGER: 'مدير محطة', SUPERVISOR: 'مشرف', EMPLOYEE: 'موظف',
  DRIVER: 'سائق', CITIZEN: 'مواطن'
}

export default function App() {
  const [session, setSession] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reports, setReports] = useState<Report[]>([])
  const [stations, setStations] = useState<Station[]>([])
  const [section, setSection] = useState('overview')
  const [loadingData, setLoadingData] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user?.id) loadProfile()
    else { setProfile(null); setReports([]); setStations([]) }
  }, [session?.user?.id])

  useEffect(() => {
    if (profile) loadData()
  }, [profile?.id])

  async function loadProfile() {
    const { data, error: e } = await supabase.from('profiles')
      .select('id,full_name,role,station_id,is_active').eq('id', session.user.id).maybeSingle()
    if (e) { setError('تعذر تحميل بيانات الحساب: ' + e.message); return }
    if (!data || !data.is_active) { setError('الحساب غير موجود في profiles أو غير نشط. راجع إعداد الحساب في Supabase.'); return }
    setProfile(data as Profile)
  }

  async function loadData() {
    setLoadingData(true); setError('')
    const [r, s] = await Promise.all([
      supabase.from('reports').select('id,subject,category,status,created_at,station_id').order('created_at', { ascending: false }).limit(100),
      supabase.from('stations').select('id,station_number,name,is_active').order('station_number')
    ])
    if (r.error) setError('تعذر تحميل البلاغات: ' + r.error.message)
    else setReports((r.data || []) as Report[])
    if (s.error) setError('تعذر تحميل المحطات: ' + s.error.message)
    else setStations((s.data || []) as Station[])
    setLoadingData(false)
  }

  async function signIn(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    if (!isSupabaseConfigured) { setError('أكمل إعداد ملف .env أولاً باستخدام بيانات مشروع BRT-SMART-CLEAN الجديد.'); setBusy(false); return }
    const { error: e2 } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (e2) setError(e2.message)
    setBusy(false)
  }

  async function signOut() { await supabase.auth.signOut(); setProfile(null) }

  const nav = [
    { id: 'overview', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'reports', label: 'إدارة البلاغات', icon: ClipboardList },
    { id: 'stations', label: 'المحطات', icon: MapPin },
    { id: 'tickets', label: 'التذاكر و QR', icon: Ticket },
    { id: 'users', label: 'المستخدمون والصلاحيات', icon: Users },
    { id: 'notifications', label: 'الإشعارات', icon: Bell },
    { id: 'audit', label: 'سجل المراجعة', icon: ShieldCheck }
  ]

  if (!isSupabaseConfigured) return <main className="setup-screen">
    <div className="setup-card"><div className="brand-mark"><BusFront size={30}/></div>
      <p className="eyebrow">BRT SMART · CLEAN PROJECT</p><h1>المنظومة الرقمية الذكية للأتوبيس الترددي</h1>
      <p>تم تجهيز واجهة التشغيل الأولية. اربطها بمشروع Supabase الجديد فقط لإكمال تسجيل الدخول.</p>
      <div className="notice"><strong>إعداد مطلوب</strong><br/>انسخ ملف <code>.env.example</code> إلى ملف باسم <code>.env</code>، ثم أدخل Project URL و anon public key من إعدادات مشروع <b>BRT-SMART-CLEAN</b>.</div>
      <small>لا تضع Service Role Key في الواجهة أو تشاركه مع أي شخص.</small>
    </div>
  </main>

  if (!session) return <main className="login-screen">
    <div className="login-visual"><div className="visual-overlay"><span className="pill">BRT SMART</span><h1>إدارة أذكى،<br/>ورحلة أفضل.</h1><p>منصة موحدة لإدارة خدمات ومحطات الأتوبيس الترددي.</p><div className="visual-line"><span></span><span></span><span></span></div></div></div>
    <form className="login-card" onSubmit={signIn}>
      <div className="brand-mark"><BusFront size={28}/></div><p className="eyebrow">بوابة الإدارة الآمنة</p><h2>تسجيل الدخول</h2><p className="muted">استخدم حسابك المسجل في مشروع BRT-SMART-CLEAN.</p>
      <label>البريد الإلكتروني</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required />
      <label>كلمة المرور</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="أدخل كلمة المرور" required />
      {error && <div className="error">{error}</div>}<button className="primary wide" disabled={busy}>{busy?'جارٍ الدخول...':'دخول آمن'}</button>
      <small className="muted center">اتصال مشفر · صلاحيات حسب الدور والمحطة</small>
    </form>
  </main>

  if (!profile) return <main className="loading-screen"><div className="spinner"/><p>{error || 'جارٍ التحقق من صلاحيات الحساب...'}</p><button className="secondary" onClick={signOut}>تسجيل الخروج</button></main>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'show':''}`}>
      <div className="side-brand"><div className="brand-mark"><BusFront/></div><div><b>BRT SMART</b><small>منظومة الإدارة الذكية</small></div></div>
      <div className="side-caption">القائمة الرئيسية</div>
      {nav.map(item => { const Icon=item.icon; return <button key={item.id} className={`nav-item ${section===item.id?'active':''}`} onClick={()=>{setSection(item.id);setMobileNav(false)}}><Icon size={18}/><span>{item.label}</span></button> })}
      <div className="side-bottom"><div className="secure-tag"><ShieldCheck size={16}/> نظام صلاحيات محمي</div><button className="nav-item logout" onClick={signOut}><LogOut size={18}/> تسجيل الخروج</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div><span className="muted">لوحة التحكم / </span><b>{nav.find(n=>n.id===section)?.label}</b></div><div className="top-user"><div className="avatar">{(profile.full_name||'م').slice(0,1)}</div><div><b>{profile.full_name}</b><small>{roleNames[profile.role] || profile.role}</small></div><button className="icon-button" title="تحديث البيانات" onClick={loadData}><RefreshCw size={17}/></button></div></header>
      <div className="content">
        {error && <div className="error banner">{error}</div>}
        <div className="welcome"><div><p className="eyebrow">مرحباً بك في BRT SMART</p><h1>{section==='overview'?'نظرة عامة على المنظومة':nav.find(n=>n.id===section)?.label}</h1><p className="muted">إدارة موحدة لخدمات الأتوبيس الترددي.</p></div><span className="live"><i/> اتصال الحساب نشط</span></div>
        {section==='overview' && <><div className="stats-grid"><Stat icon={<ClipboardList/>} label="البلاغات المتاحة لحسابك" value={reports.length}/><Stat icon={<MapPin/>} label="المحطات" value={stations.length}/><Stat icon={<Activity/>} label="حالة النظام" value="متصل"/></div><div className="panel"><div className="panel-head"><div><h3>أحدث البلاغات</h3><p className="muted">البلاغات التي تسمح سياسات قاعدة البيانات بعرضها لحسابك</p></div><button className="secondary" onClick={loadData}>تحديث</button></div><ReportsTable reports={reports.slice(0,6)} loading={loadingData}/></div></>}
        {section==='reports' && <div className="panel"><div className="panel-head"><div><h3>إدارة البلاغات</h3><p className="muted">يتم تطبيق نطاق المحطة من خلال سياسات قاعدة البيانات.</p></div><button className="secondary" onClick={loadData}>تحديث</button></div><ReportsTable reports={reports} loading={loadingData}/></div>}
        {section==='stations' && <div className="panel"><div className="panel-head"><div><h3>دليل المحطات</h3><p className="muted">المحطات المسجلة في قاعدة البيانات</p></div><button className="secondary" onClick={loadData}>تحديث</button></div><div className="station-grid">{stations.map(s=><div className="station" key={s.id}><span>{String(s.station_number).padStart(2,'0')}</span><b>{s.name}</b><small>{s.is_active?'نشطة':'غير نشطة'}</small></div>)}</div></div>}
        {['tickets','users','notifications','audit'].includes(section) && <div className="panel empty-state"><div className="empty-icon"><ShieldCheck size={30}/></div><h3>هذه الوحدة ضمن مراحل التسليم التالية</h3><p>تم تجهيز التنقل والهيكل العام. سيتم توصيل هذه الوحدة بواجهات Backend وسياسات آمنة قبل تفعيل العمليات.</p></div>}
        <footer>© BRT SMART · مشروع مستقل · {new Date().getFullYear()}</footer>
      </div>
    </main>
  </div>
}

function Stat({icon,label,value}:{icon:any,label:string,value:any}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div><small>{label}</small><strong>{value}</strong></div></div> }
function ReportsTable({reports,loading}:{reports:Report[],loading:boolean}) {
  if (loading) return <div className="table-message">جارٍ تحميل البيانات...</div>
  if (!reports.length) return <div className="table-message">لا توجد بلاغات متاحة لهذا الحساب، أو لا توجد بلاغات مسجلة بعد.</div>
  return <div className="table-wrap"><table><thead><tr><th>موضوع البلاغ</th><th>التصنيف</th><th>الحالة</th><th>تاريخ الإنشاء</th></tr></thead><tbody>{reports.map(r=><tr key={r.id}><td>{r.subject || '—'}</td><td>{r.category || '—'}</td><td><span className="status">{r.status || 'جديد'}</span></td><td>{r.created_at?new Date(r.created_at).toLocaleDateString('ar-EG'):'—'}</td></tr>)}</tbody></table></div>
}
