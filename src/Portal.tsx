import { useMemo, useState } from 'react'

const stations = [
  'إسكندرية الزراعي', 'أحمد عبد الرحيم', 'شبرا / بنها',
  'بهتيم', 'مسطرد', 'الخصوص', 'المرج', 'محمد نجيب',
  'مؤسسة الزكاة', 'إبراهيم عرابي', 'السلام', 'عدلي منصور',
  'طريق السويس', 'أكاديمية الشرطة', 'المشير طنطاوي', 'الجولف',
  'المعادي', 'زهراء المعادي', 'المقطم', 'الأوتوستراد',
  'الجزائر', 'الإمامين', 'الزهراء', 'البحر الأعظم',
  'العمرانية', 'الطالبية', 'المريوطية', 'المنصورية', 'صن كابيتال'
]

const services = [
  { icon: '🎫', title: 'حجز التذاكر', desc: 'احجز رحلتك واستلم تذكرتك الإلكترونية', tag: 'الرحلات' },
  { icon: '🎓', title: 'حجز كارنيهات الطلاب', desc: 'قدّم طلب حجز كارنيه الطلاب وتابع حالة طلبك', tag: 'خدمات الطلاب' },
  { icon: '📍', title: 'المحطات و GPS', desc: 'ابحث عن المحطات واعرف مواقعها ومساراتها', tag: 'دليل المحطات' },
  { icon: '📝', title: 'الشكاوى والبلاغات', desc: 'قدّم شكوى وتابع حالة البلاغ', tag: 'خدمة المواطنين' },
  { icon: '💡', title: 'المقترحات', desc: 'شاركنا أفكارك لتطوير خدمات BRT', tag: 'تواصل معنا' },
  { icon: '💼', title: 'الوظائف', desc: 'اكتشف فرص العمل وقدّم طلبك', tag: 'التوظيف' },
  { icon: '🔎', title: 'المفقودات', desc: 'استعلم عن المفقودات وسجّل بلاغًا', tag: 'المساعدة' },
  { icon: '♿', title: 'طلب المساعدة', desc: 'اطلب المساعدة أثناء رحلتك', tag: 'إمكانية الوصول' },
]

export default function Portal({ onAdminClick }: { onAdminClick?: () => void }) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  const filteredStations = useMemo(
    () => stations.filter(s => s.includes(search.trim())),
    [search]
  )

  return (
    <main className="brt" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box}
        .brt{font-family:Cairo,Arial,sans-serif;background:#f4f8fd;color:#102d4c;min-height:100vh}
        .brt button,.brt input{font-family:inherit}
        .header{background:#fff;border-bottom:1px solid #e4edf6}
        .nav{max-width:1320px;margin:auto;padding:15px 25px;display:flex;align-items:center;justify-content:space-between;gap:20px}
        .logo{display:flex;align-items:center;gap:12px}
        .logo-icon{width:48px;height:48px;border-radius:13px;background:#e8f3ff;display:grid;place-items:center;font-size:28px}
        .logo-name{font-size:23px;font-weight:900;color:#07549b;line-height:1.2}
        .logo-sub{font-size:10px;color:#627b96}
        .navlinks{display:flex;gap:25px;align-items:center;font-size:13px;font-weight:700}
        .navlinks a{color:#284965;text-decoration:none}
        .admin{border:0;border-radius:9px;background:#07549b;color:white;padding:12px 20px;font-weight:800;cursor:pointer}
        .hero{background:linear-gradient(110deg,#052c55,#075ba5);color:white;overflow:hidden}
        .hero-inner{max-width:1320px;margin:auto;display:grid;grid-template-columns:1.15fr .85fr;min-height:440px;align-items:center;padding:35px 25px;gap:35px}
        .hero-photo{height:350px;border-radius:20px;overflow:hidden;background:#dce9f5;box-shadow:0 20px 55px #001d3c66}
        .hero-photo img{width:100%;height:100%;object-fit:cover;display:block}
        .eyebrow{font-size:12px;color:#9ed4ff;font-weight:800;letter-spacing:1.5px}
        .hero h1{font-size:clamp(32px,4vw,53px);line-height:1.45;margin:13px 0;font-weight:900}
        .hero h1 span{color:#91d0ff}
        .hero p{color:#d7eaff;font-size:15px;line-height:2;margin:0 0 23px;max-width:570px}
        .hero-actions{display:flex;gap:12px;flex-wrap:wrap}
        .hero-actions button{padding:13px 22px;border-radius:9px;font-weight:800;cursor:pointer}
        .hero-main{background:white;color:#07549b;border:0}
        .hero-alt{background:transparent;color:white;border:1px solid #8abce8}
        .quick{max-width:1320px;margin:-28px auto 0;position:relative;z-index:1;padding:0 25px}
        .quick-inner{background:white;border:1px solid #e2edf7;border-radius:16px;box-shadow:0 12px 35px #143a5d16;display:grid;grid-template-columns:repeat(4,1fr);overflow:hidden}
        .quick-item{padding:18px 20px;display:flex;align-items:center;gap:13px;border-left:1px solid #edf2f8}
        .quick-icon{width:43px;height:43px;border-radius:12px;background:#eaf4ff;display:grid;place-items:center;font-size:22px}
        .quick-item strong{font-size:13px;display:block}
        .quick-item small{font-size:10px;color:#71879d}
        .section{max-width:1320px;margin:auto;padding:55px 25px}
        .section-head{text-align:center;margin-bottom:28px}
        .kicker{color:#1478c5;font-size:11px;font-weight:900;letter-spacing:1px}
        .section h2{font-size:29px;margin:6px 0;font-weight:900;color:#10385f}
        .section-head p{color:#71869b;font-size:13px;margin:5px 0}
        .services{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
        .service{background:white;border:1px solid #e3edf7;border-radius:14px;padding:22px;text-align:right;cursor:pointer;min-height:180px;transition:.2s;box-shadow:0 4px 15px #153c5b08}
        .service:hover{transform:translateY(-4px);border-color:#8fc5f0;box-shadow:0 12px 25px #153c5b15}
        .service-icon{width:48px;height:48px;border-radius:13px;background:#eaf4ff;display:grid;place-items:center;font-size:25px;margin-bottom:14px}
        .service strong{font-size:16px;display:block}
        .service p{font-size:11px;color:#71869b;line-height:1.9;margin:7px 0 12px}
        .service small{color:#0874bd;font-weight:800;font-size:10px}
        .station-section{background:#eaf3fc;border-top:1px solid #dceaf7;border-bottom:1px solid #dceaf7}
        .station-layout{max-width:1270px;margin:auto;padding:45px 25px;display:grid;grid-template-columns:1fr 1fr;gap:25px;align-items:stretch}
        .station-panel,.map-panel{background:white;border:1px solid #dce8f4;border-radius:16px;padding:23px;box-shadow:0 7px 25px #183c5b0b}
        .station-panel h3,.map-panel h3{margin:0 0 7px;font-size:20px}
        .muted{font-size:12px;color:#72869b;line-height:1.9}
        .station-search{width:100%;padding:12px 14px;border:1px solid #dce7f2;border-radius:9px;margin:15px 0;outline:none}
        .station-search:focus{border-color:#1680cf}
        .station-list{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:265px;overflow:auto}
        .station-row{padding:10px;border:1px solid #edf1f6;border-radius:8px;font-size:11px;display:flex;gap:8px;align-items:center}
        .station-number{background:#eaf4ff;color:#075da7;border-radius:6px;padding:3px 7px;font-weight:900}
        .map-visual{margin-top:15px;border-radius:12px;min-height:235px;background:linear-gradient(135deg,#dceefa,#eff6fc);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:25px;color:#14558a}
        .map-symbol{font-size:54px}
        .map-visual strong{font-size:17px;margin:8px}
        .map-visual p{font-size:11px;line-height:1.9;color:#607b96;max-width:340px}
        .map-link{display:inline-block;background:#075ba5;color:white;text-decoration:none;border-radius:8px;padding:11px 17px;font-size:12px;font-weight:800;margin-top:8px}
        .student-banner{max-width:1270px;margin:45px auto;padding:0 25px}
        .student-inner{background:linear-gradient(110deg,#07325e,#0874bd);color:white;border-radius:17px;padding:27px 30px;display:flex;justify-content:space-between;align-items:center;gap:20px}
        .student-inner h3{margin:0;font-size:22px}
        .student-inner p{font-size:12px;color:#d8eaff;margin:7px 0 0}
        .student-inner button{background:white;color:#07549b;border:0;border-radius:9px;padding:12px 20px;font-weight:900;cursor:pointer;white-space:nowrap}
        .footer{background:#061e39;color:#c6d8e9;padding:30px 25px}
        .footer-inner{max-width:1270px;margin:auto;display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap;font-size:11px}
        .modal-bg{position:fixed;inset:0;background:#06182dcc;z-index:5;display:grid;place-items:center;padding:20px}
        .modal{background:white;border-radius:15px;padding:28px;max-width:420px;width:100%;text-align:center}
        .modal h3{margin:0 0 10px}
        .modal p{font-size:13px;color:#6c8197;line-height:2}
        .modal button{border:0;border-radius:8px;background:#075ba5;color:white;padding:11px 25px;font-weight:800;cursor:pointer}
        @media(max-width:900px){.navlinks{display:none}.hero-inner{grid-template-columns:1fr}.hero-photo{height:280px}.quick-inner{grid-template-columns:repeat(2,1fr)}.services{grid-template-columns:repeat(2,1fr)}.station-layout{grid-template-columns:1fr}}
        @media(max-width:540px){.nav{padding:12px 15px}.logo-name{font-size:19px}.admin{padding:10px 12px;font-size:11px}.hero-inner{padding:28px 17px}.hero-photo{height:205px}.hero h1{font-size:32px}.quick{padding:0 13px}.quick-inner{grid-template-columns:1fr 1fr}.quick-item{padding:12px 9px;gap:8px}.quick-item strong{font-size:10px}.quick-item small{font-size:9px}.section{padding:40px 15px}.section h2{font-size:24px}.services{gap:9px}.service{padding:14px;min-height:175px}.service strong{font-size:13px}.station-layout{padding:35px 14px}.station-list{grid-template-columns:1fr}.student-inner{margin:0 14px;padding:22px;flex-direction:column;align-items:flex-start}.student-banner{padding:0;margin:35px 0}.footer-inner{flex-direction:column}}
      `}</style>

      <header className="header">
        <div className="nav">
          <div className="logo">
            <div className="logo-icon">🚌</div>
            <div>
              <div className="logo-name">BRT SMART</div>
              <div className="logo-sub">المنظومة الرقمية الذكية للأتوبيس الترددي</div>
            </div>
          </div>
          <nav className="navlinks">
            <a href="#home">الرئيسية</a>
            <a href="#services">الخدمات الإلكترونية</a>
            <a href="#stations">المحطات و GPS</a>
            <a href="#about">عن المنظومة</a>
          </nav>
          <button className="admin" onClick={onAdminClick}>🔐 دخول الإدارة</button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-inner">
          <div>
            <div className="eyebrow">BRT SMART · SMART MOBILITY PLATFORM</div>
            <h1>تنقّل أذكى،<br/><span>وخدمات أسهل.</span></h1>
            <p>بوابتك الرقمية لخدمات الأتوبيس الترددي. احجز تذكرتك، تابع طلباتك، واكتشف المحطات والخدمات من مكان واحد.</p>
            <div className="hero-actions">
              <button className="hero-main" onClick={() => document.getElementById('services')?.scrollIntoView({behavior:'smooth'})}>اكتشف الخدمات ←</button>
              <button className="hero-alt" onClick={() => document.getElementById('stations')?.scrollIntoView({behavior:'smooth'})}>استكشف المحطات</button>
            </div>
          </div>
          <div className="hero-photo">
            <img src="https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600" alt="الأتوبيس الترددي المصري MCV BRT"/>
          </div>
        </div>
      </section>

      <div className="quick">
        <div className="quick-inner">
          <div className="quick-item"><div className="quick-icon">🚌</div><div><strong>شبكة محطات متكاملة</strong><small>29 محطة على المسار</small></div></div>
          <div className="quick-item"><div className="quick-icon">🎓</div><div><strong>حجز كارنيهات الطلاب</strong><small>خدمات حجز الكارنيهات</small></div></div>
          <div className="quick-item"><div className="quick-icon">📍</div><div><strong>دليل المحطات</strong><small>البحث عن المحطة المطلوبة</small></div></div>
          <div className="quick-item"><div className="quick-icon">🔒</div><div><strong>بوابة الإدارة</strong><small>دخول آمن للموظفين</small></div></div>
        </div>
      </div>

      <section className="section" id="services">
        <div className="section-head">
          <div className="kicker">BRT DIGITAL SERVICES</div>
          <h2>خدماتنا الإلكترونية</h2>
          <p>جميع خدمات المواطنين في بوابة واحدة سهلة الاستخدام</p>
        </div>
        <div className="services">
          {services.map(item => (
            <button className="service" key={item.title} onClick={() => setSelected(item.title)}>
              <div className="service-icon">{item.icon}</div>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
              <small>{item.tag} ←</small>
            </button>
          ))}
        </div>
      </section>

      <section className="station-section" id="stations">
        <div className="station-layout">
          <div className="station-panel">
            <div className="kicker">STATION DIRECTORY</div>
            <h3>دليل محطات BRT</h3>
            <p className="muted">ابحث في المحطات الـ29 حسب ترتيب المسار.</p>
            <input className="station-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث باسم المحطة..."/>
            <div className="station-list">
              {filteredStations.map(name => (
                <div className="station-row" key={name}>
                  <span className="station-number">{stations.indexOf(name) + 1}</span>
                  <span>{name}</span>
                </div>
              ))}
              {filteredStations.length === 0 && <p className="muted">لا توجد محطة بهذا الاسم.</p>}
            </div>
          </div>
          <div className="map-panel">
            <div className="kicker">GPS STATION MAP</div>
            <h3>مواقع المحطات على الخريطة</h3>
            <div className="map-visual">
              <div className="map-symbol">📍</div>
              <strong>خريطة مواقع محطات BRT</strong>
              <p>سيتم إظهار مواقع GPS الدقيقة بعد إدخال واعتماد إحداثيات المحطات. لا نعرض مواقع تقديرية باعتبارها مواقع حقيقية.</p>
              <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=BRT+Cairo+Ring+Road" target="_blank" rel="noreferrer">فتح خرائط Google ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section className="student-banner">
        <div className="student-inner">
          <div>
            <h3>🎓 حجز كارنيهات الطلاب</h3>
            <p>قدّم طلب حجز كارنيه الطلاب وتابع حالة طلبك من خلال بوابة BRT SMART.</p>
          </div>
          <button onClick={() => setSelected('حجز كارنيهات الطلاب')}>احجز كارنيهك الآن ←</button>
        </div>
      </section>

      <footer className="footer" id="about">
        <div className="footer-inner">
          <strong style={{color:'white'}}>BRT SMART</strong>
          <span>المنظومة الرقمية الذكية لخدمات الأتوبيس الترددي</span>
          <span>بوابة الخدمات الإلكترونية للمواطنين</span>
          <span>© BRT SMART</span>
        </div>
      </footer>

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{selected}</h3>
            <p>تم تجهيز مدخل الخدمة في البوابة. سيتم ربط نموذج الخدمة بقاعدة بيانات BRT SMART وتفعيل التقديم والمتابعة في مرحلة التنفيذ.</p>
            <button onClick={() => setSelected(null)}>إغلاق</button>
          </div>
        </div>
      )}
    </main>
  )
}
