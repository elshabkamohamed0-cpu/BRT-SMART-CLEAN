import { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'

type Station = {
  id: string
  station_number: number
  name: string
  latitude: number | null
  longitude: number | null
  gps_verified: boolean
  is_active?: boolean
}

type Profile = {
  id: string
  full_name: string
  role: string
  is_active: boolean
}

const SERVICES = [
  { id: 'complaint', icon: '📢', title: 'تقديم شكوى', desc: 'أرسل شكواك وتابع حالة البلاغ' },
  { id: 'student', icon: '🎓', title: 'حجز كارنيهات الطلاب', desc: 'إصدار أو تجديد كارنيه الطالب' },
  { id: 'ticket', icon: '🎫', title: 'حجز التذاكر', desc: 'خدمة التذاكر الإلكترونية' },
  { id: 'suggestion', icon: '💡', title: 'المقترحات', desc: 'شاركنا أفكارك لتطوير الخدمة' },
  { id: 'lost', icon: '🔎', title: 'المفقودات والمعثورات', desc: 'الإبلاغ عن شيء مفقود أو العثور عليه' },
  { id: 'assistance', icon: '♿', title: 'طلب المساعدة', desc: 'مساعدة كبار السن وذوي الإعاقة' },
  { id: 'jobs', icon: '💼', title: 'الوظائف', desc: 'التقديم للفرص الوظيفية' },
]

export default function Portal({ onAdminClick }: { onAdminClick: () => void }) {
  const [stations, setStations] = useState<Station[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [service, setService] = useState('')
  const [selectedStation, setSelectedStation] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [gpsStation, setGpsStation] = useState('')
  const [gpsLat, setGpsLat] = useState('')
  const [gpsLng, setGpsLng] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')

  const isOwner = profile?.role?.toUpperCase() === 'OWNER'

  useEffect(() => {
    loadInitial()
    const { data } = supabase.auth.onAuthStateChange(() => {
      loadInitial()
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function loadInitial() {
    setLoading(true)
    const { data: auth } = await supabase.auth.getUser()
    const currentUser = auth.user
    setUser(currentUser || null)

    if (currentUser) {
      const { data } = await supabase
        .from('profiles')
        .select('id,full_name,role,is_active')
        .eq('id', currentUser.id)
        .maybeSingle()
      setProfile(data as Profile | null)
    } else {
      setProfile(null)
    }

    const { data: stationRows } = await supabase
      .from('stations')
      .select('id,station_number,name,latitude,longitude,gps_verified,is_active')
      .order('station_number', { ascending: true })

    setStations((stationRows || []) as Station[])
    setLoading(false)
  }

  const filteredStations = useMemo(() => {
    const q = search.trim()
    if (!q) return stations
    return stations.filter(s =>
      s.name.includes(q) || String(s.station_number).includes(q)
    )
  }, [stations, search])

  const activeGpsStation = stations.find(s => s.id === gpsStation)
  const hasCoordinates = (s: Station) =>
    s.gps_verified && s.latitude !== null && s.longitude !== null

  function openService(id: string) {
    setError('')
    setMessage('')
    setService(id)
    if (!user) setAuthOpen(true)
  }

  async function authenticate(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword,
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
          options: { data: { full_name: fullName, phone } },
        })
        if (error) throw error
      }

      setAuthOpen(false)
      await loadInitial()
    } catch (e: any) {
      setError(e.message || 'تعذر تسجيل الدخول')
    } finally {
      setBusy(false)
    }
  }

  async function submitService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) {
      setAuthOpen(true)
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    const form = new FormData(e.currentTarget)
    const stationId = String(form.get('station_id') || '') || null

    try {
      if (service === 'complaint') {
        const { error } = await supabase.from('reports').insert({
          citizen_id: user.id,
          station_id: stationId,
          category: String(form.get('category')),
          subject: String(form.get('subject')),
          description: String(form.get('description')),
          status: 'NEW',
        })
        if (error) throw error
      }

      if (service === 'suggestion') {
        const { error } = await supabase.from('suggestions').insert({
          citizen_id: user.id,
          subject: String(form.get('subject')),
          message: String(form.get('description')),
        })
        if (error) throw error
      }

      if (service === 'lost') {
        const { error } = await supabase.from('lost_found').insert({
          citizen_id: user.id,
          station_id: stationId,
          item_name: String(form.get('item_name')),
          description: String(form.get('description')),
          item_type: String(form.get('item_type')),
          contact_phone: String(form.get('phone')),
        })
        if (error) throw error
      }

      if (service === 'assistance') {
        const { error } = await supabase.from('assistance_requests').insert({
          citizen_id: user.id,
          station_id: stationId,
          assistance_type: String(form.get('assistance_type')),
          details: String(form.get('description')),
        })
        if (error) throw error
      }

      if (service === 'student') {
        const file = form.get('document') as File
        if (!file || !file.size) throw new Error('من فضلك أرفق المستند المطلوب')

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${user.id}/${Date.now()}-${safeName}`

        const { error: uploadError } = await supabase.storage
          .from('student-documents')
          .upload(path, file, { upsert: false })

        if (uploadError) throw uploadError

        const { error } = await supabase.from('student_card_applications').insert({
          citizen_id: user.id,
          application_type: String(form.get('application_type')),
          university_name: String(form.get('university_name')),
          document_path: path,
          status: 'PENDING',
        })
        if (error) throw error
      }

      setMessage('تم استلام طلبك بنجاح. يمكنك متابعة حالته من حسابك.')
      e.currentTarget.reset()
    } catch (e: any) {
      setError(e.message || 'تعذر إرسال الطلب. حاول مرة أخرى.')
    } finally {
      setBusy(false)
    }
  }

  async function saveGps(e: React.FormEvent) {
    e.preventDefault()
    if (!isOwner || !gpsStation) return

    const lat = Number(gpsLat)
    const lng = Number(gpsLng)

    if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
        !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError('تأكد من صحة خط العرض وخط الطول')
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    const { error } = await supabase
      .from('stations')
      .update({
        latitude: lat,
        longitude: lng,
        gps_verified: true,
        gps_updated_at: new Date().toISOString(),
      })
      .eq('id', gpsStation)

    if (error) {
      setError(error.message)
    } else {
      setMessage('تم حفظ إحداثيات المحطة واعتمادها.')
      await loadInitial()
    }

    setBusy(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  function stationMapUrl(s: Station) {
    return `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`
  }

  function mapEmbedUrl(s: Station) {
    if (!s.latitude || !s.longitude) return ''
    const d = 0.012
    const bbox = `${s.longitude - d},${s.latitude - d},${s.longitude + d},${s.latitude + d}`
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${s.latitude},${s.longitude}`
  }

  function renderServiceForm() {
    if (service === 'ticket' || service === 'jobs') {
      return (
        <div className="brt-form-card">
          <h3>{service === 'ticket' ? 'حجز التذاكر الإلكترونية' : 'التقديم للوظائف'}</h3>
          <p>هذه الخدمة قيد التجهيز والربط الإلكتروني. لن يتم تحصيل أي مدفوعات أو إرسال طلب غير مكتمل.</p>
        </div>
      )
    }

    return (
      <form className="brt-form-card" onSubmit={submitService}>
        {service === 'complaint' && <>
          <h3>تقديم شكوى</h3>
          <label>نوع الشكوى</label>
          <select name="category" required>
            <option value="">اختر نوع الشكوى</option>
            <option value="تأخير">تأخير</option>
            <option value="نظافة">نظافة</option>
            <option value="سلوك العاملين">سلوك العاملين</option>
            <option value="التذاكر">التذاكر</option>
            <option value="أخرى">أخرى</option>
          </select>
          <label>عنوان الشكوى</label>
          <input name="subject" required placeholder="اكتب عنوانًا مختصرًا" />
        </>}

        {service === 'suggestion' && <>
          <h3>إرسال مقترح</h3>
          <label>عنوان المقترح</label>
          <input name="subject" required placeholder="عنوان المقترح" />
        </>}

        {service === 'lost' && <>
          <h3>المفقودات والمعثورات</h3>
          <label>نوع البلاغ</label>
          <select name="item_type" required>
            <option value="LOST">شيء مفقود</option>
            <option value="FOUND">شيء تم العثور عليه</option>
          </select>
          <label>اسم الشيء</label>
          <input name="item_name" required placeholder="مثال: حقيبة، هاتف..." />
          <label>رقم للتواصل</label>
          <input name="phone" required placeholder="رقم الهاتف" />
        </>}

        {service === 'assistance' && <>
          <h3>طلب مساعدة</h3>
          <label>نوع المساعدة</label>
          <select name="assistance_type" required>
            <option value="">اختر نوع المساعدة</option>
            <option value="كبار السن">مساعدة كبار السن</option>
            <option value="ذوي الإعاقة">مساعدة ذوي الإعاقة</option>
            <option value="مساعدة عامة">مساعدة عامة</option>
          </select>
        </>}

        {service === 'student' && <>
          <h3>حجز كارنيهات الطلاب</h3>
          <label>نوع الطلب</label>
          <select name="application_type" required>
            <option value="NEW">إصدار كارنيه جديد</option>
            <option value="RENEWAL">تجديد كارنيه</option>
          </select>
          <label>اسم الجامعة</label>
          <input name="university_name" required placeholder="اسم الجامعة" />
          <label>المستند المطلوب</label>
          <input name="document" type="file" accept=".pdf,.jpg,.jpeg,.png" required />
          <small>ارفع المستند بصيغة PDF أو صورة واضحة.</small>
        </>}

        {service !== 'suggestion' && service !== 'student' && (
          <>
            <label>المحطة</label>
            <select name="station_id" defaultValue="">
              <option value="">اختر المحطة إن وجدت</option>
              {stations.map(s => <option key={s.id} value={s.id}>{s.station_number}. {s.name}</option>)}
            </select>
          </>
        )}

        <label>التفاصيل</label>
        <textarea name="description" required placeholder="اكتب التفاصيل هنا..." />

        {error && <div className="brt-error">{error}</div>}
        {message && <div className="brt-success">{message}</div>}

        <button type="submit" disabled={busy}>
          {busy ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
        </button>
      </form>
    )
  }

  return (
    <div className="portal-root brt-portal">
      <header className="portal-header">
        <a className="brt-brand" href="#">
          <span className="brt-brand-mark">BRT</span>
          <span><b>BRT SMART</b><small>المنظومة الرقمية الذكية</small></span>
        </a>

        <nav className="brt-nav">
          <a href="#services">الخدمات</a>
          <a href="#stations">المحطات</a>
          <a href="#gps">خريطة GPS</a>
        </nav>

        <div className="brt-header-actions">
          {user ? (
            <>
              <span className="brt-user-name">{profile?.full_name || user.email}</span>
              <button className="brt-outline-btn" onClick={logout}>خروج</button>
            </>
          ) : (
            <button className="brt-login-btn" onClick={() => setAuthOpen(true)}>دخول المواطن</button>
          )}
          <button className="brt-admin-btn" onClick={onAdminClick}>دخول الإدارة</button>
        </div>
      </header>

      <section className="portal-hero brt-hero">
        <div className="brt-hero-copy">
          <span className="brt-kicker">BRT SMART • CAIRO</span>
          <h1>رحلتك أذكى<br /><span>مع الأتوبيس الترددي</span></h1>
          <p>بوابة رقمية موحدة لخدمات الركاب، وحجز التذاكر، وكارنيهات الطلاب، ومتابعة المحطات والبلاغات.</p>
          <div className="brt-hero-actions">
            <a href="#services" className="brt-hero-primary">استكشف الخدمات</a>
            <a href="#gps" className="brt-hero-secondary">استعرض المحطات</a>
          </div>
        </div>
        <div className="brt-hero-visual">
          <img
            src="https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600"
            alt="الأتوبيس الترددي"
          />
        </div>
        <div className="brt-hero-bottom">نحو تجربة نقل أكثر سهولة وذكاءً</div>
      </section>

      <main className="brt-main">
        <section id="services" className="brt-section">
          <div className="brt-section-heading">
            <span>خدمات المنظومة</span>
            <h2>كل خدماتك في مكان واحد</h2>
            <p>اختر الخدمة المناسبة وابدأ طلبك إلكترونيًا.</p>
          </div>

          <div className="services-grid brt-services-grid">
            {SERVICES.map(item => (
              <button className="service-card brt-service-card" key={item.id} onClick={() => openService(item.id)}>
                <span className="brt-service-icon">{item.icon}</span>
                <span className="brt-service-title">{item.title}</span>
                <span className="brt-service-desc">{item.desc}</span>
                <span className="brt-service-arrow">←</span>
              </button>
            ))}
          </div>
        </section>

        <section id="gps" className="brt-section">
          <div className="brt-section-heading">
            <span>المواقع الجغرافية</span>
            <h2>خريطة محطات الأتوبيس الترددي</h2>
            <p>تظهر المواقع الدقيقة بعد إدخال الإحداثيات واعتمادها. لا يتم افتراض مواقع غير مؤكدة.</p>
          </div>

          <div className="brt-gps-layout">
            <div className="brt-station-list">
              <div className="brt-station-search">
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث باسم أو رقم المحطة..." />
              </div>

              {loading ? <p className="brt-loading">جارٍ تحميل المحطات...</p> :
                filteredStations.map(s => (
                  <button
                    key={s.id}
                    className={`brt-station-row ${gpsStation === s.id ? 'selected' : ''}`}
                    onClick={() => setGpsStation(s.id)}
                  >
                    <span className="brt-station-no">{s.station_number}</span>
                    <span className="brt-station-info">
                      <b>{s.name}</b>
                      <small>{hasCoordinates(s) ? 'موقع GPS معتمد' : 'لم يتم اعتماد الموقع بعد'}</small>
                    </span>
                    <span className={`brt-gps-dot ${hasCoordinates(s) ? 'verified' : ''}`} />
                  </button>
                ))
              }
            </div>

            <div className="brt-map-panel">
              {activeGpsStation && hasCoordinates(activeGpsStation) ? (
                <>
                  <div className="brt-map-title">
                    <div><small>المحطة المحددة</small><h3>{activeGpsStation.name}</h3></div>
                    <span className="brt-verified-label">GPS معتمد</span>
                  </div>
                  <iframe
                    title={`خريطة ${activeGpsStation.name}`}
                    src={mapEmbedUrl(activeGpsStation)}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div className="brt-coordinates">
                    <span>خط العرض: {activeGpsStation.latitude}</span>
                    <span>خط الطول: {activeGpsStation.longitude}</span>
                  </div>
                  <a className="brt-directions" href={stationMapUrl(activeGpsStation)} target="_blank" rel="noreferrer">
                    افتح الاتجاهات على Google Maps ↗
                  </a>
                </>
              ) : (
                <div className="brt-map-empty">
                  <span>📍</span>
                  <h3>{activeGpsStation ? activeGpsStation.name : 'اختر محطة من القائمة'}</h3>
                  <p>{activeGpsStation ? 'لم يتم اعتماد إحداثيات GPS لهذه المحطة حتى الآن.' : 'اختر إحدى المحطات لعرض موقعها الجغرافي إذا كان معتمدًا.'}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {isOwner && (
          <section className="brt-section brt-owner-gps">
            <div className="brt-section-heading">
              <span>إدارة المواقع</span>
              <h2>اعتماد إحداثيات المحطات</h2>
              <p>هذه الأدوات تظهر لحساب OWNER فقط، وتحدّث بيانات المحطة في قاعدة البيانات.</p>
            </div>

            <form className="brt-gps-editor" onSubmit={saveGps}>
              <label>المحطة</label>
              <select value={gpsStation} onChange={e => {
                const s = stations.find(x => x.id === e.target.value)
                setGpsStation(e.target.value)
                setGpsLat(s?.latitude == null ? '' : String(s.latitude))
                setGpsLng(s?.longitude == null ? '' : String(s.longitude))
              }} required>
                <option value="">اختر المحطة</option>
                {stations.map(s => <option key={s.id} value={s.id}>{s.station_number}. {s.name}</option>)}
              </select>

              <div className="brt-coordinate-fields">
                <div><label>خط العرض Latitude</label><input type="number" step="any" value={gpsLat} onChange={e => setGpsLat(e.target.value)} required /></div>
                <div><label>خط الطول Longitude</label><input type="number" step="any" value={gpsLng} onChange={e => setGpsLng(e.target.value)} required /></div>
              </div>

              <button type="submit" disabled={busy || !gpsStation}>
                {busy ? 'جارٍ الحفظ...' : 'حفظ واعتماد موقع المحطة'}
              </button>
              {error && <div className="brt-error">{error}</div>}
              {message && <div className="brt-success">{message}</div>}
            </form>
          </section>
        )}

        <section id="stations" className="brt-section">
          <div className="brt-section-heading">
            <span>دليل الخط</span>
            <h2>محطات الخط</h2>
            <p>المحطات مرتبة وفق الترتيب المعتمد للمنظومة.</p>
          </div>
          <div className="brt-station-directory">
            {stations.map(s => (
              <button key={s.id} onClick={() => {
                setGpsStation(s.id)
                document.getElementById('gps')?.scrollIntoView({ behavior: 'smooth' })
              }}>
                <b>{String(s.station_number).padStart(2, '0')}</b>
                <span>{s.name}</span>
                <small>{hasCoordinates(s) ? 'GPS' : 'قيد تحديد الموقع'}</small>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="brt-footer">
        <b>BRT SMART</b>
        <p>المنظومة الرقمية الذكية لخدمات وإدارة الأتوبيس الترددي</p>
        <small>بوابة خدمات رقمية مستقلة</small>
      </footer>

      {service && (
        <div className="brt-modal-backdrop" onClick={() => setService('')}>
          <div className="brt-modal" onClick={e => e.stopPropagation()}>
            <button className="brt-modal-close" onClick={() => setService('')}>×</button>
            {renderServiceForm()}
            {message && <div className="brt-success">{message}</div>}
          </div>
        </div>
      )}

      {authOpen && (
        <div className="brt-modal-backdrop" onClick={() => setAuthOpen(false)}>
          <div className="brt-modal brt-auth-modal" onClick={e => e.stopPropagation()}>
            <button className="brt-modal-close" onClick={() => setAuthOpen(false)}>×</button>
            <span className="brt-kicker">BRT SMART ACCOUNT</span>
            <h2>{authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب مواطن'}</h2>
            <form onSubmit={authenticate}>
              {authMode === 'signup' && <>
                <label>الاسم بالكامل</label>
                <input value={fullName} onChange={e => setFullName(e.target.value)} required />
                <label>رقم الهاتف</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} required />
              </>}
              <label>البريد الإلكتروني</label>
              <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required />
              <label>كلمة المرور</label>
              <input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} required minLength={6} />
              {error && <div className="brt-error">{error}</div>}
              <button type="submit" disabled={busy}>{busy ? 'جارٍ التنفيذ...' : authMode === 'login' ? 'دخول' : 'إنشاء الحساب'}</button>
            </form>
            <button className="brt-switch-auth" onClick={() => {
              setAuthMode(authMode === 'login' ? 'signup' : 'login')
              setError('')
            }}>
              {authMode === 'login' ? 'ليس لديك حساب؟ إنشاء حساب جديد' : 'لديك حساب بالفعل؟ تسجيل الدخول'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
