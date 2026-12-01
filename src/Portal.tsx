import { useState } from 'react'

type PortalProps = {
  onAdminClick?: () => void
}

const services = [
  { icon: '🎫', title: 'حجز التذاكر', desc: 'احجز تذكرتك وتابع رمز QR الخاص برحلتك' },
  { icon: '📝', title: 'الشكاوى والبلاغات', desc: 'قدّم شكوى وتابع حالة طلبك' },
  { icon: '💡', title: 'المقترحات', desc: 'شاركنا أفكارك لتطوير خدمات الأتوبيس الترددي' },
  { icon: '🎓', title: 'الكارت الطلابي', desc: 'تقديم وتجديد الكارت الطلابي' },
  { icon: '🔎', title: 'المفقودات', desc: 'استعلم عن المفقودات أو أبلغ عن شيء مفقود' },
  { icon: '💼', title: 'الوظائف والتوظيف', desc: 'تعرّف على فرص العمل وقدّم سيرتك الذاتية' },
  { icon: '📍', title: 'المحطات والمسارات', desc: 'تعرّف على المحطات وخطوط الرحلات' },
  { icon: '♿', title: 'طلب المساعدة', desc: 'اطلب المساعدة أثناء رحلتك' },
]

export default function Portal({ onAdminClick }: PortalProps) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <main dir="rtl" style={{
      minHeight: '100vh',
      background: '#f3f6fa',
      color: '#14243b',
      fontFamily: 'Arial, sans-serif'
    }}>
      <header style={{
        background: '#071d3b',
        color: 'white',
        padding: '18px 6%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 14
      }}>
        <div>
          <div style={{ fontSize: 25, fontWeight: 900 }}>BRT SMART</div>
          <div style={{ fontSize: 12, color: '#b9d7f5' }}>
            المنظومة الرقمية الذكية للأتوبيس الترددي
          </div>
        </div>
        <button onClick={onAdminClick} style={{
          background: '#1675d1',
          color: 'white',
          border: 0,
          borderRadius: 9,
          padding: '12px 20px',
          fontWeight: 700,
          cursor: 'pointer'
        }}>
          دخول الإدارة 🔐
        </button>
      </header>

      <section style={{
        background: 'linear-gradient(120deg, #08264c, #1269b5)',
        color: 'white',
        padding: '65px 7%',
        minHeight: 270
      }}>
        <div style={{ maxWidth: 720 }}>
          <div style={{ color: '#b9dcff', fontWeight: 700, marginBottom: 14 }}>
            BRT E-SERVICES CENTER
          </div>
          <h1 style={{ fontSize: 'clamp(30px, 5vw, 48px)', margin: '0 0 18px' }}>
            رحلتك أسهل مع BRT SMART
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.9, color: '#e0edfa' }}>
            بوابتك الرقمية لخدمات الأتوبيس الترددي.
            احجز، تابع طلباتك، واكتشف خدماتنا من مكان واحد.
          </p>
          <button onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              background: 'white', color: '#0755a0', border: 0,
              padding: '13px 25px', borderRadius: 8, fontWeight: 800,
              cursor: 'pointer', marginTop: 12
            }}>
            استكشف الخدمات
          </button>
        </div>
      </section>

      <section id="services" style={{ padding: '42px 6%' }}>
        <h2 style={{ fontSize: 27, marginBottom: 8 }}>خدمات المواطنين</h2>
        <p style={{ color: '#64748b', marginBottom: 25 }}>
          اختر الخدمة التي تحتاج إليها
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 17
        }}>
          {services.map(service => (
            <button key={service.title}
              onClick={() => setSelected(service.title)}
              style={{
                textAlign: 'right',
                background: 'white',
                border: '1px solid #e1e8f0',
                borderRadius: 13,
                padding: 22,
                cursor: 'pointer',
                minHeight: 150,
                boxShadow: '0 4px 15px #102b4a0a'
              }}>
              <div style={{ fontSize: 30, marginBottom: 13 }}>{service.icon}</div>
              <div style={{ color: '#12365e', fontSize: 18, fontWeight: 800 }}>
                {service.title}
              </div>
              <div style={{ color: '#64748b', fontSize: 13, lineHeight: 1.8, marginTop: 8 }}>
                {service.desc}
              </div>
            </button>
          ))}
        </div>
      </section>

      <footer style={{
        background: '#071d3b', color: '#c8d8e9',
        textAlign: 'center', padding: 24, fontSize: 13
      }}>
        BRT SMART — بوابتك الرقمية لخدمات الأتوبيس الترددي
      </footer>

      {selected && (
        <div onClick={() => setSelected(null)} style={{
          position: 'fixed', inset: 0, background: '#071d3bcc',
          display: 'grid', placeItems: 'center', padding: 20
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 14, padding: 25,
            maxWidth: 400, width: '100%', textAlign: 'center'
          }}>
            <h3>{selected}</h3>
            <p style={{ color: '#64748b', lineHeight: 1.8 }}>
              سيتم تفعيل هذه الخدمة وربطها بقاعدة البيانات في مرحلة تنفيذها.
            </p>
            <button onClick={() => setSelected(null)} style={{
              background: '#1269b5', color: 'white', border: 0,
              borderRadius: 8, padding: '10px 25px', cursor: 'pointer'
            }}>
              إغلاق
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
