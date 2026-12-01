import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import {
  BusFront, MapPin, Ticket, GraduationCap, FileText, Briefcase,
  Search, LogIn, LogOut, UserPlus, ShieldCheck, Bell, Menu,
  Send, LifeBuoy, PackageSearch, Lightbulb, RefreshCw, X
} from 'lucide-react'

type Station = {
  id: string
  station_number: number
  name: string
  latitude: number | null
  longitude: number | null
  gps_verified: boolean
  is_active: boolean
}

type Profile = {
  id: string
  full_name: string
  role: string
  is_active: boolean
}

type Props = { onAdminClick: () => void }

const services = [
  { id: 'complaint', title: 'تقديم شكوى', desc: 'أرسل شكواك وتابع معالجتها', icon: FileText },
  { id: 'suggestion', title: 'الاقتراحات', desc: 'شاركنا أفكارك لتطوير الخدمة', icon: Lightbulb },
  { id: 'student', title: 'حجز كارنيهات الطلاب', desc: 'تقديم طلب إصدار أو تجديد كارنيه', icon: GraduationCap },
  { id: 'lost', title: 'المفقودات والمعثورات', desc: 'الإبلاغ عن مفقود أو العثور على شيء', icon: PackageSearch },
  { id: 'assistance', title: 'طلب مساعدة', desc: 'مساعدة كبار السن وذوي الإعاقة', icon: LifeBuoy },
  { id: 'jobs', title: 'الوظائف', desc: 'التقدم للوظائف وإرسال السيرة الذاتية', icon: Briefcase },
  { id: 'ticket', title: 'التذاكر الإلكترونية', desc: 'خدمة الحجز الإلكتروني', icon: Ticket }
]

export default function Portal({ onAdminClick }: Props) {
  const [session, setSession] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stations, setStations] = useState<Station[]>([])
  const [search, setSearch] = useState('')
  const [service, setService] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | ''>('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [nationalId, setNationalId] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session?.user?.id) {
      setProfile(null)
      return
    }
    loadProfile()
  }, [session?.user?.id])

  useEffect(() => {
    loadStations()
  }, [])

  async function loadProfile() {
    const { data } = await supabase.from('profiles')
      .select('id,full_name,role,is_active')
      .eq('id', session.user.id).maybeSingle()
    setProfile(data as Profile | null)
  }

  async function loadStations() {
    const { data, error: e } = await supabase.from('stations')
      .select('id,station_number,name,latitude,longitude,gps_verified,is_active')
      .order('station_number')
    if (e) setError('تعذر تحميل المحطات: ' + e.message)
    else setStations((data || []) as Station[])
  }

  async function authenticate(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    if (!isSupabaseConfigured) {
      setError('إعداد الاتصال بـ Supabase غير مكتمل.')
      setBusy(false)
      return
    }

    if (authMode === 'signup') {
      if (nationalId && !/^[0-9]{14}$/.test(nationalId)) {
        setError('الرقم القومي يجب أن يتكون من 14 رقمًا.')
        setBusy(false)
        return
      }
      const { data, error: e2 } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            phone: phone.trim(),
            national_id: nationalId.trim()
          }
        }
      })
      if (e2) setError(e2.message)
      else if (data.session) setMessage('تم إنشاء الحساب وتسجيل الدخول بنجاح.')
      else setMessage('تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيد التسجيل إذا طُلب منك ذلك.')
    } else {
      const { error: e2 } = await supabase.auth.signInWithPassword({
        email: email.trim(), password
      })
      if (e2) setError(e2.message)
    }
    setBusy(false)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }

  async function submitService(e: FormEvent) {
    e.preventDefault()
    if (!session) {
      setAuthMode('login')
      setError('سجل الدخول أولاً لتقديم الطلب.')
      return
    }

    const form = e.currentTarget as HTMLFormElement
    const values = new FormData(form)
    setBusy(true)
    setError('')
    setMessage('')

    const stationId = String(values.get('station_id') || '') || null
    let result: { error: any } = { error: null }

    if (service === 'complaint') {
      result = await supabase.from('reports').insert({
        citizen_id: session.user.id,
        station_id: stationId,
        category: String(values.get('category')),
        subject: String(values.get('subject')),
        description: String(values.get('description')),
        status: 'NEW'
      })
    } else if (service === 'suggestion') {
      result = await supabase.from('suggestions').insert({
        citizen_id: session.user.id,
        subject: String(values.get('subject')),
        message: String(values.get('description'))
      })
    } else if (service === 'lost') {
      result = await supabase.from('lost_found').insert({
        citizen_id: session.user.id,
        station_id: stationId,
        item_name: String(values.get('subject')),
        description: String(values.get('description')),
        item_type: String(values.get('item_type')),
        contact_phone: phone
      })
    } else if (service === 'assistance') {
      result = await supabase.from('assistance_requests').insert({
        citizen_id: session.user.id,
        station_id: stationId,
        assistance_type: String(values.get('category')),
        details: String(values.get('description'))
      })
    } else if (service === 'student') {
      const file = values.get('document') as File
      if (!file || !file.size) {
        setError('ارفع صورة أو ملف المستند المطلوب.')
        setBusy(false)
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('حجم الملف يجب ألا يتجاوز 10 ميجابايت.')
        setBusy(false)
        return
      }
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
        setError('الملفات المسموحة PDF أو JPG أو PNG فقط.')
        setBusy(false)
        return
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const path = `${session.user.id}/${Date.now()}-${safeName}`
      const upload = await supabase.storage.from('student-documents').upload(path, file)
      if (upload.error) {
        result = { error: upload.error }
      } else {
        result = await supabase.from('student_card_applications').insert({
          citizen_id: session.user.id,
          application_type: String(values.get('application_type')),
          university_name: String(values.get('university_name')),
          document_path: path
        })
      }
    } else {
      setError('هذه الخدمة غير مفعلة بعد.')
      setBusy(false)
      return
    }

    if (result.error) setError('تعذر إرسال الطلب: ' + result.error.message)
    else {
      setMessage('تم استلام طلبك بنجاح. يمكنك متابعة حالته من حسابك.')
      form.reset()
    }
    setBusy(false)
  }

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    String(s.station_number).includes(search)
  )

  function openService(id: string) {
    setService(id)
    setError('')
    setMessage('')
    if (id === 'ticket' || id === 'jobs') {
      setMessage(id === 'ticket'
        ? 'الحجز الإلكتروني يحتاج استكمال ربط مسار الرحلة والتسعير والتحقق من الدفع قبل إتاحته.'
        : 'التقديم للوظائف يحتاج استكمال نموذج الوظائف ورفع السيرة الذاتية.')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="portal-root" dir="rtl">
      <header className="portal-header">
        <div className="portal-brand">
          <div className="portal-logo"><BusFront size={28}/></div>
          <div><strong>BRT SMART</strong><small>المنظومة الرقمية الذكية</small></div>
        </div>
        <button className="portal-menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button>
        <nav className={mobileMenu ? 'portal-nav open' : 'portal-nav'}>
          <a href="#home" onClick={() => setMobileMenu(false)}>الرئيسية</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>الخدمات</a>
          <a href="#stations" onClick={() => setMobileMenu(false)}>المحطات</a>
          <button className="admin-link" onClick={onAdminClick}><ShieldCheck size={16}/> دخول الإدارة</button>
          {session ? (
            <button className="account-button" onClick={signOut}><LogOut size={16}/> خروج</button>
          ) : (
            <button className="account-button" onClick={() => setAuthMode('login')}><LogIn size={16}/> دخول المواطن</button>
          )}
        </nav>
      </header>

      <main>
        <section id="home" className="portal-hero">
          <div className="hero-copy">
            <span className="hero-tag">رحلتك أسهل مع BRT SMART</span>
            <h1>مستقبل التنقل<br/><span>يبدأ من هنا</span></h1>
            <p>بوابة رقمية موحدة لخدمات الأتوبيس الترددي، من حجز التذاكر إلى متابعة الطلبات والتواصل مع فريق الخدمة.</p>
            <div className="hero-actions">
              <a className="hero-primary" href="#services">اكتشف الخدمات</a>
              <a className="hero-secondary" href="#stations">استكشف المحطات</a>
            </div>
          </div>
          <div className="hero-image">
            <img
              src="https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600"
              alt="الأتوبيس الترددي"
              onError={e => { e.currentTarget.style.display = 'none' }}
            />
          </div>
          <div className="hero-decoration"/>
        </section>

        <section className="portal-highlights">
          <div><BusFront/><strong>29 محطة</strong><span>على امتداد المسار</span></div>
          <div><Ticket/><strong>خدمات رقمية</strong><span>في مكان واحد</span></div>
          <div><ShieldCheck/><strong>حساب آمن</strong><span>لحماية بياناتك</span></div>
        </section>

        <section id="services" className="portal-section">
          <div className="section-heading"><span>خدماتنا</span><h2>كل خدماتك في بوابة واحدة</h2><p>اختار الخدمة المناسبة وابدأ طلبك إلكترونيًا.</p></div>
          <div className="services-grid">
            {services.map(item => {
              const Icon = item.icon
              return <button className="service-card" key={item.id} onClick={() => openService(item.id)}>
                <div className="service-icon"><Icon size={25}/></div>
                <strong>{item.title}</strong><p>{item.desc}</p><span className="service-more">ابدأ الآن ←</span>
              </button>
            })}
          </div>
        </section>

        {service && (
          <section className="portal-section service-form-section">
            <div className="section-heading">
              <span>الخدمات الإلكترونية</span>
              <h2>{services.find(s => s.id === service)?.title}</h2>
              <button className="close-service" onClick={() => setService('')}><X size={17}/> إغلاق</button>
            </div>
            {['complaint','suggestion','lost','assistance','student'].includes(service) ? (
              <form className="citizen-form" onSubmit={submitService}>
                {service === 'complaint' && <>
                  <label>نوع الشكوى</label>
                  <select name="category" required><option value="">اختر التصنيف</option><option>نظافة</option><option>تأخير</option><option>سلوك موظف</option><option>مشكلة بالمحطة</option><option>أخرى</option></select>
                </>}
                {service === 'assistance' && <>
                  <label>نوع المساعدة</label>
                  <select name="category" required><option value="">اختر نوع المساعدة</option><option>مساعدة كبار السن</option><option>مساعدة ذوي الإعاقة</option><option>مساعدة في الصعود والنزول</option><option>أخرى</option></select>
                </>}
                {service === 'lost' && <>
                  <label>نوع البلاغ</label>
                  <select name="item_type"><option value="LOST">شيء مفقود</option><option value="FOUND">شيء تم العثور عليه</option></select>
                </>}
                {service === 'student' && <>
                  <label>نوع الطلب</label>
                  <select name="application_type" required><option value="NEW">إصدار كارنيه جديد</option><option value="RENEWAL">تجديد كارنيه</option></select>
                  <label>اسم الجامعة</label><input name="university_name" required placeholder="اسم الجامعة"/>
                  <label>المستند (PDF أو JPG أو PNG)</label><input name="document" type="file" accept=".pdf,.jpg,.jpeg,.png" required/>
                </>}
                {service !== 'assistance' && <><label>{service === 'lost' ? 'اسم الشيء' : 'عنوان الطلب'}</label><input name="subject" required placeholder="اكتب عنوانًا واضحًا"/></>}
                {service === 'assistance' && <label>المحطة المطلوبة</label>}
                <label>المحطة</label>
                <select name="station_id"><option value="">اختر المحطة إن وجدت</option>{stations.map(s=><option key={s.id} value={s.id}>{s.station_number}. {s.name}</option>)}</select>
                <label>التفاصيل</label><textarea name="description" rows={4} required placeholder="اكتب تفاصيل الطلب..."/>
                {error && <div className="portal-error">{error}</div>}
                {message && <div className="portal-success">{message}</div>}
                <button className="submit-service" disabled={busy}><Send size={17}/>{busy?'جارٍ الإرسال...':'إرسال الطلب'}</button>
              </form>
            ) : (
              <div className="service-notice">{message}</div>
            )}
          </section>
        )}

        <section id="stations" className="portal-section stations-section">
          <div className="section-heading"><span>دليل المحطات</span><h2>محطات الأتوبيس الترددي</h2><p>ابحث عن محطتك واعرف بيانات موقعها المعتمدة.</p></div>
          <div className="station-search"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث باسم المحطة أو رقمها..."/><button onClick={loadStations}><RefreshCw size={17}/></button></div>
          <div className="stations-grid">
            {filteredStations.map(s => <article className="station-card" key={s.id}>
              <span className="station-number">{String(s.station_number).padStart(2,'0')}</span>
              <div><strong>{s.name}</strong><small>{s.gps_verified && s.latitude !== null && s.longitude !== null ? 'موقع GPS معتمد' : 'الموقع الجغرافي لم يعتمد بعد'}</small></div>
              {s.gps_verified && s.latitude !== null && s.longitude !== null && s.longitude !== null && (
                <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${s.latitude},${s.longitude}`}><MapPin size={17}/> الاتجاهات</a>
              )}
            </article>)}
          </div>
          {!stations.length && <p className="empty-stations">جارٍ تحميل المحطات أو لا توجد بيانات متاحة.</p>}
        </section>

        <section className="portal-callout">
          <div><span>معًا لرحلة أفضل</span><h2>خدمات رقمية تواكب احتياجاتك</h2><p>نطور تجربة التنقل لتكون أكثر سهولة وتنظيمًا.</p></div>
          <BusFront size={76}/>
        </section>
      </main>

      <footer className="portal-footer">
        <div className="portal-brand"><div className="portal-logo"><BusFront/></div><div><strong>BRT SMART</strong><small>المنظومة الرقمية الذكية</small></div></div>
        <p>بوابة خدمات الأتوبيس الترددي</p>
        <span>© {new Date().getFullYear()} BRT SMART</span>
      </footer>

      {authMode && (
        <div className="auth-backdrop" onClick={() => setAuthMode('')}>
          <form className="auth-modal" onSubmit={authenticate} onClick={e => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setAuthMode('')}><X/></button>
            <div className="brand-mark"><BusFront size={27}/></div>
            <h2>{authMode === 'signup' ? 'إنشاء حساب مواطن' : 'دخول المواطن'}</h2>
            <p>استخدم حسابك للوصول إلى الخدمات الإلكترونية.</p>
            {authMode === 'signup' && <>
              <label>الاسم بالكامل</label><input value={name} onChange={e=>setName(e.target.value)} required/>
              <label>رقم الهاتف</label><input value={phone} onChange={e=>setPhone(e.target.value)} required/>
              <label>الرقم القومي (اختياري)</label><input value={nationalId} onChange={e=>setNationalId(e.target.value)} maxLength={14}/>
            </>}
            <label>البريد الإلكتروني</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
            <label>كلمة المرور</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required/>
            {error && <div className="portal-error">{error}</div>}
            {message && <div className="portal-success">{message}</div>}
            <button className="submit-service" disabled={busy}>{busy?'جارٍ التنفيذ...':authMode==='signup'?'إنشاء الحساب':'تسجيل الدخول'}</button>
            <button type="button" className="switch-auth" onClick={() => {setAuthMode(authMode==='signup'?'login':'signup');setError('');setMessage('')}}>
              {authMode==='signup'?'لديك حساب؟ تسجيل الدخول':'ليس لديك حساب؟ إنشاء حساب جديد'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
