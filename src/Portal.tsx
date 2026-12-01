import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  BusFront, MapPin, Ticket, GraduationCap, MessageSquare,
  Lightbulb, Search, BriefcaseBusiness, Accessibility,
  PackageSearch, ShieldCheck, Navigation, ArrowLeft, X,
  MapPinned, Clock3, CheckCircle2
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
  'إسكندرية الزراعي', 'أحمد عبد الرحيم', 'شبرا / بنها',
  'بهتيم', 'مسطرد', 'الخصوص', 'المرج', 'محمد نجيب',
  'مؤسسة الزكاة', 'إبراهيم عرابي', 'السلام', 'عدلي منصور',
  'طريق السويس', 'أكاديمية الشرطة', 'المشير طنطاوي', 'الجولف',
  'المعادي', 'زهراء المعادي', 'المقطم', 'الأوتوستراد',
  'الجزائر', 'الإمامين', 'الزهراء', 'البحر الأعظم',
  'العمرانية', 'الطالبية', 'المريوطية', 'المنصورية',
  'صن كابيتال'
]

const SERVICES = [
  { id: 'ticket', title: 'حجز التذاكر', description: 'خدمات التذاكر الإلكترونية', icon: Ticket },
  { id: 'student', title: 'حجز كارنيهات الطلاب', description: 'إصدار كارنيه جديد أو تجديده', icon: GraduationCap },
  { id: 'complaint', title: 'الشكاوى والبلاغات', description: 'قدّم شكوى وتابع التعامل معها', icon: MessageSquare },
  { id: 'suggestion', title: 'المقترحات', description: 'شاركنا أفكارك لتطوير الخدمة', icon: Lightbulb },
  { id: 'lost', title: 'المفقودات والمعثورات', description: 'الإبلاغ عن شيء مفقود أو معثور عليه', icon: PackageSearch },
  { id: 'assistance', title: 'طلب المساعدة', description: 'مساعدة كبار السن وذوي الإعاقة', icon: Accessibility },
  { id: 'jobs', title: 'الوظائف والتوظيف', description: 'فرص العمل والتقديم الإلكتروني', icon: BriefcaseBusiness },
]

function InteractiveMap({
  stations,
  selectedStation,
  pickMode = false,
  onPick
}: {
  stations: Station[]
  selectedStation?: Station | null
  pickMode?: boolean
  onPick?: (lat: number, lng: number) => void
}) {
  const mapElement = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<L.Map | null>(null)
  const markerLayer = useRef<L.LayerGroup | null>(null)
  const pickCallback = useRef(onPick)

  pickCallback.current = onPick

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return

    const map = L.map(mapElement.current, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([30.0444, 31.2357], 10)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map)

    const layer = L.layerGroup().addTo(map)

    map.on('click', (event: L.LeafletMouseEvent) => {
      if (pickCallback.current) {
        pickCallback.current(event.latlng.lat, event.latlng.lng)
      }
    })

    mapInstance.current = map
    markerLayer.current = layer

    setTimeout(() => map.invalidateSize(), 200)

    return () => {
      map.remove()
      mapInstance.current = null
      markerLayer.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapInstance.current
    const layer = markerLayer.current
    if (!map || !layer) return

    layer.clearLayers()

    const approved = stations.filter(
      s => s.gps_verified &&
        s.latitude !== null &&
        s.longitude !== null
    )

    approved.forEach(station => {
      const isSelected =
        selectedStation?.station_number === station.station_number

      L.circleMarker(
        [station.latitude!, station.longitude!],
        {
          radius: isSelected ? 10 : 7,
          color: '#ffffff',
          weight: 3,
          fillColor: isSelected ? '#0879c9' : '#15966b',
          fillOpacity: 1
        }
      )
        .bindPopup(
          `<strong>${station.station_number}. ${station.name}</strong>`
        )
        .addTo(layer)
    })

    if (
      selectedStation?.latitude !== null &&
      selectedStation?.latitude !== undefined &&
      selectedStation?.longitude !== null &&
      selectedStation?.longitude !== undefined
    ) {
      map.setView(
        [selectedStation.latitude, selectedStation.longitude],
        15
      )
    } else if (approved.length > 0 && !pickMode) {
      const bounds = L.latLngBounds(
        approved.map(s => [s.latitude!, s.longitude!] as [number, number])
      )
      map.fitBounds(bounds, { padding: [35, 35], maxZoom: 13 })
    } else {
      map.setView([30.0444, 31.2357], 10)
    }

    setTimeout(() => map.invalidateSize(), 150)
  }, [stations, selectedStation, pickMode])

  return (
    <div
      ref={mapElement}
      className={`brt-real-map ${pickMode ? 'brt-map-pick' : ''}`}
    />
  )
}

export default function Portal({
  onAdminClick
}: {
  onAdminClick: () => void
}) {
  const [stations, setStations] = useState<Station[]>([])
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  const [loading, setLoading] = useState(true)
  const [service, setService] = useState('')
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [stationSearch, setStationSearch] = useState('')

  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [gpsStation, setGpsStation] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  const isOwner =
    profile?.role?.toUpperCase() === 'OWNER' &&
    profile?.is_active !== false

  async function loadData() {
    try {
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

      const { data: rows, error: stationsError } = await supabase
        .from('stations')
        .select('id,station_number,name,latitude,longitude,gps_verified')
        .order('station_number')

      if (stationsError) throw stationsError

      setStations((rows ?? []) as Station[])
    } catch (err: any) {
      console.error('BRT loading error:', err)
      setError(err.message || 'تعذر تحميل بيانات المنظومة.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void loadData(), 0)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const stationDirectory = useMemo(() => {
    return STATION_NAMES.map((name, index) => {
      const number = index + 1
      const saved = stations.find(s => s.station_number === number)

      return {
        id: saved?.id ?? '',
        number,
        name: saved?.name || name,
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

  const selectedGpsStation =
    stations.find(s => s.id === gpsStation) ?? null

  const serviceTitle =
    SERVICES.find(s => s.id === service)?.title ?? 'الخدمة'

  function openService(id: string) {
    // فتح الخدمة مباشرة بدون تسجيل دخول أو بريد إلكتروني.
    setService(id)
    setError('')
    setNotice('')
  }

  function showStation(number: number) {
    const item = stationDirectory.find(s => s.number === number)
    if (!item) return

    setSelectedStation({
      id: item.id,
      station_number: item.number,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      gps_verified: item.gps_verified
    })

    document.getElementById('stations-map')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  }

  async function ensureCitizenSession() {
    const { data: current } = await supabase.auth.getUser()

    if (current.user) {
      setUser(current.user)
      return current.user
    }

    // إنشاء جلسة مواطن مجهولة في الخلفية، بلا بريد أو كلمة مرور.
    const { data, error } = await supabase.auth.signInAnonymously()

    if (error) {
      throw new Error(
        'تعذر بدء جلسة المواطن. يجب تفعيل Anonymous Sign-ins في إعدادات Supabase.'
      )
    }

    if (!data.user) {
      throw new Error('تعذر إنشاء جلسة المواطن.')
    }

    setUser(data.user)
    return data.user
  }

  async function submitRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formElement = e.currentTarget
    const form = new FormData(formElement)

    setBusy(true)
    setError('')
    setNotice('')

    try {
      const citizen = await ensureCitizenSession()

      const stationId =
        String(form.get('station_id') || '') || null

      const description =
        String(form.get('description') || '')

      if (service === 'complaint') {
        const { error } = await supabase.from('reports').insert({
          citizen_id: citizen.id,
          station_id: stationId,
          category: String(form.get('category')),
          subject: String(form.get('subject')),
          description,
          status: 'NEW'
        })

        if (error) throw error

      } else if (service === 'suggestion') {
        const { error } = await supabase.from('suggestions').insert({
          citizen_id: citizen.id,
          subject: String(form.get('subject')),
          message: description
        })

        if (error) throw error

      } else if (service === 'lost') {
        const { error } = await supabase.from('lost_found').insert({
          citizen_id: citizen.id,
          station_id: stationId,
          item_name: String(form.get('item_name')),
          description,
          item_type: String(form.get('item_type')),
          contact_phone: String(form.get('contact_phone'))
        })

        if (error) throw error

      } else if (service === 'assistance') {
        const { error } = await supabase.from('assistance_requests').insert({
          citizen_id: citizen.id,
          station_id: stationId,
          assistance_type: String(form.get('assistance_type')),
          details: description
        })

        if (error) throw error

      } else if (service === 'student') {
        const file = form.get('document') as File

        if (!file?.size) {
          throw new Error('يرجى إرفاق المستند المطلوب.')
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${citizen.id}/${Date.now()}-${safeName}`

        const { error: uploadError } = await supabase
          .storage
          .from('student-documents')
          .upload(path, file)

        if (uploadError) throw uploadError

        const { error } = await supabase
          .from('student_card_applications')
          .insert({
            citizen_id: citizen.id,
            application_type: String(form.get('application_type')),
            university_name: String(form.get('university_name')),
            document_path: path,
            status: 'PENDING'
          })

        if (error) throw error

      } else {
        throw new Error('هذه الخدمة لم يتم تفعيلها إلكترونيًا بعد.')
      }

      setNotice('تم استلام طلبك بنجاح.')
      formElement.reset()

    } catch (err: any) {
      console.error('Request error:', err)
      setError(err.message || 'تعذر إرسال الطلب.')
    } finally {
      setBusy(false)
    }
  }

  async function saveGps(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!isOwner) {
      setError('هذه الخاصية متاحة لحساب المالك فقط.')
      return
    }

    if (!gpsStation) {
      setError('اختر المحطة أولًا.')
      return
    }

    const lat = Number(latitude)
    const lng = Number(longitude)

    if (
      !Number.isFinite(lat) || lat < -90 || lat > 90 ||
      !Number.isFinite(lng) || lng < -180 || lng > 180
    ) {
      setError('الإحداثيات غير صحيحة.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {
      const { error } = await supabase
        .from('stations')
        .update({
          latitude: lat,
          longitude: lng,
          gps_verified: true,
          gps_updated_at: new Date().toISOString()
        })
        .eq('id', gpsStation)

      if (error) throw error

      setNotice('تم حفظ موقع المحطة واعتماد إحداثياتها.')
      await loadData()

    } catch (err: any) {
      setError(err.message || 'تعذر حفظ موقع المحطة.')
    } finally {
      setBusy(false)
    }
  }

  const mapSelection = selectedStation

  return (
    <div className="brt-site" dir="rtl">

      <header className="brt-topbar">
        <a className="brt-logo" href="#home">
          <span className="brt-logo-symbol">
            <BusFront size={25} />
          </span>
          <span>
            <b>BRT SMART</b>
            <small>المنظومة الرقمية الذكية</small>
          </span>
        </a>

        <nav className="brt-navigation">
          <a href="#home">الرئيسية</a>
          <a href="#services">الخدمات</a>
          <a href="#stations">المحطات</a>
          <a href="#about">عن المنظومة</a>
        </nav>

        <div className="brt-account-actions">
          <span className="brt-open-access">
            <CheckCircle2 size={15} />
            خدمات المواطنين متاحة مباشرة
          </span>
          <button className="brt-admin-entry" onClick={onAdminClick}>
            بوابة الإدارة <ArrowLeft size={16} />
          </button>
        </div>
      </header>

      <main>
        <section className="brt-hero-section" id="home">
          <div className="brt-hero-content">
            <span className="brt-eyebrow">
              <span /> منظومة نقل ذكية
            </span>

            <h1>
              رحلتك اليومية
              <br />
              <em>أصبحت أسهل</em>
            </h1>

            <p>
              بوابة رقمية موحدة لخدمات الأتوبيس الترددي.
              استكشف المحطات، وقدّم طلباتك، وتابع خدماتك من مكان واحد.
            </p>

            <div className="brt-hero-buttons">
              <a href="#services" className="brt-primary-link">
                ابدأ استخدام الخدمات <ArrowLeft size={17} />
              </a>
              <a href="#stations" className="brt-text-link">
                استكشف المحطات
              </a>
            </div>

            <div className="brt-hero-facts">
              <div>
                <b>29</b>
                <span>محطة على المسار</span>
              </div>
              <i />
              <div>
                <b>بوابة موحدة</b>
                <span>لخدمات الركاب</span>
              </div>
              <i />
              <div>
                <b>24/7</b>
                <span>وصول إلكتروني</span>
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
              <span><BusFront size={20} /></span>
              <div>
                <b>الأتوبيس الترددي</b>
                <small>تنقل أكثر سهولة وذكاءً</small>
              </div>
            </div>
          </div>
        </section>

        <section className="brt-services-section brt-content-width" id="services">
          <div className="brt-section-head">
            <div>
              <span className="brt-section-kicker">الخدمات الإلكترونية</span>
              <h2>كل خدماتك في مكان واحد</h2>
            </div>
            <p>
              اختر الخدمة المطلوبة. ستفتح لك مباشرة دون طلب بريد إلكتروني أو كلمة مرور.
            </p>
          </div>

          <div className="brt-service-grid">
            {SERVICES.map((item, index) => {
              const Icon = item.icon

              return (
                <button
                  key={item.id}
                  className={`brt-service-card ${index === 0 ? 'brt-service-featured' : ''}`}
                  onClick={() => openService(item.id)}
                >
                  <span className="brt-service-card-icon">
                    <Icon size={23} />
                  </span>
                  <span className="brt-service-card-title">{item.title}</span>
                  <span className="brt-service-card-desc">{item.description}</span>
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
                ابحث عن محطتك واعرض مواقع المحطات التي تم اعتماد إحداثياتها.
              </p>
            </div>

            <div className="brt-stations-layout">
              <div className="brt-stations-list">
                <div className="brt-search-box">
                  <Search size={18} />
                  <input
                    value={stationSearch}
                    onChange={e => setStationSearch(e.target.value)}
                    placeholder="ابحث باسم المحطة أو رقمها"
                  />
                </div>

                <div className="brt-stations-scroll">
                  {filteredStations.map(s => (
                    <button
                      key={s.number}
                      className={`brt-station-item ${
                        selectedStation?.station_number === s.number ? 'active' : ''
                      }`}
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
                        title={
                          s.gps_verified ? 'موقع معتمد' : 'لم يعتمد الموقع بعد'
                        }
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
                <div className="brt-map-card-head">
                  <div>
                    <span>نظام تحديد المواقع</span>
                    <h3>
                      {selectedStation?.name || 'خريطة المحطات'}
                    </h3>
                  </div>
                  <span className="brt-map-legend">
                    <i /> موقع معتمد
                  </span>
                </div>

                <InteractiveMap
                  stations={stations}
                  selectedStation={mapSelection}
                />

                <div className="brt-map-footer">
                  <MapPinned size={17} />
                  {selectedStation
                    ? selectedStation.gps_verified
                      ? 'تم اعتماد إحداثيات هذه المحطة.'
                      : 'لم يتم اعتماد إحداثيات هذه المحطة بعد.'
                    : 'تظهر على الخريطة المحطات التي تم اعتماد مواقعها.'}
                </div>

                {selectedStation?.gps_verified &&
                  selectedStation.latitude !== null &&
                  selectedStation.longitude !== null && (
                    <a
                      className="brt-directions-link"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedStation.latitude},${selectedStation.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Navigation size={16} />
                      الاتجاهات إلى المحطة
                    </a>
                  )}
              </div>
            </div>

            {loading && (
              <p className="brt-loading-text">جارٍ تحميل بيانات المحطات...</p>
            )}
          </div>
        </section>

        {isOwner && (
          <section className="brt-owner-section brt-content-width">
            <div className="brt-section-head">
              <div>
                <span className="brt-section-kicker">صلاحيات المالك</span>
                <h2>إدارة مواقع المحطات</h2>
              </div>
              <p>
                اختر المحطة ثم اضغط على موقعها الصحيح على الخريطة لحفظ الإحداثيات.
              </p>
            </div>

            <div className="brt-gps-layout">
              <form className="brt-gps-form" onSubmit={saveGps}>
                <label>
                  المحطة
                  <select
                    value={gpsStation}
                    onChange={e => {
                      const id = e.target.value
                      const station = stations.find(s => s.id === id)

                      setGpsStation(id)
                      setLatitude(
                        station?.latitude == null
                          ? ''
                          : String(station.latitude)
                      )
                      setLongitude(
                        station?.longitude == null
                          ? ''
                          : String(station.longitude)
                      )
                    }}
                    required
                  >
                    <option value="">اختر المحطة</option>
                    {stations.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.station_number}. {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="brt-coordinate-fields">
                  <label>
                    خط العرض
                    <input
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={e => setLatitude(e.target.value)}
                      placeholder="Latitude"
                      required
                    />
                  </label>

                  <label>
                    خط الطول
                    <input
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={e => setLongitude(e.target.value)}
                      placeholder="Longitude"
                      required
                    />
                  </label>
                </div>

                <p className="brt-gps-hint">
                  <MapPin size={16} />
                  اضغط على الخريطة لتحديد الموقع تلقائيًا في الحقول.
                </p>

                <button type="submit" disabled={busy || !gpsStation}>
                  {busy ? 'جارٍ الحفظ...' : 'حفظ واعتماد الموقع'}
                </button>

                {error && <p className="brt-error-message">{error}</p>}
                {notice && <p className="brt-success-message">{notice}</p>}
              </form>

              <div className="brt-gps-map-card">
                <div className="brt-map-card-head">
                  <div>
                    <span>أداة تحديد الموقع</span>
                    <h3>اضغط على الخريطة لاختيار الإحداثيات</h3>
                  </div>
                  <span className="brt-pick-label">وضع تحديد الموقع</span>
                </div>

                <InteractiveMap
                  stations={stations}
                  selectedStation={selectedGpsStation}
                  pickMode
                  onPick={(lat, lng) => {
                    setLatitude(lat.toFixed(7))
                    setLongitude(lng.toFixed(7))
                  }}
                />
              </div>
            </div>
          </section>
        )}

        <section className="brt-about-section" id="about">
          <div className="brt-content-width brt-about-inner">
            <div>
              <span className="brt-section-kicker">عن BRT SMART</span>
              <h2>تجربة رقمية أكثر سهولة لخدمات النقل</h2>
            </div>
            <p>
              منصة رقمية مستقلة تهدف إلى تسهيل الوصول إلى خدمات الأتوبيس الترددي،
              وتوفير قنوات إلكترونية للطلبات والمقترحات والتواصل مع إدارة المنظومة.
            </p>
          </div>
        </section>
      </main>

      <footer className="brt-footer">
        <div className="brt-content-width brt-footer-inner">
          <div className="brt-footer-brand">
            <BusFront size={22} />
            <b>BRT SMART</b>
          </div>
          <span>بوابة رقمية مستقلة لخدمات ركاب الأتوبيس الترددي</span>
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

            <span className="brt-section-kicker">خدمات المواطنين</span>
            <h2>{serviceTitle}</h2>
            <p className="brt-dialog-intro">
              املأ البيانات المطلوبة لإرسال طلبك. لا تحتاج إلى بريد إلكتروني أو كلمة مرور.
            </p>

            {service === 'ticket' || service === 'jobs' ? (
              <div className="brt-service-unavailable">
                <Clock3 size={25} />
                <h3>الخدمة قيد التجهيز</h3>
                <p>
                  لم يتم تفعيل الربط الإلكتروني لهذه الخدمة بعد.
                  لن يتم تسجيل طلب غير مكتمل أو تحصيل أي مبالغ.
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
                      رقم الهاتف للتواصل
                      <input
                        name="contact_phone"
                        type="tel"
                        inputMode="tel"
                        placeholder="01xxxxxxxxx"
                        required
                      />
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
                  تفاصيل الطلب
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="اكتب التفاصيل هنا..."
                    required
                  />
                </label>

                {error && <p className="brt-error-message">{error}</p>}
                {notice && <p className="brt-success-message">{notice}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'جارٍ إرسال الطلب...' : 'إرسال الطلب'}
                  <ArrowLeft size={17} />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
