import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft, BusFront, MapPin, Ticket, GraduationCap,
  MessageSquare, Lightbulb, Search, BriefcaseBusiness,
  Accessibility, PackageSearch, ShieldCheck, LogIn,
  LogOut, Navigation, ChevronLeft, X
} from 'lucide-react'
import { supabase } from './lib/supabase'

type Station = {
  id: string
  station_number: number
  name: string
  latitude: number | null
  longitude: number | null
  gps_verified: boolean
}

type Profile = {
  id: string
  full_name: string
  role: string
  is_active: boolean
}

const STATION_NAMES = [
  'إسكندرية الزراعي',
  'أحمد عبد الرحيم',
  'شبرا / بنها',
  'بهتيم',
  'مسطرد',
  'الخصوص',
  'المرج',
  'محمد نجيب',
  'مؤسسة الزكاة',
  'إبراهيم عرابي',
  'السلام',
  'عدلي منصور',
  'طريق السويس',
  'أكاديمية الشرطة',
  'المشير طنطاوي',
  'الجولف',
  'المعادي',
  'زهراء المعادي',
  'المقطم',
  'الأوتوستراد',
  'الجزائر',
  'الإمامين',
  'الزهراء',
  'البحر الأعظم',
  'العمرانية',
  'الطالبية',
  'المريوطية',
  'المنصورية',
  'صن كابيتال'
]

const SERVICES = [
  { id: 'ticket', title: 'حجز التذاكر', desc: 'خدمات التذاكر الإلكترونية', icon: Ticket },
  { id: 'student', title: 'حجز كارنيهات الطلاب', desc: 'إصدار كارنيه جديد أو تجديده', icon: GraduationCap },
  { id: 'complaint', title: 'تقديم شكوى', desc: 'إرسال شكوى ومتابعة الطلب', icon: MessageSquare },
  { id: 'suggestion', title: 'إرسال مقترح', desc: 'شاركنا أفكارك ومقترحاتك', icon: Lightbulb },
  { id: 'lost', title: 'المفقودات والمعثورات', desc: 'الإبلاغ عن المفقودات', icon: PackageSearch },
  { id: 'assistance', title: 'طلب المساعدة', desc: 'خدمات مساندة للركاب', icon: Accessibility },
  { id: 'jobs', title: 'الوظائف والتوظيف', desc: 'التقديم للفرص الوظيفية', icon: BriefcaseBusiness }
]

export default function Portal({ onAdminClick }: { onAdminClick: () => void }) {
  const [stations, setStations] = useState<Station[]>([])
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const [authOpen, setAuthOpen] = useState(false)
  const [register, setRegister] = useState(false)
  const [service, setService] = useState('')
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)

  const [stationSearch, setStationSearch] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')

  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [gpsStation, setGpsStation] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  const isOwner = profile?.role?.toUpperCase() === 'OWNER'

  async function loadData() {
    const { data: authData } = await supabase.auth.getUser()
    const currentUser = authData.user ?? null

    setUser(currentUser)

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

    const { data: rows } = await supabase
      .from('stations')
      .select('id,station_number,name,latitude,longitude,gps_verified')
      .order('station_number')

    setStations((rows ?? []) as Station[])
    setLoading(false)
  }

  useEffect(() => {
    void loadData()

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => {
        void loadData()
      }, 0)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const stationDirectory = useMemo(() => {
    return STATION_NAMES.map((name, index) => {
      const number = index + 1
      const saved = stations.find(s => s.station_number === number)

      return {
        number,
        name,
        id: saved?.id ?? '',
        latitude: saved?.latitude ?? null,
        longitude: saved?.longitude ?? null,
        gps_verified: saved?.gps_verified ?? false
      }
    })
  }, [stations])

  const filteredStations = stationDirectory.filter(s =>
    s.name.includes(stationSearch.trim()) ||
    String(s.number).includes(stationSearch.trim())
  )

  // فتح تفاصيل الخدمة لا يتطلب تسجيل الدخول.
  function openService(id: string) {
    setService(id)
    setNotice('')
    setError('')
  }

  async function handleAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      if (register) {
        const { error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
          options: {
            data: {
              full_name: fullName,
              phone
            }
          }
        })

        if (error) throw error

        setNotice('تم إنشاء الحساب. يرجى مراجعة بريدك إذا طُلب تأكيد البريد الإلكتروني.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword
        })

        if (error) throw error

        setAuthOpen(false)
        await loadData()
      }
    } catch (e: any) {
      setError(e.message || 'تعذر إتمام العملية.')
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  async function submitRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // تسجيل الدخول مطلوب عند إرسال الطلب فقط.
    if (!user) {
      setAuthOpen(true)
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    const formElement = e.currentTarget
    const form = new FormData(formElement)
    const stationId = String(form.get('station_id') || '') || null
    const description = String(form.get('description') || '')

    try {
      if (service === 'complaint') {
        const { error } = await supabase.from('reports').insert({
          citizen_id: user.id,
          station_id: stationId,
          category: String(form.get('category')),
          subject: String(form.get('subject')),
          description,
          status: 'NEW'
        })

        if (error) throw error
      }

      else if (service === 'suggestion') {
        const { error } = await supabase.from('suggestions').insert({
          citizen_id: user.id,
          subject: String(form.get('subject')),
          message: description
        })

        if (error) throw error
      }

      else if (service === 'lost') {
        const { error } = await supabase.from('lost_found').insert({
          citizen_id: user.id,
          station_id: stationId,
          item_name: String(form.get('item_name')),
          description,
          item_type: String(form.get('item_type')),
          contact_phone: String(form.get('contact_phone'))
        })

        if (error) throw error
      }

      else if (service === 'assistance') {
        const { error } = await supabase.from('assistance_requests').insert({
          citizen_id: user.id,
          station_id: stationId,
          assistance_type: String(form.get('assistance_type')),
          details: description
        })

        if (error) throw error
      }

      else if (service === 'student') {
        const file = form.get('document') as File

        if (!file?.size) {
          throw new Error('يرجى إرفاق المستند المطلوب.')
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${user.id}/${Date.now()}-${safeName}`

        const { error: uploadError } = await supabase.storage
          .from('student-documents')
          .upload(path, file)

        if (uploadError) throw uploadError

        const { error } = await supabase
          .from('student_card_applications')
          .insert({
            citizen_id: user.id,
            application_type: String(form.get('application_type')),
            university_name: String(form.get('university_name')),
            document_path: path,
            status: 'PENDING'
          })

        if (error) throw error
      }

      else {
        throw new Error('هذه الخدمة لم يتم تفعيلها إلكترونيًا بعد.')
      }

      setNotice('تم استلام طلبك بنجاح.')
      formElement.reset()

    } catch (e: any) {
      setError(e.message || 'تعذر إرسال الطلب.')
    } finally {
      setBusy(false)
    }
  }

  async function saveGps(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!isOwner || !gpsStation) return

    const lat = Number(latitude)
    const lng = Number(longitude)

    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      setError('يرجى إدخال إحداثيات صحيحة.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    const { error } = await supabase
      .from('stations')
      .update({
        latitude: lat,
        longitude: lng,
        gps_verified: true,
        gps_updated_at: new Date().toISOString()
      })
      .eq('id', gpsStation)

    if (error) {
      setError(error.message)
    } else {
      setNotice('تم حفظ إحداثيات المحطة واعتمادها.')
      await loadData()
    }

    setBusy(false)
  }

  function showStation(number: number) {
    const station = stations.find(s => s.station_number === number)
    setSelectedStation(station ?? null)

    document.getElementById('stations-map')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  const serviceTitle =
    SERVICES.find(s => s.id === service)?.title ?? 'الخدمة'

  return (
    <div className="brt-site" dir="rtl">

      <header className="brt-topbar">
        <a className="brt-logo" href="#">
          <span className="brt-logo-symbol"><BusFront size={25} /></span>
          <span>
            <b>BRT SMART</b>
            <small>منظومة الأتوبيس الترددي الذكية</small>
          </span>
        </a>

        <nav className="brt-navigation">
          <a href="#home">الرئيسية</a>
          <a href="#services">الخدمات</a>
          <a href="#stations">المحطات</a>
          <a href="#about">عن المنظومة</a>
        </nav>

        <div className="brt-account-actions">
          {user ? (
            <>
              <span className="brt-account-name">
                {profile?.full_name || user.email}
              </span>
              <button className="brt-quiet-button" onClick={handleLogout}>
                <LogOut size={16} /> خروج
              </button>
            </>
          ) : (
            <button
              className="brt-quiet-button"
              onClick={() => setAuthOpen(true)}
            >
              <LogIn size={16} /> دخول المواطن
            </button>
          )}

          <button className="brt-admin-entry" onClick={onAdminClick}>
            بوابة الإدارة <ArrowLeft size={16} />
          </button>
        </div>
      </header>

      <main>

        <section className="brt-hero-section" id="home">
          <div className="brt-hero-content">
            <span className="brt-eyebrow">
              <span /> نقل ذكي. تجربة أفضل.
            </span>

            <h1>
              رحلتك اليومية
              <br />
              <em>تبدأ من هنا</em>
            </h1>

            <p>
              بوابة رقمية موحدة لخدمات الأتوبيس الترددي.
              تعرّف على المحطات، وقدّم طلباتك، واستفد من الخدمات الإلكترونية بسهولة.
            </p>

            <div className="brt-hero-buttons">
              <a href="#services" className="brt-primary-link">
                استكشف الخدمات <ArrowLeft size={17} />
              </a>

              <a href="#stations" className="brt-text-link">
                دليل المحطات <ChevronLeft size={17} />
              </a>
            </div>

            <div className="brt-hero-facts">
              <div>
                <b>29</b>
                <span>محطة على مسار الخط</span>
              </div>
              <i />
              <div>
                <b>بوابة واحدة</b>
                <span>لخدمات الركاب</span>
              </div>
            </div>
          </div>

          <div className="brt-hero-image-wrap">
            <div className="brt-image-glow" />

            <img
              src="https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600"
              alt="الأتوبيس الترددي"
            />

            <div className="brt-image-caption">
              <span><BusFront size={19} /></span>
              <div>
                <b>الأتوبيس الترددي</b>
                <small>نحو تنقل أكثر سهولة</small>
              </div>
            </div>
          </div>

          <div className="brt-hero-index">01 <span /> 03</div>
        </section>

        <section className="brt-services-section brt-content-width" id="services">
          <div className="brt-section-head">
            <div>
              <span className="brt-section-kicker">الخدمات الإلكترونية</span>
              <h2>خدماتك، في مكان واحد</h2>
            </div>

            <p>
              اختر الخدمة التي تحتاج إليها، وابدأ طلبك من خلال البوابة.
            </p>
          </div>

          <div className="brt-service-grid">
            {SERVICES.map((item, index) => {
              const Icon = item.icon

              return (
                <button
                  className={`brt-service-card ${index === 0 ? 'brt-service-featured' : ''}`}
                  key={item.id}
                  onClick={() => openService(item.id)}
                >
                  <span className="brt-service-card-icon">
                    <Icon size={23} strokeWidth={1.8} />
                  </span>

                  <span className="brt-service-card-title">
                    {item.title}
                  </span>

                  <span className="brt-service-card-desc">
                    {item.desc}
                  </span>

                  <span className="brt-service-card-arrow">
                    <ArrowLeft size={17} />
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="brt-stations-section" id="stations">
          <div className="brt-content-width">

            <div className="brt-section-head">
              <div>
                <span className="brt-section-kicker">دليل الخط</span>
                <h2>محطات الأتوبيس الترددي</h2>
              </div>

              <p>
                استعرض المحطات بالترتيب، وتحقق من توفر بيانات الموقع الجغرافي المعتمدة.
              </p>
            </div>

            <div className="brt-stations-layout">

              <div className="brt-stations-list">
                <div className="brt-search-box">
                  <Search size={18} />
                  <input
                    value={stationSearch}
                    onChange={e => setStationSearch(e.target.value)}
                    placeholder="ابحث عن محطة بالاسم أو الرقم"
                  />
                </div>

                <div className="brt-stations-scroll">
                  {filteredStations.map(s => (
                    <button
                      key={s.number}
                      className={`brt-station-item ${selectedStation?.station_number === s.number ? 'active' : ''}`}
                      onClick={() => showStation(s.number)}
                    >
                      <span className="brt-station-number">
                        {String(s.number).padStart(2, '0')}
                      </span>

                      <span className="brt-station-name">{s.name}</span>

                      <span
                        className={`brt-station-status ${
                          s.gps_verified && s.latitude !== null && s.longitude !== null
                            ? 'verified'
                            : ''
                        }`}
                        title={s.gps_verified ? 'موقع معتمد' : 'الموقع غير معتمد'}
                      />
                    </button>
                  ))}

                  {filteredStations.length === 0 && (
                    <p className="brt-empty-search">
                      لا توجد محطة مطابقة لبحثك.
                    </p>
                  )}
                </div>
              </div>

              <div className="brt-map-card" id="stations-map">
                {selectedStation?.gps_verified &&
                selectedStation.latitude !== null &&
                selectedStation.longitude !== null ? (
                  <>
                    <div className="brt-map-card-head">
                      <div>
                        <span>الموقع الجغرافي</span>
                        <h3>{selectedStation.name}</h3>
                      </div>

                      <span className="brt-approved">
                        <ShieldCheck size={15} /> موقع معتمد
                      </span>
                    </div>

                    <iframe
                      title={`موقع محطة ${selectedStation.name}`}
                      loading="lazy"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                        selectedStation.longitude - 0.012
                      },${
                        selectedStation.latitude - 0.012
                      },${
                        selectedStation.longitude + 0.012
                      },${
                        selectedStation.latitude + 0.012
                      }&layer=mapnik&marker=${
                        selectedStation.latitude
                      },${selectedStation.longitude}`}
                    />

                    <a
                      className="brt-directions-link"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedStation.latitude},${selectedStation.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Navigation size={16} /> الاتجاهات إلى المحطة
                    </a>
                  </>
                ) : (
                  <div className="brt-map-placeholder">
                    <span className="brt-map-pin">
                      <MapPin size={31} />
                    </span>

                    <h3>
                      {selectedStation
                        ? selectedStation.name
                        : 'اختر محطة من القائمة'}
                    </h3>

                    <p>
                      {selectedStation
                        ? 'لم يتم اعتماد إحداثيات GPS لهذه المحطة حتى الآن.'
                        : 'سيظهر الموقع الجغرافي هنا بعد اختيار محطة ذات إحداثيات معتمدة.'}
                    </p>

                    <small>
                      لا نعرض مواقع تقديرية أو غير موثقة.
                    </small>
                  </div>
                )}
              </div>
            </div>

            {loading && (
              <p className="brt-loading-text">
                جارٍ تحميل بيانات المحطات...
              </p>
            )}
          </div>
        </section>

        {isOwner && (
          <section className="brt-owner-section brt-content-width">
            <div className="brt-section-head">
              <div>
                <span className="brt-section-kicker">إدارة المنظومة</span>
                <h2>إدارة مواقع المحطات</h2>
              </div>
              <p>هذه الخاصية متاحة لحساب المالك فقط.</p>
            </div>

            <form className="brt-gps-form" onSubmit={saveGps}>
              <label>
                اختر المحطة
                <select
                  value={gpsStation}
                  onChange={e => {
                    const s = stations.find(x => x.id === e.target.value)
                    setGpsStation(e.target.value)
                    setLatitude(s?.latitude == null ? '' : String(s.latitude))
                    setLongitude(s?.longitude == null ? '' : String(s.longitude))
                  }}
                  required
                >
                  <option value="">تحديد المحطة</option>
                  {stations.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.station_number}. {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                خط العرض (Latitude)
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={e => setLatitude(e.target.value)}
                  required
                />
              </label>

              <label>
                خط الطول (Longitude)
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={e => setLongitude(e.target.value)}
                  required
                />
              </label>

              <button type="submit" disabled={busy || !gpsStation}>
                حفظ واعتماد الإحداثيات
              </button>

              {error && <p className="brt-error-message">{error}</p>}
              {notice && <p className="brt-success-message">{notice}</p>}
            </form>
          </section>
        )}

        <section className="brt-about-section" id="about">
          <div className="brt-content-width brt-about-inner">
            <div>
              <span className="brt-section-kicker">عن BRT SMART</span>
              <h2>خدمات النقل في تجربة رقمية موحدة</h2>
            </div>

            <p>
              منصة رقمية مستقلة تهدف إلى تسهيل الوصول إلى خدمات الأتوبيس الترددي،
              وتحسين تجربة الركاب، وتوفير قنوات إلكترونية للتواصل وتقديم الطلبات.
            </p>
          </div>
        </section>

      </main>

      <footer className="brt-footer">
        <div className="brt-content-width brt-footer-inner">
          <a className="brt-logo brt-footer-logo" href="#">
            <span className="brt-logo-symbol"><BusFront size={23} /></span>
            <span>
              <b>BRT SMART</b>
              <small>منظومة الأتوبيس الترددي الذكية</small>
            </span>
          </a>

          <p>بوابة رقمية مستقلة لخدمات ركاب الأتوبيس الترددي.</p>
          <span>© BRT SMART</span>
        </div>
      </footer>

      {service && (
        <div className="brt-overlay" onClick={() => setService('')}>
          <div className="brt-dialog" onClick={e => e.stopPropagation()}>
            <button
              className="brt-dialog-close"
              onClick={() => setService('')}
            >
              <X size={20} />
            </button>

            <span className="brt-section-kicker">الخدمات الإلكترونية</span>
            <h2>{serviceTitle}</h2>

            {service === 'ticket' || service === 'jobs' ? (
              <div className="brt-service-unavailable">
                <p>
                  هذه الخدمة قيد استكمال الربط الإلكتروني.
                  لن يتم تسجيل طلب أو تحصيل أي مبلغ قبل تفعيلها واختبارها.
                </p>
              </div>
            ) : (
              <form className="brt-request-form" onSubmit={submitRequest}>

                {service === 'complaint' && (
                  <>
                    <label>
                      نوع الشكوى
                      <select name="category" required>
                        <option value="">اختر نوع الشكوى</option>
                        <option>التأخير</option>
                        <option>النظافة</option>
                        <option>سلوك العاملين</option>
                        <option>التذاكر</option>
                        <option>أخرى</option>
                      </select>
                    </label>

                    <label>
                      عنوان الشكوى
                      <input name="subject" required />
                    </label>
                  </>
                )}

                {service === 'suggestion' && (
                  <label>
                    عنوان المقترح
                    <input name="subject" required />
                  </label>
                )}

                {service === 'lost' && (
                  <>
                    <label>
                      نوع البلاغ
                      <select name="item_type" required>
                        <option value="LOST">الإبلاغ عن مفقود</option>
                        <option value="FOUND">الإبلاغ عن معثور عليه</option>
                      </select>
                    </label>

                    <label>
                      وصف الشيء
                      <input name="item_name" required />
                    </label>

                    <label>
                      رقم للتواصل
                      <input name="contact_phone" required />
                    </label>
                  </>
                )}

                {service === 'assistance' && (
                  <label>
                    نوع المساعدة
                    <select name="assistance_type" required>
                      <option value="">اختر نوع المساعدة</option>
                      <option>مساعدة كبار السن</option>
                      <option>مساعدة ذوي الإعاقة</option>
                      <option>مساعدة عامة</option>
                    </select>
                  </label>
                )}

                {service === 'student' && (
                  <>
                    <label>
                      نوع الطلب
                      <select name="application_type" required>
                        <option value="NEW">إصدار كارنيه جديد</option>
                        <option value="RENEWAL">تجديد كارنيه</option>
                      </select>
                    </label>

                    <label>
                      اسم الجامعة
                      <input name="university_name" required />
                    </label>

                    <label>
                      المستند المطلوب
                      <input
                        name="document"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        required
                      />
                    </label>

                    <small>
                      يرجى إرفاق مستند واضح بصيغة PDF أو صورة.
                    </small>
                  </>
                )}

                {service !== 'suggestion' && service !== 'student' && (
                  <label>
                    المحطة المرتبطة بالطلب
                    <select name="station_id" defaultValue="">
                      <option value="">اختر المحطة (اختياري)</option>
                      {stations.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.station_number}. {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  التفاصيل
                  <textarea name="description" rows={4} required />
                </label>

                {error && <p className="brt-error-message">{error}</p>}
                {notice && <p className="brt-success-message">{notice}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'جارٍ إرسال الطلب...' : 'إرسال الطلب'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {authOpen && (
        <div
          className="brt-overlay"
          onClick={() => setAuthOpen(false)}
        >
          <div
            className="brt-dialog brt-auth-dialog"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="brt-dialog-close"
              onClick={() => setAuthOpen(false)}
            >
              <X size={20} />
            </button>

            <span className="brt-section-kicker">حساب المواطن</span>
            <h2>{register ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</h2>

            <form className="brt-request-form" onSubmit={handleAuth}>
              {register && (
                <>
                  <label>
                    الاسم بالكامل
                    <input
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    رقم الهاتف
                    <input
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                    />
                  </label>
                </>
              )}

              <label>
                البريد الإلكتروني
                <input
                  type="email"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  required
                />
              </label>

              <label>
                كلمة المرور
                <input
                  type="password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </label>

              {error && <p className="brt-error-message">{error}</p>}
              {notice && <p className="brt-success-message">{notice}</p>}

              <button type="submit" disabled={busy}>
                {busy
                  ? 'جارٍ التنفيذ...'
                  : register
                    ? 'إنشاء الحساب'
                    : 'دخول'}
              </button>
            </form>

            <button
              className="brt-auth-switch"
              onClick={() => {
                setRegister(!register)
                setError('')
                setNotice('')
              }}
            >
              {register
                ? 'لديك حساب بالفعل؟ سجّل الدخول'
                : 'ليس لديك حساب؟ أنشئ حسابًا جديدًا'}
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
