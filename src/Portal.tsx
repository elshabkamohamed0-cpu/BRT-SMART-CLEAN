import { useMemo, useState } from 'react'

type Station = {
  id: number
  name: string
}

const stations: Station[] = [
  { id: 1, name: 'إسكندرية الزراعي' },
  { id: 2, name: 'أحمد عبد الرحيم' },
  { id: 3, name: 'شبرا / بنها' },
  { id: 4, name: 'بهتيم' },
  { id: 5, name: 'مسطرد' },
  { id: 6, name: 'الخصوص' },
  { id: 7, name: 'المرج' },
  { id: 8, name: 'محمد نجيب' },
  { id: 9, name: 'مؤسسة الزكاة' },
  { id: 10, name: 'إبراهيم عرابي' },
  { id: 11, name: 'السلام' },
  { id: 12, name: 'عدلي منصور' },
  { id: 13, name: 'طريق السويس' },
  { id: 14, name: 'أكاديمية الشرطة' },
  { id: 15, name: 'المشير طنطاوي' },
  { id: 16, name: 'الجولف' },
  { id: 17, name: 'المعادي' },
  { id: 18, name: 'زهراء المعادي' },
  { id: 19, name: 'المقطم' },
  { id: 20, name: 'الأوتوستراد' },
  { id: 21, name: 'الجزائر' },
  { id: 22, name: 'الإمامين' },
  { id: 23, name: 'الزهراء' },
  { id: 24, name: 'البحر الأعظم' },
  { id: 25, name: 'العمرانية' },
  { id: 26, name: 'الطالبية' },
  { id: 27, name: 'المريوطية' },
  { id: 28, name: 'المنصورية' },
  { id: 29, name: 'صن كابيتال' },
]

const services = [
  { icon: '🎫', title: 'حجز التذاكر', desc: 'احجز تذكرتك إلكترونيًا وتابع رحلتك', color: 'blue' },
  { icon: '🎓', title: 'حجز كارنيهات الطلاب', desc: 'قدّم طلب إصدار أو تجديد كارنيه الطالب', color: 'cyan' },
  { icon: '📢', title: 'الشكاوى والبلاغات', desc: 'أرسل شكواك وتابع حالة الطلب', color: 'blue' },
  { icon: '💡', title: 'المقترحات', desc: 'شاركنا أفكارك لتطوير خدمات BRT', color: 'purple' },
  { icon: '💼', title: 'الوظائف', desc: 'تعرّف على فرص العمل وقدّم طلبك', color: 'cyan' },
  { icon: '🧳', title: 'المفقودات', desc: 'استعلم عن المفقودات أو سجّل بلاغًا', color: 'orange' },
  { icon: '♿', title: 'طلب المساعدة', desc: 'اطلب المساعدة أثناء رحلتك', color: 'green' },
  { icon: '🔔', title: 'متابعة الطلبات', desc: 'تابع آخر تحديثات طلباتك', color: 'purple' },
]

type PortalProps = {
  onAdminClick?: () => void
}

export default function Portal({ onAdminClick }: PortalProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Station | null>(null)
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const filteredStations = useMemo(
    () => stations.filter(s => s.name.includes(search.trim())),
    [search]
  )

  const openService = (name: string) => {
    setNotice(`سيتم تفعيل خدمة ${name} وربطها بنظام الطلبات.`)
  }

  const mapSearch = (station: Station) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `محطة الأتوبيس الترددي ${station.name} مصر`
    )}`

  return (
    <div dir="rtl" className="brt-site">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box}
        html{scroll-behavior:smooth}
        body{margin:0}
        .brt-site{font-family:'Cairo',sans-serif;background:#f3f7fc;color:#102d53;min-height:100vh}
        .brt-wrap{width:min(1240px,92%);margin:auto}
        .brt-header{background:#062d5d;color:white;position:relative;z-index:5;box-shadow:0 5px 22px #001c3d25}
        .brt-nav{min-height:82px;display:flex;align-items:center;justify-content:space-between;gap:22px}
        .brt-brand{display:flex;align-items:center;gap:12px;color:white;text-decoration:none}
        .brt-brand-mark{width:52px;height:52px;border-radius:15px;background:#fff;color:#0864b8;display:grid;place-items:center;font-size:27px;font-weight:900}
        .brt-brand strong{font-size:23px;line-height:1.2;display:block;letter-spacing:.5px}
        .brt-brand small{font-size:11px;color:#c6def8}
        .brt-links{display:flex;align-items:center;gap:27px}
        .brt-links a{color:#e8f3ff;text-decoration:none;font-size:13px;font-weight:700;transition:.2s}
        .brt-links a:hover{color:#54c8ff}
        .brt-admin{border:1px solid #65bfff;background:#0875cf;color:white;border-radius:30px;padding:11px 19px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
        .brt-mobile{display:none;background:transparent;color:white;border:0;font-size:27px;cursor:pointer}
        .brt-hero{position:relative;overflow:hidden;background:#052c5b;color:white;min-height:440px}
        .brt-hero-grid{display:grid;grid-template-columns:1.08fr .92fr;min-height:440px;align-items:center;gap:20px}
        .brt-hero-copy{padding:55px 0 65px;position:relative;z-index:2}
        .brt-eyebrow{display:inline-flex;align-items:center;gap:8px;background:#ffffff17;border:1px solid #ffffff30;color:#a8e6ff;border-radius:30px;padding:8px 15px;font-size:12px;font-weight:800}
        .brt-hero h1{font-size:clamp(36px,5vw,58px);line-height:1.35;margin:20px 0 13px;font-weight:900}
        .brt-hero h1 span{color:#55d2ff}
        .brt-hero-copy p{color:#d6e8fa;font-size:16px;line-height:2;max-width:520px;margin:0 0 25px}
        .brt-primary{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(110deg,#00a9ed,#0870d5);color:white;text-decoration:none;border:0;border-radius:30px;padding:13px 24px;font:inherit;font-size:14px;font-weight:900;box-shadow:0 10px 25px #008de455;cursor:pointer}
        .brt-secondary{display:inline-flex;align-items:center;gap:8px;border:1px solid #ffffff70;color:white;text-decoration:none;border-radius:30px;padding:12px 20px;font-size:13px;font-weight:800;margin-right:9px}
        .brt-hero-photo{height:390px;position:relative;align-self:end;display:flex;align-items:center}
        .brt-hero-photo:before{content:'';position:absolute;inset:30px -30px 0 0;background:linear-gradient(135deg,#0876c9,#00b6e8);border-radius:45% 18% 0 0;opacity:.28;transform:skewX(-8deg)}
        .brt-hero-photo img{position:relative;width:100%;height:330px;object-fit:cover;border-radius:28px 28px 0 0;box-shadow:0 20px 50px #00152d80}
        .brt-photo-note{position:absolute;bottom:15px;right:15px;background:#062d5ddd;color:white;padding:8px 13px;border-radius:20px;font-size:10px}
        .brt-stats{position:relative;margin-top:-34px;z-index:3}
        .brt-stats-inner{background:white;border-radius:20px;box-shadow:0 12px 35px #0a37651a;display:grid;grid-template-columns:repeat(4,1fr);padding:19px 12px}
        .brt-stat{display:flex;align-items:center;justify-content:center;gap:13px;border-left:1px solid #e0eaf4;padding:5px 12px}
        .brt-stat:last-child{border:0}
        .brt-stat-icon{width:46px;height:46px;border-radius:14px;background:#e9f5ff;color:#0875c9;display:grid;place-items:center;font-size:23px}
        .brt-stat strong{display:block;font-size:16px;color:#0a3768}
        .brt-stat small{font-size:11px;color:#71839b}
        .brt-section{padding:68px 0 12px}
        .brt-section-head{text-align:center;margin-bottom:28px}
        .brt-kicker{font-size:12px;font-weight:900;color:#0786d8}
        .brt-section-head h2{font-size:29px;margin:5px 0;color:#082f60;font-weight:900}
        .brt-section-head p{margin:0;color:#71839b;font-size:13px}
        .brt-service-layout{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
        .brt-service{background:white;border:1px solid #e8eff7;border-radius:17px;padding:22px 19px;min-height:180px;text-align:right;box-shadow:0 5px 18px #173d6510;transition:.22s;cursor:pointer;font-family:inherit;color:inherit}
        .brt-service:hover{transform:translateY(-5px);box-shadow:0 14px 28px #173d651b;border-color:#9bd8ff}
        .brt-service-icon{width:51px;height:51px;border-radius:15px;background:#e8f5ff;display:grid;place-items:center;font-size:25px;margin-bottom:13px}
        .brt-service h3{font-size:16px;margin:0 0 5px;font-weight:900;color:#103765}
        .brt-service p{font-size:12px;line-height:1.8;color:#77879c;margin:0}
        .brt-service-more{font-size:11px;color:#0879c9;font-weight:900;display:block;margin-top:12px}
        .brt-feature{background:linear-gradient(110deg,#06336a,#0878c6);border-radius:23px;color:white;padding:30px;display:flex;align-items:center;justify-content:space-between;gap:20px;overflow:hidden;position:relative}
        .brt-feature h2{font-size:25px;margin:0 0 7px}
        .brt-feature p{font-size:13px;color:#d3e9fb;margin:0}
        .brt-feature .brt-primary{background:white;color:#07518e;box-shadow:none;white-space:nowrap}
        .brt-stations{display:grid;grid-template-columns:.9fr 1.1fr;gap:22px;align-items:stretch}
        .brt-station-panel{background:white;border:1px solid #e4edf6;border-radius:20px;padding:23px;box-shadow:0 7px 24px #173d650d}
        .brt-station-panel h3{font-size:20px;margin:0 0 5px;color:#0a3568}
        .brt-station-panel>p{font-size:12px;color:#8290a2;margin:0 0 17px}
        .brt-search{width:100%;border:1px solid #dce7f2;border-radius:12px;padding:13px 15px;font:inherit;font-size:13px;outline:none;background:#f9fbfe}
        .brt-search:focus{border-color:#159ce6;box-shadow:0 0 0 3px #159ce619}
        .brt-station-list{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:16px;max-height:365px;overflow:auto;padding-left:3px}
        .brt-station{display:flex;align-items:center;gap:9px;border:1px solid #eaf0f7;border-radius:11px;background:#fbfdff;padding:9px;text-align:right;font:inherit;cursor:pointer;color:#24476c;min-width:0}
        .brt-station:hover,.brt-station.active{background:#eaf6ff;border-color:#65b9ed}
        .brt-station-num{width:27px;height:27px;flex-shrink:0;display:grid;place-items:center;border-radius:50%;background:#087bce;color:white;font-size:11px;font-weight:900}
        .brt-station-name{font-size:11px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .brt-map-panel{background:linear-gradient(145deg,#eaf5ff,#d9eafa);border-radius:20px;min-height:460px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
        .brt-map-art{position:absolute;inset:0;opacity:.55;background-image:linear-gradient(30deg,transparent 47%,#9fc7e7 48%,#9fc7e7 50%,transparent 51%),linear-gradient(120deg,transparent 47%,#b3d3ec 48%,#b3d3ec 50%,transparent 51%);background-size:90px 90px}
        .brt-map-content{position:relative;z-index:1}
        .brt-map-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
        .brt-map-top h3{font-size:20px;margin:0;color:#07356b}
        .brt-map-top span{font-size:11px;background:white;padding:7px 12px;border-radius:20px;color:#0874bd;font-weight:900}
        .brt-route-visual{position:relative;min-height:230px;display:flex;align-items:center;justify-content:center}
        .brt-route-line{width:78%;height:5px;background:#1688d4;border-radius:20px;transform:rotate(-13deg);position:absolute;box-shadow:0 0 0 5px #1688d41a}
        .brt-route-dot{position:absolute;width:17px;height:17px;background:#fff;border:5px solid #087bd0;border-radius:50%;box-shadow:0 3px 9px #164f7b40}
        .brt-route-dot:nth-child(2){top:35%;right:17%}
        .brt-route-dot:nth-child(3){top:53%;right:34%}
        .brt-route-dot:nth-child(4){top:62%;right:51%}
        .brt-route-dot:nth-child(5){top:72%;right:69%}
        .brt-route-dot:nth-child(6){top:79%;right:84%}
        .brt-selected{background:white;border:1px solid #d8e9f8;border-radius:15px;padding:15px;box-shadow:0 5px 15px #0d3b6610}
        .brt-selected strong{display:block;font-size:14px;color:#0a3567}
        .brt-selected small{display:block;color:#8291a2;font-size:11px;margin:4px 0 10px}
        .brt-map-link{display:inline-flex;background:#0874c4;color:white;text-decoration:none;border-radius:25px;padding:9px 15px;font-size:11px;font-weight:900}
        .brt-map-warning{font-size:10px;color:#71869b;margin-top:9px;line-height:1.7}
        .brt-footer{margin-top:65px;background:#052b59;color:white;padding:27px 0}
        .brt-footer-inner{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}
        .brt-footer strong{font-size:17px}
        .brt-footer p{font-size:11px;color:#c2d9ee;margin:4px 0 0}
        .brt-footer small{font-size:10px;color:#b9cfe4}
        .brt-modal-back{position:fixed;inset:0;background:#00172dbb;z-index:20;display:grid;place-items:center;padding:20px}
        .brt-modal{background:white;border-radius:20px;padding:25px;width:min(420px,100%);box-shadow:0 20px 70px #00152d55}
        .brt-modal h3{margin:0 0 9px;color:#0a3567}
        .brt-modal p{font-size:13px;color:#71839a;line-height:1.8}
        .brt-modal button{border:0;background:#0875c8;color:white;padding:10px 20px;border-radius:25px;font:inherit;font-weight:800;cursor:pointer}
        @media(max-width:900px){
          .brt-links{gap:13px}.brt-links a{font-size:11px}
          .brt-hero-grid{grid-template-columns:1fr 1fr}
          .brt-service-layout{grid-template-columns:repeat(2,1fr)}
          .brt-stats-inner{grid-template-columns:repeat(2,1fr);gap:10px}
          .brt-stat:nth-child(2){border:0}
          .brt-stations{grid-template-columns:1fr}
        }
        @media(max-width:620px){
          .brt-wrap{width:91%}
          .brt-nav{min-height:70px}
          .brt-brand strong{font-size:19px}
          .brt-mobile{display:block}
          .brt-links{display:none;position:absolute;top:70px;right:4.5%;left:4.5%;background:#073365;padding:18px;border-radius:14px;flex-direction:column;align-items:stretch;box-shadow:0 12px 25px #00172d55}
          .brt-links.open{display:flex}
          .brt-links a{font-size:13px;padding:6px}
          .brt-admin{padding:9px 12px;font-size:11px}
          .brt-hero-grid{grid-template-columns:1fr;gap:0}
          .brt-hero-copy{padding:40px 0 10px}
          .brt-hero h1{font-size:37px}
          .brt-hero-copy p{font-size:13px}
          .brt-hero-photo{height:230px;align-self:auto}
          .brt-hero-photo img{height:210px;border-radius:18px 18px 0 0}
          .brt-stats{margin-top:-15px}
          .brt-stats-inner{padding:12px 5px}
          .brt-stat{justify-content:flex-start;padding:7px;border:0}
          .brt-stat-icon{width:37px;height:37px;font-size:18px}
          .brt-stat strong{font-size:12px}
          .brt-stat small{font-size:9px}
          .brt-section{padding-top:48px}
          .brt-section-head h2{font-size:23px}
          .brt-service-layout{gap:10px}
          .brt-service{padding:15px 12px;min-height:165px}
          .brt-service h3{font-size:13px}
          .brt-service p{font-size:10px}
          .brt-feature{padding:22px;display:block}
          .brt-feature h2{font-size:20px}
          .brt-feature .brt-primary{margin-top:17px}
          .brt-station-panel{padding:16px}
          .brt-station-list{grid-template-columns:1fr}
          .brt-map-panel{min-height:390px;padding:17px}
          .brt-footer-inner{display:block;text-align:center}
          .brt-footer small{display:block;margin-top:15px}
        }
      `}</style>

      <header className="brt-header">
        <div className="brt-wrap brt-nav">
          <a href="#home" className="brt-brand">
            <span className="brt-brand-mark">B</span>
            <span>
              <strong>BRT SMART</strong>
              <small>المنظومة الرقمية الذكية للأتوبيس الترددي</small>
            </span>
          </a>

          <button className="brt-mobile" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة">☰</button>

          <nav className={`brt-links ${menuOpen ? 'open' : ''}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>الرئيسية</a>
            <a href="#services" onClick={() => setMenuOpen(false)}>الخدمات الإلكترونية</a>
            <a href="#stations" onClick={() => setMenuOpen(false)}>المحطات و GPS</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>عن المنظومة</a>
          </nav>

          <button className="brt-admin" onClick={onAdminClick}>🔐 دخول الإدارة</button>
        </div>
      </header>

      <main>
        <section className="brt-hero" id="home">
          <div className="brt-wrap brt-hero-grid">
            <div className="brt-hero-copy">
              <span className="brt-eyebrow">✦ منظومة رقمية لخدمات الأتوبيس الترددي</span>
              <h1>تنقّل أذكى...<br /><span>وخدمات أسهل</span></h1>
              <p>
                بوابتك الرقمية لخدمات الأتوبيس الترددي. احجز تذكرتك،
                وتابع طلباتك، واكتشف المحطات والخدمات من مكان واحد.
              </p>
              <a href="#services" className="brt-primary">اكتشف الخدمات <span>←</span></a>
              <a href="#stations" className="brt-secondary">دليل المحطات</a>
            </div>

            <div className="brt-hero-photo">
              <img
                src="https://www.presidency.eg/media/252284/brt9jpg.jpg?mode=crop&width=1600"
                alt="الأتوبيس الترددي BRT"
                onError={e => {
                  e.currentTarget.style.display = 'none'
                }}
              />
              <span className="brt-photo-note">الأتوبيس الترددي BRT – القاهرة</span>
            </div>
          </div>
        </section>

        <section className="brt-wrap brt-stats">
          <div className="brt-stats-inner">
            <div className="brt-stat"><span className="brt-stat-icon">📍</span><span><strong>29 محطة</strong><small>على مسار الأتوبيس الترددي</small></span></div>
            <div className="brt-stat"><span className="brt-stat-icon">🎓</span><span><strong>خدمات الطلاب</strong><small>حجز كارنيهات الطلاب</small></span></div>
            <div className="brt-stat"><span className="brt-stat-icon">⚡</span><span><strong>خدمات إلكترونية</strong><small>سهولة في تقديم الطلبات</small></span></div>
            <div className="brt-stat"><span className="brt-stat-icon">🎧</span><span><strong>دعم ومساعدة</strong><small>مساندة أثناء الرحلة</small></span></div>
          </div>
        </section>

        <section className="brt-wrap brt-section" id="services">
          <div className="brt-section-head">
            <span className="brt-kicker">خدماتنا الإلكترونية</span>
            <h2>كل خدمات BRT في مكان واحد</h2>
            <p>خدمات رقمية متكاملة للمواطنين والطلاب</p>
          </div>

          <div className="brt-service-layout">
            {services.map(service => (
              <button className="brt-service" key={service.title} onClick={() => openService(service.title)}>
                <span className="brt-service-icon">{service.icon}</span>
                <h3>{service.title}</h3>
                <p>{service.desc}</p>
                <span className="brt-service-more">اكتشف الخدمة ←</span>
              </button>
            ))}
          </div>
        </section>

        <section className="brt-wrap" style={{ paddingTop: 35 }} id="about">
          <div className="brt-feature">
            <div>
              <h2>رحلتك تبدأ بخطوة ذكية</h2>
              <p>منصة واحدة تساعدك على الوصول إلى خدمات الأتوبيس الترددي بسهولة.</p>
            </div>
            <a href="#stations" className="brt-primary">استكشف المحطات ←</a>
          </div>
        </section>

        <section className="brt-wrap brt-section" id="stations">
          <div className="brt-section-head">
            <span className="brt-kicker">دليل المحطات</span>
            <h2>محطات الأتوبيس الترددي</h2>
            <p>ابحث عن محطتك، واخترها لعرض خيارات الموقع والاتجاهات</p>
          </div>

          <div className="brt-stations">
            <div className="brt-station-panel">
              <h3>دليل محطات BRT</h3>
              <p>ابحث باسم المحطة أو اخترها من القائمة</p>
              <input
                className="brt-search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="اكتب اسم المحطة..."
                aria-label="ابحث عن محطة"
              />

              <div className="brt-station-list">
                {filteredStations.map(station => (
                  <button
                    key={station.id}
                    className={`brt-station ${selected?.id === station.id ? 'active' : ''}`}
                    onClick={() => setSelected(station)}
                  >
                    <span className="brt-station-num">{station.id}</span>
                    <span className="brt-station-name">{station.name}</span>
                  </button>
                ))}
                {filteredStations.length === 0 && <p>لا توجد محطة بهذا الاسم.</p>}
              </div>
            </div>

            <div className="brt-map-panel">
              <div className="brt-map-art" />
              <div className="brt-map-content">
                <div className="brt-map-top">
                  <h3>خريطة المحطات و GPS</h3>
                  <span>29 محطة</span>
                </div>
                <div className="brt-route-visual">
                  <div className="brt-route-line" />
                  <i className="brt-route-dot" />
                  <i className="brt-route-dot" />
                  <i className="brt-route-dot" />
                  <i className="brt-route-dot" />
                  <i className="brt-route-dot" />
                </div>
                <div className="brt-selected">
                  <strong>{selected ? `محطة ${selected.name}` : 'اختر محطة من القائمة'}</strong>
                  <small>
                    {selected
                      ? `رقم المحطة ${selected.id} – يمكنك فتح البحث عن موقعها على خرائط Google`
                      : 'سيظهر هنا رابط موقع المحطة بعد اختيارها'}
                  </small>
                  {selected && (
                    <a className="brt-map-link" href={mapSearch(selected)} target="_blank" rel="noreferrer">
                      📍 افتح المحطة على خرائط Google
                    </a>
                  )}
                  <div className="brt-map-warning">
                    تنبيه: الخريطة التخطيطية للعرض فقط. يلزم إدخال واعتماد إحداثيات GPS الدقيقة لكل محطة قبل عرض موقعها الجغرافي المؤكد.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="brt-footer">
        <div className="brt-wrap brt-footer-inner">
          <div>
            <strong>BRT SMART</strong>
            <p>المنظومة الرقمية الذكية لخدمات الأتوبيس الترددي</p>
          </div>
          <small>© BRT SMART – جميع الحقوق محفوظة</small>
        </div>
      </footer>

      {notice && (
        <div className="brt-modal-back" onClick={() => setNotice('')}>
          <div className="brt-modal" onClick={e => e.stopPropagation()}>
            <h3>خدمات BRT SMART</h3>
            <p>{notice}</p>
            <button onClick={() => setNotice('')}>حسنًا</button>
          </div>
        </div>
      )}
    </div>
  )
}
