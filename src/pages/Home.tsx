import { useState, useEffect } from 'react';
import anime from 'animejs';
import { Link } from 'react-router-dom';
import {
  Github,
  Linkedin,
  Mail,
  Code2,
  Server,
  Award,
  BookOpen,
  Users,
  Clock,
  MessageSquare,
  Brain,
  X,
  Briefcase,
  Shield,
  Wifi,
  Zap
} from 'lucide-react';
interface Project {
  id: number;
  title: string;
  date: string;
  subtitle: string;
  description: string;
  fullDescription: string;
  image: string;
  technologies: string[];
  features?: string[];
  links?: { github?: string; live?: string; };
}

const Home = () => {
  const [navInverted, setNavInverted] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeSection, setActiveSection] = useState('home');

  const renderHeroLetters = (text: string) => (
    text.split('').map((char, index) => (
      <span
        key={`${char}-${index}`}
        className="hero-letter"
        aria-hidden="true"
      >
        {char === ' ' ? '\u00A0' : char}
      </span>
    ))
  );

  const projects: Project[] = [
    {
      id: 1,
      title: 'Smart Cafe',
      date: 'Jan 2025 – Dec 2025',
      subtitle: 'Capstone Project | SMART CAFE : A Complete E-Commerce System for Blessings Cafe',
      description: 'A Full-Fledged Cafe E-Commerce System and powered by a Messenger Chatbot for Blessings Cafe',
      fullDescription: 'A comprehensive e-commerce platform for Blessings Cafe featuring online ordering, inventory management, customer relationship management, and automated workflow integration. The system streamlines cafe operations while providing customers with a seamless ordering experience.',
      image: 'blessings-cafe.webp',
      technologies: ['EJS', 'Node.js', 'MongoDB', 'N8N'],
      features: ['Online ordering system', 'Inventory tracking', 'Customer management', 'Automated workflows', 'Payment integration'],
      links: { github: 'https://github.com/roviczzz/Couche-Co', live: 'https://blessingsateverysip.me' },
    },
    {
      id: 2,
      title: 'Souji Carwash',
      date: 'Oct 2025 – Dec 2025',
      subtitle: 'Baby Thesis Project | A Carwash Application For Efficient Doorstep Carwash Service Management',
      description: 'A protoype of a comprehensive mobile and web application that bridges car owners needing convenient doorstep carwashes with service providers, streamlining the booking and service process in the Philippines.',
      fullDescription: 'Souji Carwash is a mobile-first application that revolutionizes the car wash industry by bringing services directly to customers. The platform connects car owners with verified service providers, featuring real-time booking, GPS tracking, and secure payment processing.',
      image: 'Souji.webp',
      technologies: ['Dart', 'Flutter'],
      features: ['Doorstep service booking', 'Real-time tracking', 'Service provider management', 'Payment processing', 'Rating system'],
      links: { github: 'https://github.com/roviczzz/Couche-Souji-Carwash', live: '#' },
    },
    {
      id: 3,
      title: 'S-CORE',
      date: 'Nov 2025 – Dec 2025',
      subtitle: 'Capstone Project Co-Developer | S-CORE Management System for the Strategic Communications Office of De La Salle University - Dasmarinas',
      description: 'Job Request Management System for the Strategic Communications Office of De La Salle University - Dasmarinas',
      fullDescription: 'S-CORE is the official platform for managing approval requests and service requests for the Strategic Communications Office at DLSU-D. It streamlines the process for offices, departments, and organizations to submit requests, track progress, and communicate efficiently with the SCO.',
      image: 's-core.webp',
      technologies: ['EJS', 'Node.js', 'MongoDB'],
      links: { github: 'https://github.com/caryljoycabrera/S-CORE', live: 'https://dlsuds-core.me' },
    },
    {
      id: 4,
      title: 'Hiwaga Hackath0n',
      date: 'July 2025',
      subtitle: 'Hackathon participant reservation form',
      description: 'A prototype of a reservation form for Hackathon participants',
      fullDescription: 'A prototype of a reservation form for Hackathon participants, offering a user-friendly interface for efficient booking and management.',
      image: 'hiwaga-hackathon.webp',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      links: { github: 'https://github.com/roviczzz/hiwaga-hackaton', live: 'https://roviczzz.github.io/hiwaga-hackaton/' },
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const darkSections = document.querySelectorAll('.section-dark');
      let isInDarkSection = false;

      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        // Check if navbar is over a dark section (navbar is at top of viewport)
        if (rect.top <= 100 && rect.bottom > 0) {
          isInDarkSection = true;
        }
      });

      setNavInverted(isInDarkSection);
    };

    handleScroll(); // Check initial state
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [selectedProject]);

  useEffect(() => {
    const sectionIds = ['home', 'about', 'projects', 'contact'];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting);
      if (visible.length > 0) {
        const topmost = visible.reduce((a, b) =>
          a.boundingClientRect.top < b.boundingClientRect.top ? a : b
        );
        setActiveSection(topmost.target.id);
      }
    }, {
      rootMargin: '-10% 0px -10% 0px',
      threshold: 0.1,
    });

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Remove hash from URL on page load/refresh and scroll to top
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
    // Set page title
    document.title = 'Rovic Rodriguez';
  }, []);

  useEffect(() => {
    const timeline = anime.timeline({
      easing: 'spring(1, 80, 10, 0)',
      duration: 1100,
      autoplay: true,
    });

    timeline
      .add({
        targets: '.hero-word:first-child .hero-letter',
        translateY: [36, 0],
        rotateZ: [-6, 0],
        opacity: [0, 1],
        delay: anime.stagger(40, { start: 200 }),
      })
      .add(
        {
          targets: '.hero-word:last-child .hero-letter',
          translateY: [40, 0],
          rotateZ: [-8, 0],
          opacity: [0, 1],
          delay: anime.stagger(35, { start: 120 }),
        },
        '-=1500'
      );

    return () => {
      timeline.pause();
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <div className={`navbar ${navInverted ? 'navbar-inverted' : ''}`}>
        <nav>
          <a href="#home" title="Home" className={activeSection === 'home' ? 'active' : ''}>
            <img src="/logo.webp" alt="Home" style={{ width: '24px', height: '24px', filter: navInverted ? 'invert(1)' : 'none' }} />
          </a>
          <a href="#about" title="About" className={activeSection === 'about' ? 'active' : ''}>
            <Users size={24} />
          </a>
          <a href="#projects" title="Projects" className={activeSection === 'projects' ? 'active' : ''}>
            <Code2 size={24} />
          </a>
          <a href="#contact" title="Contact" className={activeSection === 'contact' ? 'active' : ''}>
            <Mail size={24} />
          </a>
        </nav>
      </div>

      {/* Hero Section */}
      <header id="home" className="hero-section">
        <div className="hero-content">
          <h1 className="hero-heading" aria-label="Rovic Rodriguez">
            <span className="hero-word" aria-hidden="true">
              {renderHeroLetters('Rovic')}
            </span>
            <span className="hero-word" aria-hidden="true">
              {renderHeroLetters('Rodriguez')}
            </span>
          </h1>
          <h2 className="hero-subtitle">
            A Full-Stack Web Developer
          </h2>
          <div className="hero-buttons">
            <a href="mailto:rovic.rodriguez@proton.me" className="hero-btn">
              <Mail size={20} />
              Let's Talk
            </a>
            <div className="hero-links">
              <a href="https://github.com/roviczzz" target="_blank" rel="noopener noreferrer" className="hero-link">
                <Github size={16} />
                GitHub
              </a>
              <a href="https://www.linkedin.com/in/rovicrodriguez/" target="_blank" rel="noopener noreferrer" className="hero-link">
                <Linkedin size={16} />
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* About Section */}
      <div className="section-dark">
        <section className="section container" id="about">
        <h2 className="section-title">About Me</h2>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="relative overflow-hidden rounded-lg">
              <div className="carousel-container">
                {['photo-1.webp', 'photo-2.webp', 'photo-3.webp', 'photo-4.webp', 'photo-5.webp'].map((src, idx) => (
                  <img 
                    key={idx}
                    src={src} 
                    alt={`Profile ${idx + 1}`} 
                    className="carousel-image object-cover rounded-lg"
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="w-full md:w-2/3">
            <p className="text-xl leading-relaxed opacity-90 mb-4 text-justify">
            Full-stack developer focused on building production-ready applications. I prioritize clean architecture, maintainable code, and reliable systems that scale. A collaborative team player with strong communication skills who adapts quickly to new challenges. Currently exploring AI and automation to build smarter workflows.
            </p>
            <p className="text-xl leading-relaxed opacity-90 mb-4 text-justify">
              I believe the best products come from diverse perspectives and iterative refinement. From optimizing database queries to fine-tuning responsive layouts, I'm committed to crafting user-friendly experiences backed by solid engineering.
            </p>
            <p className="text-xl leading-relaxed opacity-90 text-justify">
              When I'm not coding, I'm exploring new dev tools, keeping up with tech trends, tinkering with hardware, or gaming.
            </p>
          </div>
        </div>
        </section>
      </div>

      {/* Education Section */}
      <div className="section-light">
        <section className="section container" id="education">
          <span className="section-title-badge">Education</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-container-light">
              <div className="flex flex-col mb-3">
                <h3 className="text-xl font-bold">DLSU - Dasmarinas</h3>
                <span className="font-tech text-sm opacity-60">Aug 2022 - Present</span>
              </div>
              <p className="text-lg mb-3">BS Information Technology</p>
              <div className="flex items-center gap-2 text-sm">
                <Award size={16} />
                <p>Consistent Dean's Lister — 1st Honor's List (AY 2022–2025)</p>
              </div>
            </div>

            <div className="card-container-light">
              <div className="flex flex-col mb-3">
                <h3 className="text-xl font-bold">DLSU - Dasmarinas</h3>
                <span className="font-tech text-sm opacity-60">2020 - 2022</span>
              </div>
              <p className="text-lg mb-3">ICT Strand</p>
              <div className="flex items-center gap-2 text-sm">
                <Award size={16} />
                <p>With High Honors (AY 2021–2022), With Honors (AY 2020–2021)</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Tech Stack & Tools Section */}
      <div className="section-dark">
        <section className="section container" id="skills">
          <h2 className="section-title">Tech Stack & Tools</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-filled">
              <h3 className="text-xl font-bold tracking-wide mb-4 border-b border-gray-700 pb-2">Tech Stack</h3>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { name: 'JavaScript', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/javascript.png" alt="javascript" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Node.js', icon: <img width="32" height="32" src="https://img.icons8.com/fluency/32/node-js.png" alt="node-js" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Java', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/java-coffee-cup-logo--v1.png" alt="java" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'React', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/react-native.png" alt="react" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'TypeScript', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/typescript.png" alt="typescript" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Python', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/python.png" alt="python" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Dart', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/dart-language.png" alt="dart" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'MongoDB', icon: <img width="32" height="32" src="https://img.icons8.com/color/32/mongodb.png" alt="mongodb" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'MySQL', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/mysql-logo.png" alt="mysql" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Firebase', icon: <img width="32" height="32" src="https://img.icons8.com/color/32/firebase.png" alt="firebase" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Docker', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/docker.png" alt="docker" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Kubernetes', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/kubernetes.png" alt="kubernetes" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                ].map((skill) => (
                  <div key={skill.name} className="flex items-center gap-3 p-4 border border-gray-700 hover:border-[var(--text-light)] transition-colors">
                    <span className="text-[var(--text-light)]">{skill.icon}</span>
                    <span className="font-tech">{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-filled">
              <h3 className="text-xl font-bold tracking-wide mb-4 border-b border-gray-700 pb-2">Tools</h3>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { name: 'Android Studio', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/android-studio--v2.png" alt="android-studio" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'GitHub', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/github.png" alt="github" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'IntelliJ IDEA', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/intellij.png" alt="intellij" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'n8n', icon: <img width="32" height="32" src="/resources/n8n-monochrome.webp" alt="n8n" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'VS Code', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/visual-studio.png" alt="vs-code" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                  { name: 'Visual Studio', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/visual-studio.png" alt="visual-studio" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
                ].map((skill) => (
                  <div key={skill.name} className="flex items-center gap-3 p-4 border border-gray-700 hover:border-[var(--text-light)] transition-colors">
                    <span className="text-[var(--text-light)]">{skill.icon}</span>
                    <span className="font-tech">{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Soft Skills Section */}
      <div className="section-dark section-darker">
        <section className="section container">
          <span className="section-title-badge">Soft Skills</span>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { name: 'Adaptability', icon: <Brain size={28} /> },
              { name: 'Collaboration', icon: <Users size={28} /> },
              { name: 'Communication', icon: <MessageSquare size={28} /> },
              { name: 'Time Management', icon: <Clock size={28} /> },
              { name: 'Problem-Solving', icon: <BookOpen size={28} /> },
            ].map((skill) => (
              <div key={skill.name} className="card-filled flex flex-col items-center text-center gap-3">
                <div className="text-gray-400">
                  {skill.icon}
                </div>
                <h3 className="text-sm font-bold tracking-wide">{skill.name}</h3>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Experiences Section */}
      <div className="section-dark section-darkest">
        <section className="section container">
          <span className="section-title-badge">Experience</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card-filled">
              <h3 className="text-sm font-bold tracking-wide text-gray-400 mb-3 uppercase">Development</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Code2 size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Capstone Project Lead</p>
                    <p className="text-sm text-gray-400">Smart Cafe E-Commerce System for Blessings Cafe</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Briefcase size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Co-Developer</p>
                    <p className="text-sm text-gray-400">S-CORE Management System — DLSU-D Strategic Communications Office</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Zap size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Work Immersion</p>
                    <p className="text-sm text-gray-400">Topserve Service Solutions Inc.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-filled">
              <h3 className="text-sm font-bold tracking-wide text-gray-400 mb-3 uppercase">Organizational</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <BookOpen size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Documentation Committee</p>
                    <p className="text-sm text-gray-400">CICS Student Government — DLSU-D</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Logistics Committee</p>
                    <p className="text-sm text-gray-400">CICS Student Government — DLSU-D</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-filled">
              <h3 className="text-sm font-bold tracking-wide text-gray-400 mb-3 uppercase">Certifications</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Server size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Master the Mainframe 2020</p>
                    <p className="text-sm text-gray-400">IBM</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Introduction to Cybersecurity</p>
                    <p className="text-sm text-gray-400">Cisco Networking Academy</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Cybersecurity Essentials</p>
                    <p className="text-sm text-gray-400">Cisco Networking Academy</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Wifi size={20} className="mt-0.5 shrink-0 text-gray-400" />
                  <div>
                    <p className="font-bold">Introduction to IoT</p>
                    <p className="text-sm text-gray-400">Cisco Networking Academy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Projects Section */}
      <div className="section-dark">
        <section className="section container" id="projects">
        <h2 className="section-title">Projects</h2>
        <div className="projects-grid">
          {projects.map((project) => (
            <div 
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="project-card card-filled"
            >
              <div className="project-image">
                <img 
                  src={project.image} 
                  alt={project.title}
                  style={{ maxWidth: project.id === 1 ? '550px' : '90%', width: '100%', height: 'auto', aspectRatio: '16/9', objectFit: 'contain' }}
                />
              </div>
              <div className="project-content">
                <div className="project-header">
                  <h3 className="project-title">{project.title}</h3>
                  <span className="project-date">{project.date}</span>
                </div>
                <h4 className="project-subtitle">{project.subtitle}</h4>
                <p className="project-description">{project.description}</p>
                <div className="project-technologies">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="tech-tag">{tech}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        </section>
      </div>

      {/* Project Modal */}
      {selectedProject && (
        <div 
          className="modal-overlay"
          onClick={() => setSelectedProject(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(0.5rem, 2vw, 1rem)',
            animation: 'fadeIn 0.3s ease-in-out'
          }}
        >
          <div 
            className="section-dark"
            onClick={(e) => e.stopPropagation()}
            style={{
              border: `2px solid var(--text-light)`,
              maxWidth: '1000px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '8px',
              animation: 'slideUp 0.3s ease-in-out',
              position: 'relative'
            }}
          >
            <div style={{ 
              position: 'sticky', 
              top: 0, 
              backgroundColor: 'var(--bg-dark)',
              borderBottom: '1px solid #374151',
              padding: 'clamp(1rem, 3vw, 1.5rem)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 10,
              gap: '1rem'
            }}>
              <h2 className="text-3xl font-bold" style={{ color: 'var(--text-light)', fontSize: 'clamp(1.25rem, 4vw, 1.875rem)' }}>{selectedProject.title}</h2>
              <button 
                onClick={() => setSelectedProject(null)}
                style={{ 
                  color: 'var(--text-light)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  opacity: 1,
                  transition: 'opacity 0.3s',
                  flexShrink: 0
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                <X size={window.innerWidth < 768 ? 24 : 32} />
              </button>
            </div>
            
            <div className="p-8" style={{ color: 'var(--text-light)', padding: 'clamp(1rem, 3vw, 2rem)' }}>
              <div className="mb-6">
                <img 
                  src={selectedProject.image} 
                  alt={selectedProject.title}
                  style={{ width: '100%', borderRadius: '8px' }}
                />
              </div>
              
              <div className="mb-6">
                <p className="font-tech mb-2" style={{ color: '#9ca3af' }}>{selectedProject.date}</p>
                <h3 className="text-xl font-tech mb-4" style={{ color: '#9ca3af' }}>{selectedProject.subtitle}</h3>
                <p className="text-lg mb-6" style={{ lineHeight: '1.75rem' }}>{selectedProject.fullDescription}</p>
              </div>

              {selectedProject.features && (
                <div className="mb-6">
                  <h4 className="text-2xl font-bold mb-4">Key Features</h4>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                    {selectedProject.features.map((feature, idx) => (
                      <li key={idx} className="text-lg mb-2" style={{ opacity: 0.9 }}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mb-6">
                <h4 className="text-2xl font-bold mb-4">Technologies Used</h4>
                <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                  {selectedProject.technologies.map((tech) => (
                    <span 
                      key={tech} 
                      className="font-tech text-lg"
                      style={{ 
                        padding: '0.5rem 1rem', 
                        border: '1px solid var(--text-light)'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.links && (
                <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                  {selectedProject.links.github && (
                    <a 
                      href={selectedProject.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-tech"
                      style={{
                        padding: 'clamp(0.5rem, 2vw, 0.75rem) clamp(1rem, 3vw, 1.5rem)',
                        border: '1px solid var(--text-light)',
                        color: 'var(--text-light)',
                        transition: 'all 0.3s',
                        fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                        textAlign: 'center'
                      }}
                    >
                      View on GitHub
                    </a>
                  )}
                  {selectedProject.links.live && (
                    <a 
                      href={selectedProject.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-tech"
                      style={{
                        padding: 'clamp(0.5rem, 2vw, 0.75rem) clamp(1rem, 3vw, 1.5rem)',
                        backgroundColor: 'var(--text-light)',
                        color: 'var(--bg-dark)',
                        transition: 'opacity 0.3s',
                        fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                        textAlign: 'center'
                      }}
                    >
                      View Live Demo
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Contact Section */}
      <div className="section-dark">
        <footer className="section container border-t border-gray-700" id="contact">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-4xl font-bold mb-8">Let's Connect</h2>
          <div className="flex gap-8 mb-8">
            <a href="mailto:rovic.rodriguez@proton.me" className="hover:opacity-70 transition-all" style={{ color: '#e8e8e3' }}>
              <Mail size={32} />
            </a>
            <a href="https://github.com/roviczzz" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-all" style={{ color: '#e8e8e3' }}>
              <Github size={32} />
            </a>
            <a href="https://www.linkedin.com/in/rovic-rodriguez/" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-all" style={{ color: '#e8e8e3' }}>
              <Linkedin size={32} />
            </a>
          </div>
          <p className="opacity-50 font-tech text-sm">
            © {new Date().getFullYear()} Rovic. All rights reserved.
          </p>
          <Link 
            to="/privacy-policy" 
            className="opacity-50 hover:opacity-100 font-tech text-sm mt-2 transition-opacity"
            style={{ color: '#e8e8e3' }}
          >
            Privacy Policy
          </Link>
        </div>
        </footer>
      </div>
    </div>
  );
};

export default Home;
