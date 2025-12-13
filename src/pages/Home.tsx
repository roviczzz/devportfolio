import { useState, useEffect } from 'react';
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
import usePinterestPins from '../hooks/usePinterestPins';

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
  const { pins, loading: pinsLoading } = usePinterestPins();

  // Masonry grid row spans for visual variety
  const masonrySpans = [2, 3, 2, 4, 3, 2, 3];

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
      links: { github: '#', live: '#' },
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
    // Remove hash from URL on page load/refresh and scroll to top
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
    // Set page title
    document.title = 'Rovic Rodriguez';
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <div className={`navbar ${navInverted ? 'navbar-inverted' : ''}`}>
        <nav>
          <a href="#home" title="Home">
            <img src="/logo.webp" alt="Home" style={{ width: '24px', height: '24px', filter: navInverted ? 'invert(1)' : 'none' }} />
          </a>
          <a href="#about" title="About">
            <Users size={24} />
          </a>
          <a href="#projects" title="Projects">
            <Code2 size={24} />
          </a>
          <a href="#contact" title="Contact">
            <Mail size={24} />
          </a>
        </nav>
      </div>

      {/* Hero Section */}
      <header id="home" className="section container" style={{ minHeight: '80vh', paddingTop: '80px', position: 'relative' }}>
        <div className="flex flex-col justify-center" style={{ maxWidth: '800px' }}>
          <h1 className="text-6xl mb-4">
            Rovic <span>Rodriguez</span>
          </h1>
          <h2 className="text-3xl mb-8 font-tech opacity-90">
            Full-Stack Web Developer & IT Specialist
          </h2>
          <div className="flex gap-4" style={{ flexWrap: 'wrap', margin: '-0.5rem', padding: '0.5rem' }}>
            <a href="mailto:rovic.rodriguez@proton.me" className="px-8 py-3 rounded-full hover:opacity-70 hover:scale-105 transition-all font-tech inline-block flex items-center gap-2" style={{ backgroundColor: '#171717', color: '#e8e8e3', transformOrigin: 'left' }}>
              <Mail size={20} />
              Contact Me
            </a>
            <a href="https://github.com/roviczzz" target="_blank" rel="noopener noreferrer" className="px-8 py-3 rounded-full hover:opacity-70 hover:scale-105 transition-all font-tech inline-block flex items-center gap-2" style={{ backgroundColor: '#171717', color: '#e8e8e3' }}>
              <Github size={20} />
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/rovic-rodriguez/" target="_blank" rel="noopener noreferrer" className="px-8 py-3 rounded-full hover:opacity-70 hover:scale-105 transition-all font-tech inline-block flex items-center gap-2" style={{ backgroundColor: '#171717', color: '#e8e8e3' }}>
              <Linkedin size={20} />
              LinkedIn
            </a>
          </div>
        </div>

        {/* Right Masonry Grid */}
        <div className="hidden lg:block" style={{ 
          position: 'absolute',
          right: '2rem',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '400px',
          maxHeight: '60vh',
          overflow: 'hidden'
        }}>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.5rem',
            gridAutoRows: '80px'
          }}>
            {pinsLoading ? (
              // Loading skeleton
              masonrySpans.map((span, index) => (
                <div 
                  key={`skeleton-${index}`}
                  style={{ 
                    gridRow: `span ${span}`, 
                    overflow: 'hidden', 
                    borderRadius: '4px',
                    backgroundColor: '#374151',
                    animation: 'pulse 2s infinite'
                  }} 
                />
              ))
            ) : (
              // Pinterest pins or fallback images
              pins.slice(0, 7).map((pin, index) => (
                <div 
                  key={pin.id}
                  style={{ 
                    gridRow: `span ${masonrySpans[index] || 2}`, 
                    overflow: 'hidden', 
                    borderRadius: '4px' 
                  }}
                >
                  <img 
                    src={pin.imageUrl} 
                    alt={pin.title || 'Gallery'} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
              ))
            )}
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
            <p className="text-xl leading-relaxed opacity-90 mb-4">
              I'm in my 4th-year IT course and a Full-Stack Web Developer who thrives at the intersection of creativity and code. My approach centers on building applications that don't just work—they feel right. Whether I'm architecting backend systems or refining user interfaces, I'm driven by the challenge of transforming complex problems into elegant, intuitive solutions.
            </p>
            <p className="text-xl leading-relaxed opacity-90 mb-4">
              What sets me apart is my genuine curiosity for emerging technologies and my collaborative mindset. I believe the best products are born from diverse perspectives and iterative refinement. From optimizing database queries to fine-tuning responsive layouts, I'm committed to crafting experiences that users love and codebases that developers enjoy working with.
            </p>
            <p className="text-xl leading-relaxed opacity-90">
              Currently, I'm expanding my expertise in cloud infrastructure and modern web frameworks. When I'm not coding, you'll find me exploring new dev tools, reading discussions about the latest tech trends, tinkering with my machines, or video gaming.
            </p>
          </div>
        </div>
        </section>
      </div>

      {/* Education Section */}
      <div className="section-dark">
        <section className="section container" id="education">
          <h2 className="section-title">Education</h2>
          <div className="flex flex-col gap-8">
            <div className="border-l-2 border-[var(--text-light)] pl-6 py-2">
              <div className="flex flex-col md:flex-row justify-between mb-2">
                <h3 className="text-2xl font-bold">De La Salle University - Dasmarinas</h3>
                <span className="font-tech text-[var(--text-light)]">August 2022 - Present</span>
              </div>
              <p className="text-xl mb-2">Bachelor of Science in Information Technology</p>
              <div className="flex items-center gap-2 opacity-80">
                <Award size={18} className="text-[var(--text-light)]" />
                <p>Consistent Dean’s Lister: 1st Honor’s List (AY 2022 – 2025, 1st -2nd Semester)</p>
              </div>
            </div>

            <div className="border-l-2 border-[var(--text-light)] pl-6 py-2">
              <div className="flex flex-col md:flex-row justify-between mb-2">
                <h3 className="text-2xl font-bold">De La Salle University - Dasmarinas</h3>
                <span className="font-tech text-[var(--text-light)]">2020 - 2022</span>
              </div>
              <p className="text-xl mb-2">Information and Communication Technology</p>
              <div className="flex items-center gap-2 opacity-80">
                <Award size={18} className="text-[var(--text-light)]" />
                <p>With High Honors Award (A.Y. 2021-2022), With Honors Award (A.Y. 2020-2021)</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Tech Stack Section */}
      <div className="section-dark">
        <section className="section container" id="skills">
        <h2 className="section-title">Tech Stack & Tools</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { name: 'HTML', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/html-5--v1.png" alt="html-5" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'CSS', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/css3.png" alt="css3" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'JavaScript', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/javascript.png" alt="javascript" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Node.js', icon: <img width="32" height="32" src="https://img.icons8.com/fluency/32/node-js.png" alt="node-js" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Java', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/java-coffee-cup-logo--v1.png" alt="java" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'React', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/react-native.png" alt="react" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'TypeScript', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/typescript.png" alt="typescript" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'C#', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/c-sharp-logo.png" alt="c-sharp" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'C++', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/c-plus-plus-logo.png" alt="c-plus-plus" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Python', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/python.png" alt="python" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Dart', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/dart-language.png" alt="dart" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'MongoDB', icon: <img width="32" height="32" src="https://img.icons8.com/color/32/mongodb.png" alt="mongodb" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'MySQL', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/mysql-logo.png" alt="mysql" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Firebase', icon: <img width="32" height="32" src="https://img.icons8.com/color/32/firebase.png" alt="firebase" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Docker', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/docker.png" alt="docker" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
            { name: 'Kubernetes', icon: <img width="32" height="32" src="https://img.icons8.com/ios-filled/32/kubernetes.png" alt="kubernetes" style={{ filter: 'brightness(0) saturate(100%) invert(1)' }} /> },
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
        </section>
      </div>

      {/* Soft Skills Section */}
      <div className="section-dark">
        <section className="section container">
          <h2 className="section-title">Soft Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { name: 'Adaptability', icon: <Brain size={32} /> },
              { name: 'Collaboration', icon: <Users size={32} /> },
              { name: 'Communication', icon: <MessageSquare size={32} /> },
              { name: 'Time Management', icon: <Clock size={32} /> },
              { name: 'Problem-Solving', icon: <BookOpen size={32} /> },
            ].map((skill) => (
              <div key={skill.name} className="group flex flex-col items-center text-center p-6 border border-gray-700 bg-white/5 rounded-xl hover:border-[var(--text-light)] hover:bg-white/10 transition-all duration-300 hover:-translate-y-2">
                <div className="text-gray-400 mb-4 group-hover:text-[var(--text-light)] transition-colors">
                  {skill.icon}
                </div>
                <h3 className="text-lg font-bold tracking-wide">{skill.name}</h3>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Achievements Section */}
      <div className="section-dark">
        <section className="section container">
          <h2 className="section-title">Experiences</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Capstone Project Lead",
                description: "Led development of Smart Cafe E-Commerce System for Blessings Cafe",
                icon: <Code2 size={32} />
              },
              {
                title: "Co-Developer",
                description: "S-CORE Management System for Strategic Communications Office of DLSU-D",
                icon: <Briefcase size={32} />
              },
              {
                title: "Documentation Committee",
                description: "DLSU-D College of Information and Computer Studies Student Government",
                icon: <BookOpen size={32} />
              },
              {
                title: "Logistics Committee",
                description: "DLSU-D College of Information and Computer Studies Student Government (Previously known as CSCS)",
                icon: <Users size={32} />
              },
              {
                title: "Master the Mainframe 2020 Certificate",
                description: "IBM Master the Mainframe 2020",
                icon: <Server size={32} />
              },
              {
                title: "Introduction to Cybersecurity Certificate",
                description: "Cisco Networking Academy",
                icon: <Shield size={32} />
              },
              {
                title: "CyberSecurity Essentials Certificate",
                description: "Cisco Networking Academy",
                icon: <Shield size={32} />
              },
              {
                title: "Introduction to IOT Certificate",
                description: "CISCO Networking Academy",
                icon: <Wifi size={32} />
              },
              {
                title: "Work Immersion Completion Certificate",
                description: "Topserve Service Solutions Inc. | Work Immersion Program",
                icon: <Zap size={32} />
              },
            ].map((achievement, idx) => (
              <div key={idx} className="group flex flex-col p-6 border border-gray-700 bg-white/5 rounded-xl hover:border-[var(--text-light)] hover:bg-white/10 transition-all duration-300 hover:-translate-y-2">
                <div className="text-gray-400 mb-4 group-hover:text-[var(--text-light)] transition-colors">
                  {achievement.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{achievement.title}</h3>
                <p className="text-gray-400 group-hover:text-[var(--text-light)] transition-colors">{achievement.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Projects Section */}
      <div className="section-dark">
        <section className="section container" id="projects">
        <h2 className="section-title">Projects & Activities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <div 
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="border border-gray-700 hover:border-[var(--text-light)] transition-all overflow-hidden cursor-pointer hover:transform hover:scale-105"
            >
              <div className="aspect-video bg-gray-800 flex items-center justify-center border-b border-gray-700">
                <img 
                  src={project.image} 
                  alt={project.title}
                  style={{ maxWidth: project.id === 1 ? '550px' : '90%', width: '100%', height: 'auto', aspectRatio: '16/9', objectFit: 'contain' }}
                />
              </div>
              <div className="p-8">
                <div className="flex flex-col md:flex-row justify-between mb-4" style={{ gap: '0.5rem' }}>
                  <h3 className="text-3xl font-bold">{project.title}</h3>
                  <span className="font-tech text-[var(--text-light)]" style={{ fontSize: 'clamp(0.875rem, 2vw, 1rem)' }}>{project.date}</span>
                </div>
                <h4 className="text-xl mb-4 font-tech text-gray-400">{project.subtitle}</h4>
                <p className="mb-6 opacity-80 leading-relaxed">{project.description}</p>
                <div className="flex gap-4 flex-wrap">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="px-3 py-1 border border-gray-700 text-sm font-tech">{tech}</span>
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
