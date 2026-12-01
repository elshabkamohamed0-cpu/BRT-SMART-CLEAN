import { useState } from 'react'

const services = [
  { icon: '▣', title: 'حجز التذاكر', desc: 'احجز رحلتك واحتفظ بتذكرتك الإلكترونية', tag: 'الرحلات' },
  { icon: '✉', title: 'الشكاوى والبلاغات', desc: 'قدّم شكوى وتابع آخر التحديثات', tag: 'خدمة العملاء' },
  { icon: '◎', title: 'المحطات والمسارات', desc: 'اكتشف المحطات وخطوط الأتوبيس الترددي', tag: 'دليل الرحلات' },
  { icon: '▤', title: 'الكارت الطلابي', desc: 'قدّم طلب إصدار أو تجديد الكارت الطلابي', tag: 'الطلاب' },
  { icon: '⌕', title: 'المفقودات', desc: 'استعلم عن المفقودات أو سجّل بلاغًا', tag: 'المساعدة' },
  { icon: '♧', title: 'الوظائف', desc: 'تعرّف على فرص العمل وقدّم طلبك', tag: 'التوظيف' },
  { icon: '＋', title: 'طلب المساعدة', desc: 'اطلب المساعدة لتجربة تنقّل أكثر سهولة', tag: 'إمكانية الوصول' },
  { icon: '◇', title: 'المقترحات', desc: 'شاركنا أفكارك لتطوير خدمات BRT', tag: 'شاركنا رأيك' },
]

export default function Portal({ onAdminClick }: { onAdminClick?: () => void }) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="portal" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        .portal { font-family: 'Cairo', Arial, sans-serif; color: #142b45; background: #f5f8fc; min-height: 100vh; }
        .portal button { font-family: inherit; }
        .topbar { background: #071d35; color: white; }
        .nav { max-width: 1240px; margin: auto; padding: 16px 26px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
        .brand { display:flex; align-items:center; gap:12px; }
        .brand-mark { width:45px; height:45px; border-radius:12px; background:#1676c5; display:grid; place-items:center; font-size:23px; font-weight:900; }
        .brand-name { font-size:23px; font-weight:900; letter-spacing:1px; line-height:1.2; }
        .brand-sub { font-size:10px; color:#a9c6e2; margin-top:4px; }
        .nav-links { display:flex; align-items:center; gap:27px; color:#d7e5f3; font-size:13px; }
        .nav-links a { color:inherit; text-decoration:none; }
        .admin-btn { border:1px solid #4b8dc7; background:#1269b1; color:white; border-radius:8px; padding:10px 18px; font-weight:800; cursor:pointer; }
        .hero-wrap { background:linear-gradient(115deg,#061b32,#0b3965 60%,#105b98); color:white; overflow:hidden; }
        .hero { max-width:1240px; margin:auto; padding:58px 26px 64px; display:grid; grid-template-columns:1fr 1.05fr; align-items:center; gap:35px; min-height:390px; }
        .eyebrow { color:#82c7ff; font-size:12px; font-weight:800; letter-spacing:2px; }
        .hero h1 { font-size:clamp(32px,4.3vw,53px); line-height:1.45; margin:14px 0; font-weight:900; }
        .hero p { color:#d3e4f5; font-size:15px; line-height:2.1; max-width:510px; margin:0 0 23px; }
        .hero-actions { display:flex; gap:12px; flex-wrap:wrap; }
        .primary-btn,.secondary-btn { padding:12px 23px; border-radius:8px; font-weight:800; cursor:pointer; }
        .primary-btn { background:#fff; color:#07528e; border:1px solid white; }
        .secondary-btn { background:transparent; color:white; border:1px solid #8bb8df; }
        .hero-visual { min-height:275px; border-radius:18px; background:linear-gradient(0deg,rgba(3,19,35,.45),rgba(3,19,35,.05)),url('/brt-bus.jpg') center/cover no-repeat,linear-gradient(135deg,#1a6195,#092744); border:1px solid #ffffff30; box-shadow:0 22px 55px #00101f55; position:relative; overflow:hidden; }
        .visual-label { position:absolute; bottom:18px; right:18px; background:#061c32d9; border:1px solid #ffffff35; border-radius:9px; padding:10px 15px; font-size:12px; font-weight:700; }
        .trust-strip { background:white; border-bottom:1px solid #e6edf5; }
        .trust-inner { max-width:1240px; margin:auto; padding:17px 26px; display:flex; justify-content:space-between; gap:16px; flex-wrap:wrap; color:#42617e; font-size:12px; font-weight:700; }
        .section { max-width:1240px; margin:auto; padding:52px 26px 62px; }
        .section-head { display:flex; justify-content:space-between; align-items:end; gap:15px; margin-bottom:25px; }
        .section-kicker { color:#1676c5; font-size:11px; font-weight:900; }
        .section h2 { font-size:27px; margin:5px 0 0; font-weight:900; }
        .section-desc { color:#71849a; font-size:13px; margin:7px 0 0; }
        .service-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; }
        .service-card { background:white; border:1px solid #e5edf5; border-radius:13px; padding:21px; text-align:right; cursor:pointer; min-height:175px; transition:transform .2s,box-shadow .2s,border-color .2s; }
        .service-card:hover { transform:translateY(-4px); border-color:#9bc8ed; box-shadow:0 12px 28px #183c5c12; }
        .service-icon { width:43px; height:43px; border-radius:11px; display:grid; place-items:center; color:#1269b1; background:#eaf4fd; font-size:23px; font-weight:800; margin-bottom:15px; }
        .service-title { font-size:15px; font-weight:900; color:#183957; }
        .service-desc { font-size:11px; line-height:1.9; color:#74879b; margin-top:7px; }
        .service-tag { display:inline-block; margin-top:12px; font-size:10px; color:#1676c5; background:#eff7fd; padding:4px 9px; border-radius:20px; }
        .info-band { max-width:1188px; margin:0 auto 55px; background:#e8f2fb; border:1px solid #d7e8f7; border-radius:15px; padding:23px 27px; display:flex; justify-content:space-between; align-items:center; gap:20px; }
        .info-band strong { font-size:17px; }
        .info-band p { margin:5px 0 0; color:#647d95; font-size:12px; }
        .info-band button { border:0; border-radius:8px; background:#1269b1; color:white; padding:11px 18px; font-weight:800; cursor:pointer; white-space:nowrap; }
        .footer { background:#071d35; color:#b9cde0; padding:28px 26px; }
        .footer-inner { max-width:1188px; margin:auto; display:flex; justify-content:space-between; gap:15px; flex-wrap:wrap; font-size:11px; }
        .modal-backdrop { position:fixed; inset:0; z-index:10; background:#06182dcc; display:grid; place-items:center; padding:20px; }
        .modal { background:white; border-radius:15px; padding:28px; max-width:410px; width:100%; text-align:center; box-shadow:0 20px 60px #0004; }
        .modal h3 { margin:0 0 10px; font-size:21px; }
        .modal p { color:#71849a; font-size:13px; line-height:2; }
        .modal button { background:#1269b1; color:white; border:0; border-radius:8px; padding:10px 25px; font-weight:800; cursor:pointer; }
        @media(max-width:850px) { .hero { grid-template-columns:1fr; padding-top:42px; } .hero-visual { min-height:230px; } .service-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .nav-links { display:none; } .info-band { margin:0 18px 35px; } }
        @media(max-width:520px) { .nav { padding:13px 17px; } .brand-name { font-size:19px; } .admin-btn { padding:9px 12px; font-size:11px; } .hero { padding:38px 19px 42px; } .hero h1 { font-size:32px; } .hero-visual { min-height:190px; } .section { padding:38px 17px; } .section h2 { font-size:23px; } .service-grid { gap:10px; } .service-card { padding:15px; min-height:170px; } .service-title { font-size:13px; } .service-desc { font-size:10px; } .info-band { align-items:flex-start; flex-direction:column; } }
      `}</style>

      <header className="topbar">
        <div className="nav">
          <div className="brand">
            <div className="brand-mark">B</div>
            <div>
              <div className="brand-name">BRT SMART</div>
              <div className="brand-sub">المنظومة الرقمية الذكية للأتوبيس الترددي</div>
            </div>
          </div>
          <nav className="nav-links">
            <a href="#home">الرئيسية</a>
            <a href="#services">الخدمات الإلكترونية</a>
            <a href="#about">عن المنظومة</a>
          </nav>
          <button className="admin-btn" onClick={onAdminClick}>دخول الإدارة ↗</button>
        </div>
      </header>

      <section className="hero-wrap" id="home">
        <div className="hero">
          <div>
            <div className="eyebrow">SMART MOBILITY • BRT E-SERVICES</div>
            <h1>تنقّل أذكى،<br />وخدمات أسهل.</h1>
            <p>منصة رقمية موحّدة لخدمات الأتوبيس الترددي. احجز تذكرتك، تعرّف على المحطات، وتابع طلباتك من مكان واحد.</p>
            <div className="hero-actions">
              <button className="primary-btn" onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>اكتشف الخدمات ←</button>
              <button className="secondary-btn" onClick={onAdminClick}>بوابة الموظفين</button>
            </div>
          </div>
          <div className="hero-visual" role="img" aria-label="صورة الأتوبيس الترددي">
            <div className="visual-label">BRT SMART · منظومة تنقّل ذكية</div>
          </div>
        </div>
      </section>

      <div className="trust-strip">
        <div className="trust-inner">
          <span>◈ خدمات رقمية موحّدة</span>
          <span>◈ متابعة الطلبات</span>
          <span>◈ معلومات المحطات والرحلات</span>
          <span>◈ تجربة استخدام سهلة</span>
        </div>
      </div>

      <section className="section" id="services">
        <div className="section-head">
          <div>
            <div className="section-kicker">خدمات BRT SMART</div>
            <h2>كل خدماتك في مكان واحد</h2>
            <p className="section-desc">اختر الخدمة المناسبة وابدأ طلبك إلكترونيًا.</p>
          </div>
        </div>
        <div className="service-grid">
          {services.map(service => (
            <button className="service-card" key={service.title} onClick={() => setSelected(service.title)}>
              <div className="service-icon">{service.icon}</div>
              <div className="service-title">{service.title}</div>
              <div className="service-desc">{service.desc}</div>
              <span className="service-tag">{service.tag}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="info-band" id="about">
        <div>
          <strong>بوابتك الرقمية لخدمات الأتوبيس الترددي</strong>
          <p>خدمات ومعلومات منظمة لتسهيل تجربتك قبل الرحلة وأثناءها وبعدها.</p>
        </div>
        <button onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>استعرض الخدمات</button>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <span><strong style={{ color: 'white' }}>BRT SMART</strong> — المنظومة الرقمية الذكية للأتوبيس الترددي</span>
          <span>© BRT SMART · جميع الحقوق محفوظة</span>
        </div>
      </footer>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{selected}</h3>
            <p>واجهة الخدمة جاهزة للتصميم. سيتم ربطها بقاعدة البيانات وتفعيل إجراءاتها في مرحلة تنفيذ الخدمة.</p>
            <button onClick={() => setSelected(null)}>حسنًا</button>
          </div>
        </div>
      )}
    </div>
  )
}
