import { useEffect, useState } from 'react';
import { MapPin, ChevronRight } from 'lucide-react';
import CommandPalette, { filterItems, getItemIndex } from 'react-cmdk';
import 'react-cmdk/dist/cmdk.css';
import ProjectModal, { type Project } from '../components/ProjectModal';
import WidgetCarousel from '../components/WidgetCarousel';
import DeskCarousel from '../components/DeskCarousel';
import PhotoCarousel from '../components/PhotoCarousel';

const PROJECTS_DATA: Project[] = [
  {
    id: 'smart-cafe',
    title: 'Smart Cafe',
    role: 'Lead Project Developer',
    desc: 'A Full-Fledged Cafe E-Commerce System and powered by a Messenger Chatbot for Blessings Cafe',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Typescript', 'Supabase'],
    images: [],
    websiteUrl: '#',
    sourceUrl: '#'
  },
  {
    id: 'fretmojo',
    title: 'FretMojo',
    role: 'Developed Capstone Project',
    desc: 'A guitar-maintenance booking management system for Fret Mojo',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Typescript', 'Node.js'],
    images: [],
    websiteUrl: '#',
  },
  {
    id: 'hiwaga',
    title: 'Hiwaga Hackath0n',
    role: 'School Project',
    desc: 'Reservation prototype form for Hackathon participants',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['Javascript', 'React'],
    images: [],
    sourceUrl: '#'
  },
  {
    id: 'score',
    title: 'S-CORE',
    role: 'Co-Developed Capstone Project',
    desc: 'Job Request Management System for the Strategic Communications Office of De La Salle University - Dasmarinas',
    fullDesc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip',
    tags: ['React', 'Tailwind CSS', 'PostgresSQL'],
    images: [],
  }
];

const CERTIFICATIONS_DATA = [
  {
    id: 'aws-micro',
    title: 'Microcredential Preview Experience',
    issuer: 'AWS • 2026'
  },
  {
    id: 'dlsu-best-capstone',
    title: 'Certificate of Nomination for Best Capstone',
    issuer: 'De La Salle University - Dasmariñas • 2026'
  },
  {
    id: 'topserve-immersion',
    title: 'Work Immersion Program',
    issuer: 'Topserve Service Solutions Inc. • 2022'
  }
];

const Home = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [cmdkSearch, setCmdkSearch] = useState('');
  const [cmdkPage, setCmdkPage] = useState<'root' | 'projects' | 'certs'>('root');

  const filteredProjects = filterItems(
    [
      {
        heading: 'Projects',
        id: 'projects',
        items: PROJECTS_DATA.map((p) => ({
          id: p.id,
          children: (
            <div className="cmdk-custom-item">
              <span className="cmdk-custom-item-title">{p.title}</span>
              <span className="cmdk-custom-item-subtitle">{p.role}</span>
            </div>
          ),
          keywords: [p.title, p.role],
          onClick: () => {
            setSelectedProject(p);
            setCmdkOpen(false);
          }
        }))
      }
    ],
    cmdkSearch
  );

  const filteredCerts = filterItems(
    [
      {
        heading: 'Certifications',
        id: 'certs',
        items: CERTIFICATIONS_DATA.map((c) => ({
          id: c.id,
          children: (
            <div className="cmdk-custom-item">
              <span className="cmdk-custom-item-title">{c.title}</span>
              <span className="cmdk-custom-item-subtitle">{c.issuer}</span>
            </div>
          ),
          keywords: [c.title, c.issuer]
        }))
      }
    ],
    cmdkSearch
  );

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
    document.title = 'Rovic Rodriguez | Full Stack Web Developer';
  }, []);

  return (
    <div className="landing-page">
      {/* Top Section: Hero + About on left, Widgets on right */}
      <div className="top-layout">
        <div className="top-left">
          {/* Hero Section */}
          <section className="hero-section">
            <div className="hero-profile-container">
              <img src="/photo-1.webp" alt="Rovic Rodriguez" className="hero-profile-pic" />
            </div>
            <div className="hero-info">
              <h1 className="hero-name">Rovic Rodriguez</h1>
              <p className="hero-location"><MapPin size={14} /> Cavite, Philippines</p>
              <h2 className="hero-subtitle">Full Stack Web Developer \ IT Specialist \ Exploring DevOps & AI </h2>
              <div className="hero-btn-group">
                <a href="mailto:rovic.rodriguez@proton.me" className="hero-btn btn-primary">
                  Contact Me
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
              Hi! I'm Rovic Rodriguez, a full stack web developer working toward agentic development. I have a passion for coding, learning, and building solutions.
              </p>
              <br></br>
              <p className="about-text">
              My approach to development comes from building practical software, including capstone projects, personal blogs, and web applications. I evaluate software by how it performs in production, and I work alongside other developers to integrate components, review code, and debug issues.
              </p>
              <br></br>
              <p className="about-text">
              Currently, my work centers on AI development and automation. I build custom scripts and integrations that automate routine tasks, which helps systems run consistently with less manual intervention.
            </p>
          </section>
        </div>

        <div className="top-right hero-widgets">
          <div className="widget-wrapper">
            <div className="widget widget-small desk-widget">
              <DeskCarousel />
            </div>
            <p className="widget-label">What's on my desk</p>
          </div>
          <div className="widget-wrapper">
            <div className="widget widget-large">
              <WidgetCarousel />
            </div>
            <p className="widget-label">Interactables</p>
          </div>
          <div className="widget-wrapper">
            <div className="widget widget-large photo-widget">
              <PhotoCarousel />
            </div>
            <p className="widget-label">Gallery</p>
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
        <div className="section-header-row">
          <h2 className="section-title">Projects</h2>
          <button className="view-all-btn" onClick={() => { setCmdkPage('projects'); setCmdkOpen(true); }}>
            View All <ChevronRight className="view-all-icon" size={14} />
          </button>
        </div>
        <div className="two-col">
          {PROJECTS_DATA.map(project => (
            <div 
              key={project.id} 
              className="list-item clickable"
              onClick={() => setSelectedProject(project)}
            >
              <h3 className="item-title">{project.title}</h3>
              <p className="item-meta">{project.role}</p>
              <p className="item-desc">{project.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="two-col">
        {/* Certifications Section */}
        <section className="certifications-section">
          <div className="section-header-row">
            <h2 className="section-title">Certifications</h2>
            <button className="view-all-btn" onClick={() => { setCmdkPage('certs'); setCmdkOpen(true); }}>
              View All <ChevronRight className="view-all-icon" size={14} />
            </button>
          </div>
          <div className="list-group">
            {CERTIFICATIONS_DATA.map((cert) => (
              <div className="list-item" key={cert.id}>
                <h3 className="item-title">{cert.title}</h3>
                <p className="item-subtitle">{cert.issuer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Social Links Section */}
        <section className="social-links-section">
          <h2 className="section-title">Social Links</h2>
          <div className="list-group">
            <a href="mailto:rovic.rodriguez@proton.me" style={{ textDecoration: 'none' }}>
              <div className="list-item-row">
                <img src="/socials/email.png" alt="Email" className="item-image" />
                <div className="item-text-group">
                  <h3 className="item-title">Email</h3>
                  <p className="item-subtitle"></p>
                </div>
              </div>
            </a>

            <a href="https://github.com/roviczzz" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <div className="list-item-row">
                <img src="/socials/github.png" alt="Github" className="item-image" />
                <div className="item-text-group">
                  <h3 className="item-title">Github</h3>
                  <p className="item-subtitle">@roviczzz</p>
                </div>
              </div>
            </a>

            <a href="https://www.linkedin.com/in/rovicrodriguez/" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <div className="list-item-row">
                <img src="/socials/linkedin.png" alt="LinkedIn" className="item-image" />
                <div className="item-text-group">
                  <h3 className="item-title">Linkedin</h3>
                  <p className="item-subtitle">https://www.linkedin.com/in/rovicrodriguez/</p>
                </div>
              </div>
            </a>
          </div>
        </section>
      </div>

      <footer className="footer">
        © 2026 Rovic Rodriguez. All rights reserved.
      </footer>

      {selectedProject && (
        <ProjectModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
        />
      )}

      <CommandPalette
        onChangeSearch={setCmdkSearch}
        onChangeOpen={(open) => {
          setCmdkOpen(open);
          if (!open) setCmdkPage('root');
        }}
        search={cmdkSearch}
        isOpen={cmdkOpen}
        page={cmdkPage}
      >
        <CommandPalette.Page id="root">
          <CommandPalette.List heading="Navigation">
            <CommandPalette.ListItem
              index={0}
              onClick={() => setCmdkPage('projects')}
            >
              Search Projects
            </CommandPalette.ListItem>
            <CommandPalette.ListItem
              index={1}
              onClick={() => setCmdkPage('certs')}
            >
              Search Certifications
            </CommandPalette.ListItem>
          </CommandPalette.List>
        </CommandPalette.Page>

        <CommandPalette.Page id="projects">
          {filteredProjects.length ? (
            filteredProjects.map((list) => (
              <CommandPalette.List key={list.id} heading={list.heading}>
                {list.items.map(({ id, ...rest }) => (
                  <CommandPalette.ListItem
                    key={id}
                    index={getItemIndex(filteredProjects, id)}
                    {...rest}
                  />
                ))}
              </CommandPalette.List>
            ))
          ) : (
            <CommandPalette.FreeSearchAction />
          )}
        </CommandPalette.Page>

        <CommandPalette.Page id="certs">
          {filteredCerts.length ? (
            filteredCerts.map((list) => (
              <CommandPalette.List key={list.id} heading={list.heading}>
                {list.items.map(({ id, ...rest }) => (
                  <CommandPalette.ListItem
                    key={id}
                    index={getItemIndex(filteredCerts, id)}
                    {...rest}
                  />
                ))}
              </CommandPalette.List>
            ))
          ) : (
            <CommandPalette.FreeSearchAction />
          )}
        </CommandPalette.Page>
      </CommandPalette>
    </div>
  );
};

export default Home;