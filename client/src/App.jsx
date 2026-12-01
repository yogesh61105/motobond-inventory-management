import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Employee from './pages/Employee.jsx';
import Admin from './pages/Admin.jsx';
import './App.css';

const products = [
  {
    number: '01',
    name: 'Double Sided Tapes',
    description: 'Bonding solutions for mounting, joining and assembly applications.',
    tag: 'BONDING SOLUTIONS',
    visual: 'double'
  },
  {
    number: '02',
    name: 'Masking Tapes',
    description: 'Practical masking solutions for surface protection and finishing.',
    tag: 'SURFACE PROTECTION',
    visual: 'mask'
  },
  {
    number: '03',
    name: 'Packaging Tapes',
    description: 'Reliable sealing solutions for packaging and industrial handling.',
    tag: 'PACKAGING',
    visual: 'pack'
  },
  {
    number: '04',
    name: 'Speciality Tapes',
    description: 'Application-focused adhesive solutions for specific requirements.',
    tag: 'SPECIALITY',
    visual: 'special'
  }
];

const industries = [
  ['01', 'Automotive', 'Assembly, bonding and component applications'],
  ['02', 'Electronics', 'Precision bonding and insulation applications'],
  ['03', 'Manufacturing', 'Production, assembly and surface protection'],
  ['04', 'Packaging', 'Sealing, bundling and packaging operations'],
  ['05', 'Construction', 'Mounting and general-purpose applications']
];

function HomePage() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Motobond Industries home">
          <span className="brand-mark">M</span>
          <span className="brand-name">
            MOTO<span>BOND</span>
            <small>INDUSTRIES</small>
          </span>
        </a>

        <nav className="main-nav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#products">Products</a>
          <a href="#industries">Industries</a>
          <a href="#capabilities">Capabilities</a>
        </nav>

        <a className="header-cta" href="#contact">
          Let's Talk <span>↗</span>
        </a>

        <div className="portal-shortcuts">
          <a href="/employee">Employee</a>
          <a href="/admin">Admin</a>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="kicker-line"></span>
              INDUSTRIAL ADHESIVE SOLUTIONS
            </div>

            <h1>
              The science<br />
              of a stronger<br />
              <span>connection.</span>
            </h1>

            <p className="hero-intro">
              Bringing materials together through dependable adhesive
              tape solutions for industrial applications.
            </p>

            <div className="hero-links">
              <a className="button-primary" href="#products">
                Explore our products <span>↗</span>
              </a>
              <a className="text-link" href="#about">
                Discover Motobond <span>↓</span>
              </a>
            </div>

            <div className="hero-index">
              <span>01 / 04</span>
              <span className="index-rule"></span>
              <span>BUILT AROUND PRECISION</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Abstract industrial adhesive tape illustration">
            <div className="art-label art-label-top">MATERIALS. PERFORMANCE. PRECISION.</div>
            <div className="tape-stack">
              <div className="tape-roll roll-back">
                <div className="roll-core"></div>
              </div>
              <div className="tape-roll roll-middle">
                <div className="roll-core"></div>
              </div>
              <div className="tape-roll roll-front">
                <div className="roll-core"></div>
              </div>
            </div>
            <div className="art-coordinate">MB / 001 — INDUSTRIAL SERIES</div>
            <div className="art-stamp">ENGINEERED<br />TO CONNECT.</div>
            <div className="art-label art-label-bottom">MOTOBOND INDUSTRIES</div>
          </div>

          <div className="hero-side-note">ADHESIVE SOLUTIONS / INDIA</div>
        </section>

        <div className="ticker">
          <div>
            <span>PRECISION BONDING</span><i>✳</i>
            <span>INDUSTRIAL APPLICATIONS</span><i>✳</i>
            <span>RELIABLE MATERIAL SOLUTIONS</span><i>✳</i>
            <span>PRECISION BONDING</span><i>✳</i>
          </div>
        </div>

        <section className="about-section section-pad" id="about">
          <div className="section-number">01 — ABOUT MOTOBOND</div>
          <div className="about-grid">
            <h2>
              Every great build<br />
              begins with a<br />
              <span>strong connection.</span>
            </h2>
            <div className="about-copy">
              <p>
                Motobond Industries focuses on adhesive tape solutions
                designed for the demands of modern industrial applications.
              </p>
              <p>
                From everyday packaging requirements to specialised
                bonding applications, our product categories are organised
                around material needs, application requirements and
                dependable inventory management.
              </p>
              <a href="#products" className="underlined-link">
                Explore product range <span>↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="products-section section-pad" id="products">
          <div className="section-topline">
            <div>
              <div className="section-number">02 — OUR PRODUCTS</div>
              <h2>Solutions that<br /><span>hold things together.</span></h2>
            </div>
            <p className="section-aside">
              Explore adhesive tape categories for different
              bonding, protection and packaging requirements.
            </p>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.number}>
                <div className={`product-art ${product.visual}`}>
                  <span className="product-art-code">MB / {product.number}</span>
                  <div className="mini-roll">
                    <div></div>
                  </div>
                  <span className="product-art-caption">MATERIAL STUDY</span>
                </div>
                <div className="product-meta">
                  <span>{product.tag}</span>
                  <span>{product.number}</span>
                </div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="industries-section section-pad" id="industries">
          <div className="section-number">03 — INDUSTRIES WE SERVE</div>
          <div className="industry-heading">
            <h2>One solution.<br /><span>Many applications.</span></h2>
            <p>
              Adhesive tape applications span multiple industries.
              Discover the sectors where these material solutions
              play an important role.
            </p>
          </div>

          <div className="industry-list">
            {industries.map(([number, name, description]) => (
              <div className="industry-row" key={number}>
                <span className="industry-number">{number}</span>
                <h3>{name}</h3>
                <p>{description}</p>
                <span className="industry-arrow">↗</span>
              </div>
            ))}
          </div>
        </section>

        <section className="capabilities-section section-pad" id="capabilities">
          <div className="section-number">04 — OUR CAPABILITIES</div>
          <h2>More than a product.<br /><span>A complete material approach.</span></h2>

          <div className="capability-grid">
            <article>
              <span>01</span>
              <h3>Product Range</h3>
              <p>Organised adhesive tape categories for different industrial requirements.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Application Focus</h3>
              <p>Material selection based on the intended bonding and usage requirements.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Stock Visibility</h3>
              <p>Structured product and roll-level inventory tracking.</p>
            </article>
            <article>
              <span>04</span>
              <h3>Material Traceability</h3>
              <p>Stock receipt and consumption records for inventory visibility.</p>
            </article>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-inner">
            <div className="section-number">05 — START A CONVERSATION</div>
            <h2>Let's find the<br /><span>right connection.</span></h2>
            <p>
              Have a product requirement or an application to discuss?
              Get in touch with Motobond Industries.
            </p>
            <a className="button-light" href="mailto:info@motobond.com">
              Send an enquiry <span>↗</span>
            </a>
            <span className="contact-decoration">MB.</span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark">M</span>
            <span className="brand-name">
              MOTO<span>BOND</span>
              <small>INDUSTRIES</small>
            </span>
          </a>
          <p>Industrial adhesive solutions.<br />Built around precision.</p>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#products">Products</a>
            <a href="#industries">Industries</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-portals">
            <a href="/employee">Employee Portal ↗</a>
            <a href="/admin">Admin Portal ↗</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Motobond Industries. All rights reserved.</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/employee" element={<Employee />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
