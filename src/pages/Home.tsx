import { useEffect } from 'react';
import { MapPin } from 'lucide-react';

const Home = () => {
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
    document.title = 'Rovic Rodriguez';
  }, []);

  return (
    <div className="landing-page">
      {/* Top Section: Hero + About on left, Widgets on right */}
      <div className="top-layout">
        <div className="top-left">
          {/* Hero Section */}
          <section className="hero-section">
            <img src="/photo-1.webp" alt="Rovic Rodriguez" className="hero-profile-pic" />
            <div className="hero-info">
              <h1 className="hero-name">Rovic Rodriguez</h1>
              <p className="hero-location"><MapPin size={14} /> Cavite, Philippines</p>
              <h2 className="hero-subtitle">Full Stack Web Developer \ IT Specialist</h2>
              <div className="hero-btn-group">
                <a href="mailto:rovic.rodriguez@proton.me" className="hero-btn btn-primary">
                  Get in Touch
                </a>
                <a href="mailto:rovic.rodriguez@proton.me" className="hero-btn btn-ghost">
                  Send Email
                </a>
                <a href="#" className="hero-btn btn-ghost">
                  Resume
                </a>
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="about-section">
            <h2 className="section-title">About</h2>
            <p className="about-text">
              Inspired by building solutions that matter. Takes a practical approach to development, focusing on proficient output and making sure what gets built actually holds up in production. A collaborative team player who communicates well and adapts easily to new challenges.
              </p>
              <br></br>
              <p className="about-text">
              Driven by a genuine curiosity to keep learning and growing, currently channeling into AI development and automation to build smarter, more efficient workflows.
            </p>
          </section>
        </div>

        <div className="top-right hero-widgets">
          <div className="widget widget-small">
            <img src="/photo-2.webp" alt="Decorative widget small" />
          </div>
          <div className="widget widget-large">
            <div className="page-control">
              <div className="dot active"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="two-col">
        {/* Tech Stack Section */}
        <section className="tech-stack-section">
          <h2 className="section-title">Tech Stack</h2>
          
          <div className="tech-category">
            <h3 className="tech-cat-title">Frontend</h3>
            <div className="tech-list">
              <span className="tech-item">Javascript</span>
              <span className="tech-item">Typescript</span>
              <span className="tech-item">React</span>
              <span className="tech-item">Tailwind CSS</span>
            </div>
          </div>

          <div className="tech-category">
            <h3 className="tech-cat-title">Backend</h3>
            <div className="tech-list">
              <span className="tech-item">Node.js</span>
              <span className="tech-item">PostgresSQL</span>
              <span className="tech-item">MongoDB</span>
              <span className="tech-item">Supabase</span>
            </div>
          </div>

          <div className="tech-category">
            <h3 className="tech-cat-title">DevOps</h3>
            <div className="tech-list">
              <span className="tech-item">DigitalOcean</span>
              <span className="tech-item">AWS</span>
              <span className="tech-item">Docker</span>
              <span className="tech-item">Github</span>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section className="experiences-section">
          <h2 className="section-title">Experience</h2>
          <div className="list-group">
            <div className="list-item-row">
              <img src="/experiences/matchme.png" alt="Match Me Auto Group" className="item-image" />
              <div className="item-text-group">
                <h3 className="item-title">Full Stack Web Developer & Project Lead</h3>
                <p className="item-subtitle">Match Me Auto Group • Internship • 2026</p>
              </div>
            </div>
            
            <div className="list-item-row">
              <img src="/experiences/cicssg.png" alt="DLSU-D CICSSG" className="item-image" />
              <div className="item-text-group">
                <h3 className="item-title">Media & Technicals, Logistics Committee</h3>
                <p className="item-subtitle">DLSU-D CICSSG • 2024-2026</p>
              </div>
            </div>

            <div className="list-item-row">
              <img src="/experiences/sot.png" alt="Saints of Today" className="item-image" />
              <div className="item-text-group">
                <h3 className="item-title">Media Member</h3>
                <p className="item-subtitle">Saints of Today • 2025</p>
              </div>
            </div>

            <div className="list-item-row">
              <img src="/experiences/dlsud.png" alt="De La Salle University - Dasmarinas" className="item-image" />
              <div className="item-text-group">
                <h3 className="item-title">BS Information Technology</h3>
                <p className="item-subtitle">De La Salle University - Dasmarinas • 2026</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Projects Section */}
      <section className="projects-section">
        <h2 className="section-title">Projects</h2>
        <div className="two-col">
          <div className="list-item">
            <h3 className="item-title">Smart Cafe</h3>
            <p className="item-meta">Lead Project Developer</p>
            <p className="item-desc">A Full-Fledged Cafe E-Commerce System and powered by a Messenger Chatbot for Blessings Cafe</p>
          </div>

          <div className="list-item">
            <h3 className="item-title">FretMojo</h3>
            <p className="item-meta">Developed Capstone Project</p>
            <p className="item-desc">A guitar-maintenance booking management system for Fret Mojo</p>
          </div>

          <div className="list-item">
            <h3 className="item-title">Hiwaga Hackath0n</h3>
            <p className="item-meta">School Project</p>
            <p className="item-desc">Reservation prototype form for Hackathon participants</p>
          </div>

          <div className="list-item">
            <h3 className="item-title">S-CORE</h3>
            <p className="item-meta">Co-Developed Capstone Project</p>
            <p className="item-desc">Job Request Management System for the Strategic Communications Office of De La Salle University - Dasmarinas</p>
          </div>
        </div>
      </section>

      <div className="two-col">
        {/* Certifications Section */}
        <section className="certifications-section">
          <h2 className="section-title">Certifications</h2>
          <div className="list-group">
            <div className="list-item">
              <h3 className="item-title">Microcredential Preview Experience</h3>
              <p className="item-subtitle">AWS • 2026</p>
            </div>
            <div className="list-item">
              <h3 className="item-title">Certificate of Nomination for Best Capstone</h3>
              <p className="item-subtitle">De La Salle University - Dasmariñas • 2026</p>
            </div>
            <div className="list-item">
              <h3 className="item-title">Work Immersion Program</h3>
              <p className="item-subtitle">Topserve Service Solutions Inc. • 2022</p>
            </div>
          </div>
        </section>

        {/* Social Links Section */}
        <section className="social-links-section">
          <h2 className="section-title">Social Links</h2>
          <div className="list-group">
            <div className="list-item">
              <a href="mailto:rovic.rodriguez@proton.me" style={{ textDecoration: 'none' }}>
                <h3 className="item-title" style={{ color: '#ff2d55' }}>Email</h3>
              </a>
            </div>
          </div>
        </section>
      </div>

      <footer className="footer">
        © 2026 Rovic Rodriguez. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;