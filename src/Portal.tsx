import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

const stations = [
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
  'صن كابيتال',
]

type Application = {
  id: string
  application_type: string
  university_name: string | null
  status: string
  document_path: string | null
  created_at: string
}

const services = [
  ['🎫', 'حجز التذاكر', 'حجز تذاكر رحلات الأتوبيس الترددي'],
  ['🎓', 'حجز كارنيهات الطلاب', 'إصدار أو تجديد كارنيه الطالب'],
  ['📢', 'الشكاوى والمقترحات', 'إرسال شكوى أو اقتراح ومتابعته'],
  ['📍', 'دليل المحطات', 'التعرف على المحطات والبحث عنها'],
  ['💼', 'الوظائف والتوظيف', 'التقديم على فرص العمل'],
  ['🔎', 'المفقودات', 'الإبلاغ عن المفقودات والمعثور عليه'],
]

export default function Portal({
  onAdminClick,
}: {
  onAdminClick?: () => void
}) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [showAuth, setShowAuth] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const [applications, setApplications] = useState<Application[]>([])
  const [applicationType, setApplicationType] = useState('NEW')
  const [university, setUniversity] = useState('')
  const [studentFile, setStudentFile] = useState<File | null>(null)
  const [applicationMessage, setApplicationMessage] = useState('')
  const [applicationBusy, setApplicationBusy] = useState(false)

  const [stationSearch, setStationSearch] = useState('')
  const [selectedStation, setSelectedStation] = useState('')

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (session?.user.id) {
      loadApplications()
    } else {
      setApplications([])
    }
  }, [session?.user.id])

  async function loadApplications() {
    if (!session?.user.id) return

    const { data, error } = await supabase
      .from('student_card_applications')
      .select('id, application_type, university_name, status, document_path, created_at')
      .eq('citizen_id', session.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setApplicationMessage('تعذر تحميل الطلبات: ' + error.message)
      return
    }

    setApplications((data || []) as Application[])
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setAuthMessage('')

    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
            },
          },
        })

        if (error) throw error

        if (data.session) {
          setAuthMessage('تم إنشاء الحساب وتسجيل الدخول بنجاح.')
          setShowAuth(false)
        } else {
          setAuthMessage(
            'تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيد التسجيل إذا طُلب منك ذلك.'
          )
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setAuthMessage('تم تسجيل الدخول بنجاح.')
        setShowAuth(false)
      }
    } catch (error) {
      setAuthMessage(
        error instanceof Error ? error.message : 'حدث خطأ أثناء تنفيذ العملية'
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setAuthMessage(error.message)
      return
    }

    setApplications([])
    setAuthMessage('تم تسجيل الخروج.')
  }

  async function submitStudentApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!session?.user) {
      setApplicationMessage('سجل الدخول أولًا.')
      return
    }

    if (!studentFile) {
      setApplicationMessage('من فضلك اختر المستند المطلوب رفعه.')
      return
    }

    if (!university.trim()) {
      setApplicationMessage('اكتب اسم الجامعة.')
      return
    }

    if (studentFile.size > 10 * 1024 * 1024) {
      setApplicationMessage('حجم الملف يجب ألا يتجاوز 10 ميجابايت.')
      return
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
    ]

    if (!allowedTypes.includes(studentFile.type)) {
      setApplicationMessage('الملفات المسموحة PDF أو JPG أو PNG فقط.')
      return
    }

    setApplicationBusy(true)
    setApplicationMessage('')

    let uploadedPath: string | null = null

    try {
      const safeName = studentFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const filePath = `${session.user.id}/${Date.now()}-${safeName}`

      const { error: uploadError } = await supabase.storage
        .from('student-documents')
        .upload(filePath, studentFile, {
          contentType: studentFile.type,
          upsert: false,
        })

      if (uploadError) throw uploadError
      uploadedPath = filePath

      const { error: insertError } = await supabase
        .from('student_card_applications')
        .insert({
          citizen_id: session.user.id,
          application_type: applicationType,
          university_name: university.trim(),
          document_path: filePath,
        })

      if (insertError) throw insertError

      setApplicationMessage('تم إرسال طلبك بنجاح.')
      setUniversity('')
      setStudentFile(null)

      const fileInput = window.document.getElementById(
        'student-document'
      ) as HTMLInputElement | null

      if (fileInput) fileInput.value = ''

      await loadApplications()
    } catch (error) {
      setApplicationMessage(
        error instanceof Error ? error.message : 'حدث خطأ أثناء إرسال الطلب'
      )

      // لا نحذف الملف تلقائيًا إذا فشل حفظ الطلب،
      // حتى لا نفقد مستند المواطن قبل مراجعة المشكلة.
      void uploadedPath
    } finally {
      setApplicationBusy(false)
    }
  }

  async function openDocument(path: string) {
    const { data, error } = await supabase.storage
      .from('student-documents')
      .createSignedUrl(path, 60)

    if (error) {
      setApplicationMessage('تعذر فتح المستند: ' + error.message)
      return
    }

    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  const filteredStations = stations.filter((station) =>
    station.includes(stationSearch.trim())
  )

  function statusLabel(status: string) {
    const labels: Record<string, string> = {
      PENDING: 'قيد المراجعة',
      APPROVED: 'تمت الموافقة',
      REJECTED: 'مرفوض',
      COMPLETED: 'مكتمل',
    }

    return labels[status] || status
  }

  return (
    <div className="brt" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        .brt { font-family: 'Cairo', sans-serif; color: #142b45; background: #f4f7fb; min-height: 100vh; }
        .brt button, .brt input, .brt select { font: inherit; }
        .top { background: #092b50; color: white; padding: 13px 6%; display:flex; align-items:center; justify-content:space-between; gap:15px; flex-wrap:wrap; }
        .brand { font-size:23px; font-weight:900; letter-spacing:.5px; }
        .brand span { color:#49b8f1; }
        .top-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .btn { border:0; border-radius:9px; padding:10px 17px; cursor:pointer; font-weight:800; }
        .btn:disabled { opacity:.6; cursor:not-allowed; }
        .btn-blue { background:#087fc1; color:white; }
        .btn-light { background:white; color:#10385d; }
        .btn-outline { border:1px solid #c8d7e6; color:#17456d; background:white; }
        .hero { min-height:410px; background:linear-gradient(90deg,rgba(4,29,54,.94),rgba(4,35,64,.60)),url('https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600') center/cover; display:flex; align-items:center; padding:55px 8%; color:white; }
        .hero-content { max-width:650px; }
        .hero small { color:#69caff; font-weight:800; letter-spacing:2px; }
        .hero h1 { font-size:clamp(32px,5vw,54px); line-height:1.4; margin:12px 0; font-weight:900; }
        .hero p { font-size:17px; line-height:2; color:#e2edf6; max-width:580px; }
        .section { padding:48px 6%; }
        .section-title { font-size:27px; font-weight:900; margin:0 0 8px; color:#102f50; }
        .section-sub { color:#6d8093; margin:0 0 25px; }
        .services { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:16px; }
        .service { background:white; padding:23px; border-radius:15px; border:1px solid #e3ebf2; box-shadow:0 5px 20px #12395c0b; }
        .service-icon { font-size:30px; }
        .service h3 { margin:10px 0 5px; font-size:18px; }
        .service p { color:#718397; margin:0; font-size:14px; line-height:1.8; }
        .panel { background:white; padding:25px; border-radius:16px; border:1px solid #e2eaf2; margin-top:22px; }
        .field { width:100%; border:1px solid #d4e0ea; padding:12px 13px; border-radius:9px; background:white; margin:7px 0 14px; outline:none; }
        .field:focus { border-color:#0786c9; box-shadow:0 0 0 3px #0786c91c; }
        .form-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px; }
        .brt label { font-weight:700; font-size:14px; }
        .message { padding:12px; border-radius:9px; background:#eef6fc; color:#14517b; margin-top:12px; overflow-wrap:anywhere; }
        .station-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:10px; }
        .station { background:white; border:1px solid #e0e8f0; padding:13px; border-radius:10px; text-align:right; cursor:pointer; color:#24435f; }
        .station.active { border-color:#0786c9; background:#eef8ff; }
        .station small { color:#8a9aab; display:block; }
        .app-row { border:1px solid #e0e8f0; padding:14px; border-radius:10px; margin-top:10px; display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; }
        .pill { background:#edf5fb; color:#17517a; padding:5px 10px; border-radius:20px; font-size:12px; font-weight:800; }
        .footer { background:#092b50; color:#d7e4ef; padding:28px 6%; text-align:center; line-height:2; }
        .modal-back { position:fixed; inset:0; background:#061c32a8; display:grid; place-items:center; padding:18px; z-index:10; }
        .modal { width:min(100%,470px); background:white; padding:25px; border-radius:16px; max-height:90vh; overflow:auto; }
        @media(max-width:600px) { .hero { min-height:360px; padding:38px 6%; } .section { padding:35px 5%; } .top { padding:13px 5%; } }
      `}</style>

      <header className="top">
        <div className="brand">BRT <span>SMART</span></div>
        <div className="top-actions">
          {session ? (
            <>
              <span>مرحبًا بك</span>
              <button className="btn btn-light" onClick={handleLogout}>
                تسجيل الخروج
              </button>
            </>
          ) : (
            <button
              className="btn btn-light"
              onClick={() => {
                setAuthMode('login')
                setShowAuth(true)
                setAuthMessage('')
              }}
            >
              دخول المواطنين
            </button>
          )}
          <button className="btn btn-blue" onClick={onAdminClick}>
            دخول الإدارة
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <small>BRT SMART • DIGITAL SERVICES</small>
          <h1>رحلتك أذكى وأسهل<br />مع الأتوبيس الترددي</h1>
          <p>
            بوابتك الرقمية لخدمات الأتوبيس الترددي بالقاهرة.
            احجز خدماتك، تابع طلباتك، وتعرّف على المحطات من مكان واحد.
          </p>
          <button
            className="btn btn-blue"
            onClick={() => window.document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
          >
            اكتشف الخدمات
          </button>
        </div>
      </section>

      <section className="section" id="services">
        <h2 className="section-title">خدمات BRT SMART</h2>
        <p className="section-sub">كل خدماتك في بوابة رقمية واحدة</p>
        <div className="services">
          {services.map(([icon, title, description]) => (
            <div className="service" key={title}>
              <div className="service-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{description}</p>

              {title === 'حجز كارنيهات الطلاب' && (
                <button
                  className="btn btn-blue"
                  style={{ marginTop: 15 }}
                  onClick={() => window.document.getElementById('student-cards')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  تقديم طلب
                </button>
              )}

              {title === 'دليل المحطات' && (
                <button
                  className="btn btn-outline"
                  style={{ marginTop: 15 }}
                  onClick={() => window.document.getElementById('stations')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  عرض المحطات
                </button>
              )}

              {title !== 'حجز كارنيهات الطلاب' && title !== 'دليل المحطات' && (
                <p style={{ marginTop: 12, color: '#087fc1', fontWeight: 800 }}>
                  قريبًا
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="student-cards" style={{ background: '#edf3f8' }}>
        <h2 className="section-title">حجز كارنيهات الطلاب</h2>
        <p className="section-sub">
          تقديم طلب إصدار كارنيه جديد أو تجديد كارنيه قائم ومتابعة حالة الطلب
        </p>

        {!session ? (
          <div className="panel">
            <h3>سجّل الدخول للاستفادة من الخدمة</h3>
            <p>يجب إنشاء حساب مواطن أو تسجيل الدخول قبل تقديم طلب كارنيه الطالب.</p>
            <button
              className="btn btn-blue"
              onClick={() => {
                setAuthMode('login')
                setShowAuth(true)
              }}
            >
              تسجيل الدخول / إنشاء حساب
            </button>
          </div>
        ) : (
          <div className="panel">
            <h3>طلب جديد</h3>
            <form onSubmit={submitStudentApplication}>
              <div className="form-grid">
                <div>
                  <label>نوع الطلب</label>
                  <select
                    className="field"
                    value={applicationType}
                    onChange={(e) => setApplicationType(e.target.value)}
                  >
                    <option value="NEW">إصدار كارنيه جديد</option>
                    <option value="RENEW">تجديد كارنيه</option>
                  </select>
                </div>
                <div>
                  <label>اسم الجامعة</label>
                  <input
                    className="field"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="اكتب اسم الجامعة"
                    required
                  />
                </div>
              </div>

              <label>المستند المطلوب</label>
              <input
                id="student-document"
                className="field"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setStudentFile(e.target.files?.[0] || null)}
                required
              />

              <p style={{ color: '#77899a', fontSize: 13 }}>
                الصيغ المدعومة: PDF وJPG وPNG، بحد أقصى 10 ميجابايت.
              </p>

              <button className="btn btn-blue" type="submit" disabled={applicationBusy}>
                {applicationBusy ? 'جارٍ إرسال الطلب...' : 'إرسال الطلب'}
              </button>
            </form>

            {applicationMessage && <div className="message">{applicationMessage}</div>}

            <div style={{ marginTop: 30 }}>
              <h3>طلباتي السابقة</h3>
              {applications.length === 0 ? (
                <p style={{ color: '#77899a' }}>لا توجد طلبات حتى الآن.</p>
              ) : (
                applications.map((app) => (
                  <div className="app-row" key={app.id}>
                    <div>
                      <strong>
                        {app.application_type === 'RENEW'
                          ? 'تجديد كارنيه'
                          : 'إصدار كارنيه جديد'}
                      </strong>
                      <div style={{ color: '#77899a', fontSize: 13 }}>
                        {app.university_name || 'لم يتم تحديد الجامعة'}
                      </div>
                      <div style={{ color: '#77899a', fontSize: 12 }}>
                        {new Date(app.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="pill">{statusLabel(app.status)}</span>
                      {app.document_path && (
                        <button
                          className="btn btn-outline"
                          onClick={() => openDocument(app.document_path!)}
                        >
                          عرض المستند
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </section>

      <section className="section" id="stations">
        <h2 className="section-title">دليل محطات الأتوبيس الترددي</h2>
        <p className="section-sub">ابحث عن أي محطة من المحطات الـ29</p>

        <input
          className="field"
          style={{ maxWidth: 450 }}
          value={stationSearch}
          onChange={(e) => setStationSearch(e.target.value)}
          placeholder="ابحث باسم المحطة..."
        />

        <div className="station-grid">
          {filteredStations.map((station) => (
            <button
              className={`station ${selectedStation === station ? 'active' : ''}`}
              key={station}
              onClick={() => setSelectedStation(station)}
            >
              <small>محطة رقم {stations.indexOf(station) + 1}</small>
              <strong>{station}</strong>
            </button>
          ))}
        </div>

        {selectedStation && (
          <div className="panel">
            <h3>{selectedStation}</h3>
            <p>إحداثيات GPS الدقيقة لهذه المحطة لم تُعتمد بعد.</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedStation + ' BRT Cairo Egypt')}`}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#087fc1', fontWeight: 800 }}
            >
              البحث عن المحطة على خرائط Google
            </a>
          </div>
        )}
      </section>

      <footer className="footer">
        <strong>BRT SMART</strong>
        <div>المنظومة الرقمية الذكية لخدمات وإدارة الأتوبيس الترددي</div>
        <small>بوابة خدمات رقمية مستقلة — ليست موقعًا حكوميًا رسميًا</small>
      </footer>

      {showAuth && (
        <div className="modal-back" onClick={() => setShowAuth(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>
                {authMode === 'login' ? 'دخول المواطنين' : 'إنشاء حساب مواطن'}
              </h2>
              <button className="btn btn-outline" onClick={() => setShowAuth(false)}>
                إغلاق
              </button>
            </div>

            <form onSubmit={handleAuth} style={{ marginTop: 20 }}>
              {authMode === 'signup' && (
                <>
                  <label>الاسم بالكامل</label>
                  <input
                    className="field"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />

                  <label>رقم الهاتف</label>
                  <input
                    className="field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </>
              )}

              <label>البريد الإلكتروني</label>
              <input
                className="field"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>كلمة المرور</label>
              <input
                className="field"
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button className="btn btn-blue" style={{ width: '100%' }} type="submit" disabled={busy}>
                {busy ? 'جارٍ التنفيذ...' : authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: 18 }}>
              {authMode === 'login' ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟'}
              {' '}
              <button
                className="btn btn-outline"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'signup' : 'login')
                  setAuthMessage('')
                }}
              >
                {authMode === 'login' ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
              </button>
            </p>

            {authMessage && <div className="message">{authMessage}</div>}
          </div>
        </div>
      )}

      {loading && (
        <div style={{ position: 'fixed', bottom: 15, left: 15, background: '#092b50', color: 'white', padding: 10, borderRadius: 8 }}>
          جارٍ تحميل الحساب...
        </div>
      )}
    </div>
  )
}
