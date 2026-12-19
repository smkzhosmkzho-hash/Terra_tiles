import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { products } from './data'
import { getActivity, getDeliveries, getEnquiries, getProducts, getWorkflowRecords, saveActivity, saveDeliveries, saveEnquiries, saveWorkflowRecords } from './storage'
import type { Activity, Delivery, EnquiryStatus, Product, QuoteRequest, WorkflowRecord } from './types'

type Route = { page: string; id?: string }
type QuoteForm = Omit<QuoteRequest, 'id' | 'status' | 'salesperson' | 'followUp' | 'createdAt'>

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')

function routeFromPath(): Route {
  const pathname = window.location.pathname
  const appPath = basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
    ? pathname.slice(basePath.length) || '/'
    : pathname
  const path = appPath.replace(/\/+$/, '') || '/'
  if (path === '/catalogue') return { page: 'catalogue' }
  if (path.startsWith('/products/')) return { page: 'product', id: path.slice('/products/'.length) }
  if (path === '/planner') return { page: 'planner' }
  if (path === '/contact') return { page: 'contact' }
  if (path.startsWith('/erp')) return { page: 'erp' }
  return { page: 'home' }
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  const paths: Record<string, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    roof: <><path d="m3 11 9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
    truck: <><path d="M3 6h12v11H3zM15 10h4l3 3v4h-7" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="18.5" cy="19" r="1.5" /></>,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    sliders: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" fill="currentColor" /><circle cx="16" cy="12" r="2" fill="currentColor" /><circle cx="10" cy="18" r="2" fill="currentColor" /></>,
  }
  return <svg {...common}>{paths[name] ?? paths.roof}</svg>
}

function App() {
  const [route, setRoute] = useState<Route>(routeFromPath)
  const [menuOpen, setMenuOpen] = useState(false)
  const [enquiries, setEnquiries] = useState(getEnquiries)
  const [inventory] = useState(getProducts)
  const [deliveries, setDeliveries] = useState(getDeliveries)
  const [activity, setActivity] = useState(getActivity)
  const [workflowRecords, setWorkflowRecords] = useState(getWorkflowRecords)
  const [formState, setFormState] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [erpTab, setErpTab] = useState('Overview')

  useEffect(() => {
    const onPop = () => { setRoute(routeFromPath()); setMenuOpen(false) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (path: string) => {
    window.history.pushState({}, '', `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`)
    setRoute(routeFromPath())
    setMenuOpen(false)
    setFormState(null)
    const hash = window.location.hash.slice(1)
    if (hash) window.requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash))?.scrollIntoView({ behavior: 'smooth' }))
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const recordActivity = (message: string, detail: string, kind: Activity['kind']) => {
    const next = [{ id: crypto.randomUUID(), message, detail, time: 'Just now', kind }, ...activity]
    setActivity(next)
    saveActivity(next)
  }

  const submitQuote = async (quote: QuoteForm) => {
    const webhook = import.meta.env.VITE_N8N_WEBHOOK_URL?.trim()
    if (webhook) {
      try {
        const response = await fetch(webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...quote, source: 'TerraTile website', submittedAt: new Date().toISOString() }),
        })
        if (!response.ok) throw new Error(`The automation endpoint responded with ${response.status}.`)
      } catch (error) {
        setFormState({ type: 'error', message: error instanceof Error ? `Your request could not be sent: ${error.message}` : 'Your request could not be sent. Please try again or contact our team.' })
        return
      }
      recordActivity('Quote request sent to automation', `${quote.name} · ${quote.product}`, 'system')
      setFormState({ type: 'success', message: 'Your request has been sent to our team. We’ll be in touch within one working day.' })
      return
    }

    const newLead: QuoteRequest = {
      ...quote,
      id: `ENQ-${Date.now().toString().slice(-5)}`,
      status: 'New',
      salesperson: 'Unassigned',
      followUp: 'To be scheduled',
      createdAt: new Date().toISOString(),
    }
    try {
      const next = [newLead, ...getEnquiries()]
      saveEnquiries(next)
      setEnquiries(next)
      recordActivity('New lead created', `${quote.name} · ${quote.product} · ${quote.area} ${quote.unit}`, 'lead')
      setFormState({ type: 'success', message: 'Your request is saved. Our team will be in touch within one working day.' })
    } catch {
      setFormState({ type: 'error', message: 'We couldn’t save your request on this device. Please try again or contact our team.' })
    }
  }

  const updateEnquiry = (id: string, status: EnquiryStatus) => {
    const next = enquiries.map((item) => item.id === id ? { ...item, status } : item)
    setEnquiries(next)
    saveEnquiries(next)
    recordActivity('Enquiry status updated', `${id} moved to ${status}`, status === 'Won' ? 'order' : 'lead')
  }

  const updateDelivery = (id: string, status: Delivery['status']) => {
    const next = deliveries.map((item) => item.id === id ? { ...item, status } : item)
    setDeliveries(next)
    saveDeliveries(next)
    recordActivity('Delivery status changed', `${id} is now ${status}`, 'order')
  }

  const updateWorkflowRecord = (id: string, status: WorkflowRecord['status']) => {
    const record = workflowRecords.find((item) => item.id === id)
    if (!record) return
    const next = workflowRecords.map((item) => item.id === id ? { ...item, status } : item)
    setWorkflowRecords(next)
    saveWorkflowRecords(next)
    saveWorkflowRecords(next)
    if (record.type === 'quote' && record.status === 'Awaiting approval') {
      recordActivity('Quote approval recorded', `${id} approved and sent · ${record.customer}`, 'approval')
    } else {
      recordActivity('Order status changed', `${id} moved to ${status}`, 'order')
    }
  }

  return (
    <div className="app-shell">
      {route.page === 'erp' ? (
        <ERP navigate={navigate} tab={erpTab} setTab={setErpTab} enquiries={enquiries} inventory={inventory} deliveries={deliveries} activity={activity} workflowRecords={workflowRecords} updateEnquiry={updateEnquiry} updateDelivery={updateDelivery} updateWorkflowRecord={updateWorkflowRecord} />
      ) : (
        <>
          <Header navigate={navigate} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
          <main>
            {route.page === 'home' && <Home navigate={navigate} />}
            {route.page === 'catalogue' && <Catalogue inventory={inventory} navigate={navigate} />}
            {route.page === 'product' && <ProductDetail product={inventory.find((item) => item.id === route.id) ?? inventory[0]} navigate={navigate} />}
            {route.page === 'planner' && <Planner inventory={inventory} onSubmit={submitQuote} state={formState} setState={setFormState} />}
            {route.page === 'contact' && <Contact navigate={navigate} />}
          </main>
          <Footer navigate={navigate} />
        </>
      )}
    </div>
  )
}

function Header({ navigate, menuOpen, setMenuOpen }: { navigate: (path: string) => void; menuOpen: boolean; setMenuOpen: (value: boolean) => void }) {
  return (
    <header className="site-header">
      <a className="brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }} aria-label="TerraTile home">
        <span className="brand-mark"><Icon name="roof" size={22} /></span><span>terra<span className="brand-light">tile</span></span>
      </a>
      <button className="mobile-menu icon-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
      <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
        <button onClick={() => navigate('/catalogue')}>Our tiles</button>
        <button onClick={() => navigate('/#story')}>Our approach</button>
        <button onClick={() => navigate('/contact')}>Contact</button>
        <button className="button button-dark nav-quote" onClick={() => navigate('/planner')}>Plan your roof <Icon name="arrow" size={17} /></button>
      </nav>
    </header>
  )
}

function Home({ navigate }: { navigate: (path: string) => void }) {
  const featured = products.slice(0, 3)
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> Roofing, reimagined</div>
          <h1>Good roofs.<br /><em>Grounded</em> in better.</h1>
          <p>Thoughtful roofing tiles, honest advice, and a smoother way to bring your project to life.</p>
          <div className="hero-actions"><button className="button button-primary" onClick={() => navigate('/planner')}>Request a quote <Icon name="arrow" size={18} /></button><button className="text-link" onClick={() => navigate('/catalogue')}>Explore our tiles <span>↗</span></button></div>
          <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Made for the long run</strong><small>Chosen by homeowners & builders</small></div></div>
        </div>
        <div className="hero-visual">
          <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=90" alt="Warm modern home with a pitched tile roof" />
          <div className="hero-caption"><span className="caption-line" /><span>At home in every kind of place</span><span className="caption-index">01 — 04</span></div>
          <div className="hero-note"><span className="note-icon"><Icon name="roof" size={19} /></span><span><strong>Built to belong</strong><small>Every detail has a purpose.</small></span></div>
        </div>
      </section>
      <div className="trust-strip"><span>Built for British weather</span><i>✳</i><span>Responsible materials</span><i>✳</i><span>People-first support</span><i>✳</i><span>Made to last</span></div>
      <section className="section featured-section">
        <SectionHeading kicker="A considered collection" title={<>A better roof<br /><em>starts here.</em></>} description="Beautifully dependable tiles for the homes we live in, and the places we dream up." action="See all tiles" onAction={() => navigate('/catalogue')} />
        <div className="product-grid">
          {featured.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}
        </div>
      </section>
      <section className="story-section" id="story">
        <div className="story-image"><img src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85" alt="Quiet contemporary home framed by greenery" /><div className="image-label">Considered from the ground up</div></div>
        <div className="story-copy"><div className="eyebrow"><span className="eyebrow-dot" /> A little more thought goes a long way</div><h2>Built to protect.<br /><em>Made to feel right.</em></h2><p>A roof is more than a finishing touch. It’s shelter, character, and the first thing that welcomes you home. We bring considered materials together with practical, human support—so choosing yours feels simple.</p><div className="benefit-list"><Benefit number="01" title="Materials with meaning" text="Reliable, carefully sourced tiles that are made for the weather and for the years ahead." /><Benefit number="02" title="Guidance that gets it" text="Real people to help with quantities, colours, details, and the questions in between." /><Benefit number="03" title="A smoother project" text="From first sketch to delivery day, we make the next step clear." /></div><button className="text-link" onClick={() => navigate('/contact')}>Get to know us <span>↗</span></button></div>
      </section>
      <section className="service-band"><div><div className="eyebrow"><span className="eyebrow-dot" /> Close to home</div><h2>Good people.<br /><em>Good places.</em></h2></div><div className="service-detail"><p>Based in the South West, we work with homeowners, roofers, and builders across Bath, Bristol, Somerset, and the surrounding counties.</p><button className="button button-outline" onClick={() => navigate('/contact')}>Find your local team <Icon name="arrow" size={17} /></button></div><div className="service-art"><span>51° 22′ N</span><div className="contour contour-one" /><div className="contour contour-two" /><div className="contour contour-three" /></div></section>
      <CTA navigate={navigate} />
    </>
  )
}

function SectionHeading({ kicker, title, description, action, onAction }: { kicker: string; title: ReactNode; description: string; action?: string; onAction?: () => void }) {
  return <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> {kicker}</div><h2>{title}</h2></div><div className="heading-side"><p>{description}</p>{action && <button className="text-link" onClick={onAction}>{action} <span>↗</span></button>}</div></div>
}

function Benefit({ number, title, text }: { number: string; title: string; text: string }) {
  return <div className="benefit"><span>{number}</span><div><strong>{title}</strong><p>{text}</p></div></div>
}

function ProductCard({ product, navigate }: { product: Product; navigate: (path: string) => void }) {
  return <article className="product-card"><button className="product-image" aria-label={`View ${product.name}`} onClick={() => navigate(`/products/${product.id}`)}><img src={product.image} alt={`${product.name} roofing tile in ${product.color}`} /><span className="product-category">{product.category}</span><span className="product-arrow"><Icon name="arrow" size={18} /></span></button><div className="product-card-info"><div><button className="product-name" onClick={() => navigate(`/products/${product.id}`)}>{product.name}</button><p>{product.material} · {product.color}</p></div><span className="price-guidance">From £{product.price.toFixed(2)}<small> / tile</small></span></div></article>
}

function Catalogue({ inventory, navigate }: { inventory: Product[]; navigate: (path: string) => void }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All tiles')
  const categories = ['All tiles', ...Array.from(new Set(inventory.map((product) => product.category)))]
  const filtered = inventory.filter((product) => (category === 'All tiles' || product.category === category) && `${product.name} ${product.color} ${product.material}`.toLowerCase().includes(search.toLowerCase()))
  return <section className="catalogue-page page-pad"><div className="page-intro"><div className="eyebrow"><span className="eyebrow-dot" /> The TerraTile collection</div><h1>Find your <em>finish.</em></h1><p>Considered colours, dependable materials, and a style for every kind of home.</p></div><div className="catalogue-toolbar"><div className="filter-pills" aria-label="Filter by material">{categories.map((item) => <button key={item} className={category === item ? 'filter-pill active' : 'filter-pill'} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-field"><Icon name="search" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tiles" aria-label="Search tiles" /></label></div>{filtered.length ? <div className="product-grid catalogue-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}</div> : <EmptyState title="No tiles found" text="Try another search or clear the material filter." />}</section>
}

function ProductDetail({ product, navigate }: { product: Product; navigate: (path: string) => void }) {
  return <section className="product-detail-page page-pad"><button className="back-link" onClick={() => navigate('/catalogue')}>← Back to the collection</button><div className="product-detail"><div className="detail-image"><img src={product.image} alt={`${product.name} roof detail`} /><span className="image-label">{product.category} collection</span></div><div className="detail-copy"><div className="eyebrow"><span className="eyebrow-dot" /> {product.category} · {product.sku}</div><h1>{product.name}</h1><p className="detail-description">{product.description}</p><p className="detail-price">From £{product.price.toFixed(2)} <small>per tile</small></p><p className="stock-note"><span className="stock-dot" /> Availability subject to confirmation</p><div className="spec-grid"><Spec label="Material" value={product.material} /><Spec label="Dimensions" value={product.dimensions} /><Spec label="Finish" value={product.finish} /><Spec label="Colour" value={product.color} /></div><p className="detail-note">Final quantities, availability, and pricing are confirmed by our team for every project.</p><button className="button button-primary button-wide" onClick={() => navigate('/planner')}>Request a project quote <Icon name="arrow" size={18} /></button></div></div></section>
}

function Spec({ label, value }: { label: string; value: string }) {
  return <div className="spec"><span>{label}</span><strong>{value}</strong></div>
}

function Planner({ inventory, onSubmit, state, setState }: { inventory: Product[]; onSubmit: (quote: QuoteForm) => Promise<void>; state: { type: 'success' | 'error'; message: string } | null; setState: (state: { type: 'success' | 'error'; message: string } | null) => void }) {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [values, setValues] = useState({ name: '', email: '', phone: '', address: '', product: '', area: '', unit: 'm²', timeframe: '', notes: '' })
  const update = (field: keyof typeof values, value: string) => { setValues((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: '' })); setState(null) }
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (values.name.trim().length < 2) next.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address.'
    if (values.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a phone number we can reach you on.'
    if (values.address.trim().length < 3) next.address = 'Add a project address or postcode.'
    if (!values.product) next.product = 'Choose a tile you are interested in.'
    if (!values.area || Number(values.area) <= 0) next.area = 'Enter an estimated area greater than zero.'
    if (!values.timeframe) next.timeframe = 'Choose an approximate timeframe.'
    setErrors(next)
    if (Object.keys(next).length) { setState(null); document.querySelector(`[name="${Object.keys(next)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    setBusy(true)
    try { await onSubmit({ ...values, area: Number(values.area) }) } finally { setBusy(false) }
  }
  return <section className="planner-page page-pad"><div className="planner-intro"><div className="eyebrow"><span className="eyebrow-dot" /> Let’s get your project moving</div><h1>Every good roof<br />starts with <em>a conversation.</em></h1><p>Tell us a little about your project. A real person from our team will help you with the right next step.</p><div className="planner-promise"><Icon name="clock" size={19} /><span>Usually back to you within one working day</span></div></div><div className="planner-layout"><form className="quote-form" onSubmit={handleSubmit} noValidate><div className="form-heading"><span>01 — Your details</span><span className="required-note">* Required</span></div><div className="form-grid"><Field label="Your name" name="name" value={values.name} onChange={(value) => update('name', value)} error={errors.name} required placeholder="e.g. Alex Morgan" /><Field label="Email address" name="email" type="email" value={values.email} onChange={(value) => update('email', value)} error={errors.email} required placeholder="you@example.com" /><Field label="Phone number" name="phone" type="tel" value={values.phone} onChange={(value) => update('phone', value)} error={errors.phone} required placeholder="+44" /><Field label="Project address or postcode" name="address" value={values.address} onChange={(value) => update('address', value)} error={errors.address} required placeholder="Town or postcode is fine" /></div><div className="form-heading form-section-heading"><span>02 — A little about the roof</span></div><div className="form-grid"><label className="field"><span>Tile you’re interested in <b>*</b></span><select name="product" value={values.product} onChange={(event) => update('product', event.target.value)}><option value="">Choose a tile</option>{inventory.map((product) => <option key={product.id} value={product.name}>{product.name}</option>)}</select>{errors.product && <small className="field-error">{errors.product}</small>}</label>  <div className="field"><span>Estimated roof area <b>*</b></span><div className="input-combo"><input name="area" type="number" min="1" aria-label="Estimated roof area" value={values.area} onChange={(event) => update('area', event.target.value)} placeholder="e.g. 120" /><select aria-label="Area unit" value={values.unit} onChange={(event) => update('unit', event.target.value)}><option>m²</option><option>sq ft</option></select></div>{errors.area && <small className="field-error">{errors.area}</small>}</div><label className="field field-full"><span>When are you hoping to start? <b>*</b></span><select name="timeframe" value={values.timeframe} onChange={(event) => update('timeframe', event.target.value)}><option value="">Choose a timeframe</option><option>As soon as possible</option><option>1–3 months</option><option>3–6 months</option><option>Just exploring</option></select>{errors.timeframe && <small className="field-error">{errors.timeframe}</small>}</label><label className="field field-full"><span>Anything else we should know?</span><textarea value={values.notes} onChange={(event) => update('notes', event.target.value)} rows={4} placeholder="A few details about your project, property, or questions..." /></label></div>{state && <div className={`form-message ${state.type}`} role="status"><span>{state.type === 'success' ? '✓' : '!'}</span>{state.message}</div>}<div className="form-submit"><p>By sending this form, you agree we can contact you about your project.</p><button className="button button-primary" disabled={busy}>{busy ? 'Sending…' : 'Send my project details'} <Icon name="arrow" size={18} /></button></div></form><aside className="planner-aside"><div className="aside-stamp"><span>TT</span><small>Good things<br />are taking shape.</small></div><h3>Not sure where to start?</h3><p>That’s what we’re here for. Share what you know and we’ll work the rest out together.</p><a href="mailto:hello@terratile.example">hello@terratile.example <Icon name="arrow" size={15} /></a><div className="aside-hours"><span>Monday–Friday</span><strong>8:30am – 5:00pm</strong></div><small className="sample-note">Sample company contact details for demo purposes.</small></aside></div></section>
}

function Field({ label, name, type = 'text', value, onChange, error, required, placeholder }: { label: string; name: string; type?: string; value: string; onChange: (value: string) => void; error?: string; required?: boolean; placeholder?: string }) {
  return <label className="field"><span>{label} {required && <b>*</b>}</span><input name={name} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-invalid={Boolean(error)} />{error && <small className="field-error">{error}</small>}</label>
}

function Contact({ navigate }: { navigate: (path: string) => void }) {
  return <section className="contact-page page-pad"><div className="page-intro"><div className="eyebrow"><span className="eyebrow-dot" /> Here when you need us</div><h1>Let’s talk <em>roofing.</em></h1><p>Big plans, small questions, or somewhere in between—we’re happy to help.</p></div><div className="contact-grid"><div className="contact-card contact-primary"><span className="contact-icon"><Icon name="mail" size={22} /></span><span className="eyebrow">Talk to a real person</span><h2>Good advice is<br />just an email away.</h2><a href="mailto:hello@terratile.example">hello@terratile.example <Icon name="arrow" size={16} /></a><small>Sample contact details for this demo.</small></div><div className="contact-card"><span className="contact-icon"><Icon name="pin" size={22} /></span><span className="eyebrow">Our neck of the woods</span><h2>Rooted in the<br />South West.</h2><p>Serving Bath, Bristol, Somerset, and the surrounding counties.</p><span className="contact-muted">Sample business location · Bath, BA1</span></div><div className="contact-card"><span className="contact-icon"><Icon name="clock" size={22} /></span><span className="eyebrow">When we’re around</span><h2>Here for<br />the good stuff.</h2><p>Monday–Friday, 8:30am–5:00pm<br />Weekends by appointment</p><button className="text-link" onClick={() => navigate('/planner')}>Tell us about your project <span>↗</span></button></div></div><div className="sample-disclaimer">TerraTile is a fictional certification project. Contact information and company details shown are sample content.</div></section>
}

function CTA({ navigate }: { navigate: (path: string) => void }) {
  return <section className="cta-section"><div className="cta-ornament"><div /><div /><div /></div><div className="eyebrow"><span className="eyebrow-dot" /> Your next chapter starts overhead</div><h2>Let’s make room<br />for <em>something good.</em></h2><p>Tell us what you’re planning. We’ll help you find the right way forward.</p><button className="button button-cream" onClick={() => navigate('/planner')}>Start your roof project <Icon name="arrow" size={18} /></button></section>
}

function Footer({ navigate }: { navigate: (path: string) => void }) {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}><span className="brand-mark"><Icon name="roof" size={22} /></span><span>terra<span className="brand-light">tile</span></span></a><p>Beautiful roofs.<br />Smarter building.</p><span className="sample-note">A sample business for demonstration.</span></div><div className="footer-links"><div><strong>Explore</strong><button onClick={() => navigate('/catalogue')}>Our tiles</button><button onClick={() => navigate('/#story')}>Our approach</button><button onClick={() => navigate('/planner')}>Roof planner</button></div><div><strong>Here to help</strong><button onClick={() => navigate('/contact')}>Contact us</button><a href="mailto:hello@terratile.example">Email the team</a><button onClick={() => navigate('/erp')}>Staff demo</button></div><div><strong>Find us</strong><span>Bath, South West England</span><span>Mon–Fri, 8:30am–5:00pm</span><span>hello@terratile.example</span></div></div></div><div className="footer-bottom"><span>© 2026 TerraTile · Sample project</span><span>Made with care, from the ground up.</span></div></footer>
}

function ERP({ navigate, tab, setTab, enquiries, inventory, deliveries, activity, workflowRecords, updateEnquiry, updateDelivery, updateWorkflowRecord }: { navigate: (path: string) => void; tab: string; setTab: (tab: string) => void; enquiries: QuoteRequest[]; inventory: Product[]; deliveries: Delivery[]; activity: Activity[]; workflowRecords: WorkflowRecord[]; updateEnquiry: (id: string, status: EnquiryStatus) => void; updateDelivery: (id: string, status: Delivery['status']) => void; updateWorkflowRecord: (id: string, status: WorkflowRecord['status']) => void }) {
  const tabs = ['Overview', 'Enquiries', 'Products & stock', 'Quotes & orders', 'Deliveries']
  const lowStock = inventory.filter((product) => product.stock < product.reorderAt)
  const awaitingApproval = workflowRecords.filter((record) => record.type === 'quote' && record.status === 'Awaiting approval').length
  const upcoming = deliveries.filter((delivery) => delivery.status === 'Scheduled' || delivery.status === 'Confirmed').length
  return <div className="erp-shell"><aside className="erp-sidebar"><a className="brand erp-brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}><span className="brand-mark"><Icon name="roof" size={22} /></span><span>terra<span className="brand-light">tile</span></span></a><div className="erp-label">WORKSPACE</div><nav className="erp-nav" aria-label="ERP navigation">{tabs.map((item, index) => <button key={item} className={tab === item ? 'erp-nav-item active' : 'erp-nav-item'} onClick={() => setTab(item)}><Icon name={['chart', 'mail', 'box', 'check', 'truck'][index]} size={18} />{item}{item === 'Enquiries' && <span className="nav-count">{enquiries.filter((lead) => lead.status === 'New').length}</span>}</button>)}</nav><div className="erp-sidebar-bottom"><div className="user-chip"><span className="user-avatar">MC</span><span><strong>Maya Chen</strong><small>Sales team · Demo</small></span><span className="more-dots">···</span></div><button className="back-site" onClick={() => navigate('/')}>← Back to website</button></div></aside><main className="erp-main"><div className="erp-topbar"><div><span className="workspace-crumb">TerraTile <span>/</span> Demo workspace</span></div><div className="demo-badge"><span /> Demo data · Changes saved locally</div></div><div className="erp-content"><div className="erp-page-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> TERRATILE WORKSPACE</span><h1>{tab === 'Overview' ? 'Good morning, Maya' : tab}</h1><p>{tab === 'Overview' ? 'Here’s what’s happening across your projects today.' : 'Keep your customer projects moving, one clear next step at a time.'}</p></div>{tab === 'Enquiries' && <button className="button button-primary" onClick={() => navigate('/planner')}><Icon name="plus" size={17} /> New enquiry</button>}</div>
        {tab === 'Overview' && <><div className="metric-grid"><Metric label="New enquiries" value={String(enquiries.filter((item) => item.status === 'New').length).padStart(2, '0')} note="Needs first contact" icon="mail" tone="orange" /><Metric label="Quotes awaiting approval" value={String(awaitingApproval).padStart(2, '0')} note="Manager review needed" icon="clock" tone="sand" /><Metric label="Low-stock products" value={String(lowStock.length).padStart(2, '0')} note="Below reorder threshold" icon="box" tone="sage" /><Metric label="Upcoming deliveries" value={String(upcoming).padStart(2, '0')} note="Next 7 days" icon="truck" tone="blue" /></div><div className="dashboard-grid"><section className="erp-panel lead-panel"><PanelHeading title="Latest enquiries" action="View all" onAction={() => setTab('Enquiries')} /><LeadRows enquiries={enquiries.slice(0, 4)} updateEnquiry={updateEnquiry} compact /></section><section className="erp-panel activity-panel"><PanelHeading title="Automation & activity" action="Activity log" onAction={() => setTab('Quotes & orders')} /><ActivityList activity={activity.slice(0, 5)} /></section></div><div className="erp-panel stock-panel"><PanelHeading title="Stock to keep an eye on" action="View inventory" onAction={() => setTab('Products & stock')} /><InventoryRows inventory={inventory.filter((product) => product.stock < product.reorderAt)} /></div></>}
        {tab === 'Enquiries' && <EnquiriesView enquiries={enquiries} updateEnquiry={updateEnquiry} />}
        {tab === 'Products & stock' && <ProductsView inventory={inventory} />}
        {tab === 'Quotes & orders' && <QuotesView records={workflowRecords} activity={activity} updateWorkflowRecord={updateWorkflowRecord} />}
        {tab === 'Deliveries' && <DeliveriesView deliveries={deliveries} updateDelivery={updateDelivery} />}
      </div></main></div>
}

function Metric({ label, value, note, icon, tone }: { label: string; value: string; note: string; icon: string; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon name={icon} size={19} /></div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><span className="metric-note">{note}</span></div>
}

function PanelHeading({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return <div className="panel-heading"><h2>{title}</h2><button onClick={onAction}>{action} <span>↗</span></button></div>
}

function LeadRows({ enquiries, updateEnquiry, compact = false }: { enquiries: QuoteRequest[]; updateEnquiry: (id: string, status: EnquiryStatus) => void; compact?: boolean }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const filtered = enquiries.filter((item) => (statusFilter === 'All statuses' || item.status === statusFilter) && `${item.name} ${item.product} ${item.address} ${item.id}`.toLowerCase().includes(search.toLowerCase()))
  return <><div className="table-controls"><label className="search-field"><Icon name="search" size={17} /><input aria-label="Search enquiries" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search enquiries" /></label><label className="filter-control"><Icon name="sliders" size={16} /><select aria-label="Filter enquiries by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>New</option><option>Contacted</option><option>Quote in progress</option><option>Won</option><option>Lost</option></select></label></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Customer / project</th><th>Tile & area</th><th>Salesperson</th><th>Follow-up</th><th>Status</th></tr></thead><tbody>{filtered.slice(0, compact ? 4 : undefined).map((lead) => <tr key={lead.id}><td><strong>{lead.name}</strong><small>{lead.address} · {lead.id}</small></td><td>{lead.product}<small>{lead.area} {lead.unit} · {lead.timeframe}</small></td><td>{lead.salesperson}</td><td>{lead.followUp}</td><td><select className={`status-select ${statusClass(lead.status)}`} value={lead.status} onChange={(event) => updateEnquiry(lead.id, event.target.value as EnquiryStatus)} aria-label={`Change status for ${lead.name}`}><option>New</option><option>Contacted</option><option>Quote in progress</option><option>Won</option><option>Lost</option></select></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No enquiries match" text="Try another search term or status filter." />}</div></>
}

function EnquiriesView({ enquiries, updateEnquiry }: { enquiries: QuoteRequest[]; updateEnquiry: (id: string, status: EnquiryStatus) => void }) {
  const count = enquiries.filter((item) => item.status === 'New').length
  return <section className="erp-panel full-panel"><div className="panel-top-note"><span>{enquiries.length} enquiries in your pipeline</span><span className="subtle-count">{count} need first contact</span></div><LeadRows enquiries={enquiries} updateEnquiry={updateEnquiry} /></section>
}

function InventoryRows({ inventory }: { inventory: Product[] }) {
  if (!inventory.length) return <EmptyState title="Stock is looking good" text="No products are currently below their reorder threshold." />
  return <div className="inventory-list">{inventory.map((item) => <div className="inventory-row" key={item.id}><span className="inventory-swatch" style={{ backgroundImage: `url(${item.image})` }} /><div className="inventory-name"><strong>{item.name}</strong><small>{item.sku} · {item.category}</small></div><span className="inventory-quantity">{item.stock} <small>in stock</small></span><div className="stock-bar"><span style={{ width: `${Math.min(100, item.stock / item.reorderAt * 100)}%` }} /></div><span className="low-stock-label">Below reorder</span></div>)}</div>
}

function ProductsView({ inventory }: { inventory: Product[] }) {
  const [search, setSearch] = useState('')
  const filtered = inventory.filter((product) => `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(search.toLowerCase()))
  return <section className="erp-panel full-panel"><div className="products-toolbar"><div><strong>{inventory.length} products</strong><span>Prices shown are guidance per tile</span></div><label className="search-field"><Icon name="search" size={17} /><input aria-label="Search products" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" /></label></div><div className="table-wrap"><table className="data-table"><thead><tr><th>SKU / product</th><th>Material</th><th>Price guidance</th><th>Available</th><th>Reorder at</th><th>Stock status</th></tr></thead><tbody>{filtered.map((product) => <tr key={product.id}><td><strong>{product.sku}</strong><small>{product.name}</small></td><td>{product.material}</td><td>£{product.price.toFixed(2)} / tile</td><td><strong>{product.stock.toLocaleString()}</strong></td><td>{product.reorderAt}</td><td><span className={`status-badge ${product.stock < product.reorderAt ? 'status-warning' : 'status-positive'}`}>{product.stock < product.reorderAt ? 'Reorder review' : 'In stock'}</span></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No products found" text="Try another search term." />}</div><p className="table-disclaimer">All stock and price information is sample data and subject to confirmation by staff.</p></section>
}

function QuotesView({ records, activity, updateWorkflowRecord }: { records: WorkflowRecord[]; activity: Activity[]; updateWorkflowRecord: (id: string, status: WorkflowRecord['status']) => void }) {
  const [filter, setFilter] = useState('All records')
  const visible = filter === 'All records' ? records : records.filter((item) => item.type === filter.toLowerCase().replace(/s$/, ''))
  const orderStatuses: WorkflowRecord['status'][] = ['Confirmed', 'Preparing', 'Ready for delivery', 'Dispatched', 'Delivered']
  return <div className="quotes-layout"><section className="erp-panel full-panel"><div className="quotes-toolbar"><div className="filter-pills"><button className={filter === 'All records' ? 'filter-pill active' : 'filter-pill'} onClick={() => setFilter('All records')}>All records</button><button className={filter === 'Quotes' ? 'filter-pill active' : 'filter-pill'} onClick={() => setFilter('Quotes')}>Quotes</button><button className={filter === 'Orders' ? 'filter-pill active' : 'filter-pill'} onClick={() => setFilter('Orders')}>Orders</button></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Reference</th><th>Customer / product</th><th>Value</th><th>Status</th><th>Next step</th></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><strong>{item.id}</strong><small>{item.type === 'quote' ? 'Quote' : 'Order'}</small></td><td>{item.customer}<small>{item.product}</small></td><td>{item.total}</td><td><span className={`status-badge ${statusClass(item.status)}`}>{item.status}</span></td><td>{item.type === 'quote' && item.status === 'Awaiting approval' ? <button className="mini-action" onClick={() => updateWorkflowRecord(item.id, 'Sent')}>Approve & send</button> : item.type === 'order' ? <select className={`status-select ${statusClass(item.status)}`} value={item.status} onChange={(event) => updateWorkflowRecord(item.id, event.target.value as WorkflowRecord['status'])} aria-label={`Update order status for ${item.id}`}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select> : 'Awaiting customer'}</td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="No records here yet" text="New quotes and orders will appear as the team works." />}</div><p className="table-disclaimer">Manager approval, final pricing, and order confirmation are staff actions in this demo.</p></section><section className="erp-panel quote-activity"><PanelHeading title="Recent activity" action={`${activity.length} events`} onAction={() => {}} /><ActivityList activity={activity.slice(0, 6)} /></section></div>
}

function DeliveriesView({ deliveries, updateDelivery }: { deliveries: Delivery[]; updateDelivery: (id: string, status: Delivery['status']) => void }) {
  return <section className="erp-panel full-panel"><div className="panel-top-note"><span>{deliveries.length} delivery windows on the schedule</span><span className="subtle-count">Final delivery slots confirmed by staff</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Date & window</th><th>Customer / address</th><th>Order</th><th>Status</th><th>Update status</th></tr></thead><tbody>{deliveries.map((delivery) => <tr key={delivery.id}><td><strong>{new Date(`${delivery.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</strong><small>{delivery.window}</small></td><td>{delivery.customer}<small>{delivery.address}</small></td><td>{delivery.order}</td><td><span className={`status-badge ${delivery.status === 'Delayed' ? 'status-warning' : delivery.status === 'Delivered' ? 'status-positive' : 'status-neutral'}`}>{delivery.status}</span></td><td><select className="status-select status-neutral" value={delivery.status} onChange={(event) => updateDelivery(delivery.id, event.target.value as Delivery['status'])} aria-label={`Update delivery status for ${delivery.id}`}><option>Scheduled</option><option>Confirmed</option><option>Dispatched</option><option>Delivered</option><option>Delayed</option></select></td></tr>)}</tbody></table></div><p className="table-disclaimer">Delivery commitments are confirmed by staff. Dates and addresses shown are fictional sample data.</p></section>
}

function ActivityList({ activity }: { activity: Activity[] }) {
  return <div className="activity-list">{activity.length ? activity.map((item) => <div className="activity-item" key={item.id}><span className={`activity-icon ${item.kind}`}><Icon name={item.kind === 'lead' ? 'mail' : item.kind === 'stock' ? 'box' : item.kind === 'order' ? 'truck' : item.kind === 'approval' ? 'check' : 'chart'} size={15} /></span><div><strong>{item.message}</strong><p>{item.detail}</p><small>{item.time}</small></div></div>) : <EmptyState title="No activity yet" text="Updates will appear here as your team works." />}</div>
}

function statusClass(status: string) {
  if (status === 'New' || status.includes('approval')) return 'status-warning'
  if (status === 'Won' || status === 'Delivered' || status === 'Accepted') return 'status-positive'
  if (status === 'Lost' || status === 'Delayed' || status === 'Declined') return 'status-negative'
  if (status === 'Contacted' || status === 'Confirmed') return 'status-blue'
  return 'status-neutral'
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><span>—</span><strong>{title}</strong><p>{text}</p></div>
}

export default App
