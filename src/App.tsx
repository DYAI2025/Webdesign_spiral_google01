import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Maximize2, Minimize2, Volume2, VolumeX, ExternalLink, Image as ImageIcon } from 'lucide-react';
import Lenis from 'lenis';

// --- Configuration & Data ---
const projects = [
  { 
    id: 1, 
    title: "Orbital Identity", 
    category: "Branding", 
    year: "2026", 
    color: "#4d4dff",
    description: "A complete visual overhaul for a space-exploration venture. The identity focuses on gravitational curves and cosmic color palettes, creating a sense of weightlessness and infinite scale.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", 
    images: ["https://picsum.photos/seed/p1/800/450", "https://picsum.photos/seed/p1b/800/450"],
    links: [{ label: "Visit Site", url: "#" }]
  },
  { 
    id: 2, 
    title: "Signal Atlas", 
    category: "Data Interface", 
    year: "2026", 
    color: "#00ffcc",
    description: "Visualizing global signal data in a real-time 3D environment. This project uses high-frequency data streams to generate organic map structures and dynamic heatmaps.",
    videoUrl: "https://www.youtube.com/embed/z9_S8CnySxk", 
    images: ["https://picsum.photos/seed/p2/800/450", "https://picsum.photos/seed/p2b/800/450"],
    links: [{ label: "Case Study", url: "#" }]
  },
  { id: 3, title: "Neon Archive", category: "Web Experience", year: "2025", color: "#ff00ff", description: "An experimental web portal designed to archive digital artifacts from the neon era.", images: ["https://picsum.photos/seed/p3/800/450"], links: [] },
  { id: 4, title: "Glass Engine", category: "Product Design", year: "2025", color: "#ffffff", description: "Minimalist product design for a next-gen transparency engine.", images: ["https://picsum.photos/seed/p4/800/450"], links: [] },
  { id: 5, title: "Echo Commerce", category: "E-Commerce", year: "2025", color: "#ffcc00", description: "Modular commerce platform for acoustic brands.", images: ["https://picsum.photos/seed/p5/800/450"], links: [] },
  { id: 6, title: "Kinetic Lab", category: "Motion System", year: "2024", color: "#ff3333", description: "A library of kinetic motion patterns for digital interfaces.", images: ["https://picsum.photos/seed/p6/800/450"], links: [] },
  { id: 7, title: "Lunar CRM", category: "SaaS Dashboard", year: "2024", color: "#3399ff", description: "A dashboard for managing lunar colony logistics.", images: ["https://picsum.photos/seed/p7/800/450"], links: [] },
  { id: 8, title: "Aether Notes", category: "Editorial System", year: "2024", color: "#99ff33", description: "Cloud-based editorial system for multi-dimensional publications.", images: ["https://picsum.photos/seed/p8/800/450"], links: [] },
  { id: 9, title: "Pulse Grid", category: "Analytics", year: "2023", color: "#ff6600", description: "Real-time analytics visualization using pulsing grid patterns.", images: ["https://picsum.photos/seed/p9/800/450"], links: [] },
  { id: 10, title: "Magnetic Studio", category: "Portfolio", year: "2023", color: "#00ccff", description: "Portfolio theme for creative studios with magnetic interactions.", images: ["https://picsum.photos/seed/p10/800/450"], links: [] },
  { id: 11, title: "Soft Machines", category: "AI Interface", year: "2023", color: "#ccff00", description: "Exploring the boundary between human and AI.", images: ["https://picsum.photos/seed/p11/800/450"], links: [] },
  { id: 12, title: "Future Index", category: "Research Platform", year: "2022", color: "#ff0066", description: "A platform for indexing long-term research projections.", images: ["https://picsum.photos/seed/p12/800/450"], links: [] }
];

// --- Simple High-Tech Synth for SFX ---
class TechSynth {
  ctx: AudioContext | null = null;
  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  playTrigger() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
  playFocus() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(230, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }
}

const synth = new TechSynth();

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState<typeof projects[0] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Three.js Refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const helixGroupRef = useRef<THREE.Group | null>(null);
  const cardMeshesRef = useRef<THREE.Mesh[]>([]);
  const scrollRef = useRef({ current: 0, smoothed: 0 });
  const mouseRef = useRef({ x: 0, y: 0 });
  const lookAtRef = useRef(new THREE.Vector3(0, 0, 0));
  // Background & UI Refs for parallax
  const atmosphereRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleMute = () => {
    synth.init();
    if (audioRef.current) {
      const newMuted = !audioRef.current.muted;
      audioRef.current.muted = newMuted;
      setIsMuted(newMuted);
      if (!newMuted && audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }
      if (synth.ctx?.state === 'suspended') synth.ctx.resume();
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.FogExp2(0x050505, 0.035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 15);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const helixGroup = new THREE.Group();
    scene.add(helixGroup);
    helixGroupRef.current = helixGroup;

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const pointLight1 = new THREE.PointLight(0xffffff, 100);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);
    const pointLight2 = new THREE.PointLight(0x4d4dff, 50);
    pointLight2.position.set(-10, -5, 5);
    scene.add(pointLight2);

    const radius = 6;
    const height = 45;
    const turns = 2.5;

    const curvePoints = [];
    for (let i = 0; i <= 200; i++) {
        const t = i / 200;
        const angle = t * turns * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = (t - 0.5) * height;
        curvePoints.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 128, 0.15, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9, roughness: 0.2, emissive: 0x111111 });
    const ribbonMesh = new THREE.Mesh(tubeGeo, tubeMat);
    helixGroup.add(ribbonMesh);

    const cardGeometry = new THREE.PlaneGeometry(5, 5);
    const cardMeshes: THREE.Mesh[] = [];

    const createCardTexture = (project: typeof projects[0]) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024; canvas.height = 1024;
      const ctx = canvas.getContext('2d')!;
      const gradient = ctx.createLinearGradient(0, 0, 1024, 1024);
      gradient.addColorStop(0, '#111'); gradient.addColorStop(0.5, project.color); gradient.addColorStop(1, '#000');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1024, 1024);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, 1024, 1024);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 40; ctx.strokeRect(20, 20, 984, 984);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 80px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(project.title.toUpperCase(), 100, 850);
      ctx.font = '40px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(`${project.category} — ${project.year}`, 100, 920);
      ctx.globalAlpha = 0.1; ctx.font = 'bold 500px sans-serif';
      ctx.fillText(project.id < 10 ? '0' + project.id : String(project.id), 400, 600);
      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    };

    projects.forEach((p, i) => {
        const t = i / (projects.length - 1);
        const angle = t * turns * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        // Reversed y so card 0 is at the top
        const y = (0.5 - t) * height;

        const mat = new THREE.MeshStandardMaterial({ 
            map: createCardTexture(p), 
            transparent: true, 
            opacity: 0, 
            side: THREE.DoubleSide, 
            emissive: new THREE.Color(p.color), 
            emissiveIntensity: 0 
        });
        const mesh = new THREE.Mesh(cardGeometry, mat);
        mesh.position.set(x, y, z);
        mesh.lookAt(new THREE.Vector3(0, y, 0));
        mesh.rotateY(Math.PI);
        mesh.userData = { index: i, project: p, t };
        helixGroup.add(mesh);
        cardMeshes.push(mesh);
    });
    cardMeshesRef.current = cardMeshes;

    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
        positions[i*3] = (Math.random()-0.5)*50; positions[i*3+1] = (Math.random()-0.5)*80; positions[i*3+2] = (Math.random()-0.5)*50;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.4 }));
    scene.add(points);

    const lenis = new Lenis({
      duration: 1.8,
      easing: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, // easeInOutCubic
      wheelMultiplier: 1.1,
      touchMultiplier: 2.0,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', (e) => {
      const ly = e.scroll;
      const my = e.limit;
      scrollRef.current.current = ly / my;
      if (!isMuted) synth.playFocus();
    });

    const onClick = () => {
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(mouseRef.current.x, mouseRef.current.y), camera);
      const hits = ray.intersectObjects(cardMeshes);
      if (hits.length > 0) {
        setActiveProject(hits[0].object.userData.project);
        if (!isMuted) synth.playTrigger();
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX/window.innerWidth)*2-1; mouseRef.current.y = -(e.clientY/window.innerHeight)*2+1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMove); window.addEventListener('click', onClick); window.addEventListener('resize', onResize);

    let fid: number;
    const anim = () => {
      fid = requestAnimationFrame(anim);
      // Slightly slower follow-through for cinematic weight (0.12 -> 0.1)
      scrollRef.current.smoothed += (scrollRef.current.current - scrollRef.current.smoothed) * 0.1;
      const sVal = scrollRef.current.smoothed;
      
      // Rotate helix so active card faces Z (camera)
      helixGroup.rotation.y = -sVal * Math.PI * 2 * turns + Math.PI / 2;
      
      // Vertical movement: center the active card at y=0
      helixGroup.position.y = (sVal - 0.5) * height;
      
      // Mouse Parallax with Cinematic Easing
      camera.position.x += (mouseRef.current.x * 2.5 - camera.position.x) * 0.04;
      camera.position.y += (-mouseRef.current.y * 2.5 - camera.position.y) * 0.04;

      points.rotation.y += 0.0005;
      let cIdx = 0; let cDst = Infinity;
      cardMeshes.forEach((c, i) => {
        const dist = Math.abs(c.userData.t - sVal);
        if (dist < cDst) { cDst = dist; cIdx = i; }
        const f = Math.exp(-dist * 10);
        c.scale.setScalar(0.7 + f * 0.85); // Slightly more scale expansion
        const m = c.material as THREE.MeshStandardMaterial;
        m.opacity = 0.05 + f * 0.95; 
        m.emissiveIntensity = f * 2.0; // Even punchier glow (1.5 -> 2.0)
        const wp = new THREE.Vector3(); c.getWorldPosition(wp);
        const cd = wp.distanceTo(camera.position);
        m.opacity *= THREE.MathUtils.clamp(1 - (cd - 12) / 15, 0, 1);
      });
      setCurrentIndex(cIdx);

      // --- MAGNETIC FOCUS ---
      // Dynamically orient camera towards active card for immersion
      const activeCard = cardMeshes[cIdx];
      const activeWorldPos = new THREE.Vector3();
      activeCard.getWorldPosition(activeWorldPos);
      
      // Focus target is a mix of center and active card position
      // Increased weight (0.4 -> 0.45) for stronger magnetic pull
      const focusTarget = new THREE.Vector3(0, 0, 0).lerp(activeWorldPos, 0.45);
      // More viscous lerp (0.08 -> 0.055) for cinematic weight
      lookAtRef.current.lerp(focusTarget, 0.055); 
      camera.lookAt(lookAtRef.current);

      // --- UI & Background Parallax ---
      if (atmosphereRef.current) {
        atmosphereRef.current.style.transform = `translateY(${sVal * -100}px)`;
      }
      if (gridRef.current) {
        gridRef.current.style.transform = `translateY(${sVal * -150}px)`;
      }
      if (headerRef.current) {
        headerRef.current.style.transform = `translateY(${sVal * 30}px)`;
      }
      if (footerRef.current) {
        footerRef.current.style.transform = `translateY(${sVal * -30}px)`;
      }

      renderer.render(scene, camera);
    };
    anim();

    return () => {
      cancelAnimationFrame(fid);
      lenis.destroy();
      window.removeEventListener('mousemove', onMove); window.removeEventListener('click', onClick); window.removeEventListener('resize', onResize);
      renderer.dispose(); containerRef.current?.removeChild(renderer.domElement);
    };
  }, [isMuted]);

  return (
    <div className="relative min-h-screen w-full bg-[#050505] text-[#e0e0e0] select-none">
      <audio ref={audioRef} loop src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" className="hidden" />
      <div ref={atmosphereRef} className="absolute inset-0 atmosphere-gradient opacity-60 z-0 scale-110" />
      <div ref={gridRef} className="absolute inset-0 grid-pattern opacity-[0.03] z-0 scale-110" />
      <div ref={containerRef} className="fixed inset-0 z-10 pointer-events-none" />

      <div className="fixed inset-0 z-50 pointer-events-none p-10 flex flex-col justify-between">
        <nav ref={headerRef} className="flex justify-between items-center pointer-events-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border border-white/40 rotate-45 flex items-center justify-center"><div className="w-4 h-4 bg-white/20"></div></div>
            <span className="text-[10px] tracking-[0.4em] font-bold uppercase">Helix Studio</span>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={toggleMute} className="p-2 border border-white/10 rounded-full hover:bg-white/5 transition-colors">
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button onClick={toggleFullscreen} className="p-2 border border-white/10 rounded-full hover:bg-white/5 transition-colors">
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>
          <div className="flex items-center space-x-8">
            <div className="hidden sm:block text-[10px] tracking-[0.2em] text-white/40 uppercase">Selected Works</div>
            <div className="flex items-baseline space-x-1">
              <span className="text-xl font-light">{(currentIndex + 1).toString().padStart(2, '0')}</span>
              <span className="text-[10px] text-white/30">/</span>
              <span className="text-[10px] text-white/30 tracking-widest">12</span>
            </div>
          </div>
        </nav>

        <footer ref={footerRef} className="flex justify-between items-end pointer-events-auto text-right md:text-left">
          <div className="max-w-xs transition-all duration-500">
            <h1 className="text-4xl font-light tracking-tight leading-none mb-2">{projects[currentIndex]?.title}</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">{projects[currentIndex]?.category} / {projects[currentIndex]?.year}</p>
          </div>
          <div className="flex flex-col items-center space-y-2 opacity-50">
            <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white to-white relative overflow-hidden">
              <div className="absolute inset-0 bg-white animate-[scrollLine_2s_infinite_ease-in-out]" />
            </div>
            <span className="text-[9px] uppercase tracking-[0.3em] vertical-rl rotate-180">Scroll to Explore</span>
          </div>
        </footer>
      </div>

      <div className="fixed right-10 top-1/2 -translate-y-1/2 flex flex-col space-y-4 z-50 pointer-events-none">
        {projects.map((_, i) => (
          <div key={i} className={`transition-all duration-500 rounded-full ${i === currentIndex ? "w-2 h-2 bg-white ring-4 ring-white/10" : "w-1 h-1 bg-white/20"}`} />
        ))}
      </div>

      <main className="relative h-[800vh] z-20" />

      {activeProject && (
        <div className="fixed inset-0 z-[100] bg-[#050505]/98 backdrop-blur-3xl overflow-y-auto">
          <div className="min-h-screen py-24 px-8 md:px-24 flex flex-col items-center">
            <button onClick={() => { setActiveProject(null); if (!isMuted) synth.playTrigger(); }} className="fixed top-10 right-10 z-[110] border border-white/10 px-8 py-4 bg-black/40 backdrop-blur-md uppercase tracking-[0.2em] text-[10px] hover:bg-white/5 transition-colors">Close</button>
            <div className="max-w-4xl w-full">
              <div className="flex justify-between items-start mb-8 transition-all">
                  <span className="text-[9px] uppercase tracking-[0.2em] px-3 py-1.5 bg-white/5 rounded-full border border-white/10">Case {(activeProject.id).toString().padStart(2, '0')}</span>
                  <span className="text-[10px] text-white/30 uppercase tracking-widest">{activeProject.year}</span>
              </div>
              <h3 className="text-6xl md:text-8xl font-light tracking-tighter mb-6">{activeProject.title}</h3>
              <p className="text-xs md:text-sm text-blue-400 uppercase tracking-[0.4em] font-bold mb-12">{activeProject.category}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">
                <div className="md:col-span-8">
                  <p className="text-xl md:text-2xl leading-relaxed text-white/50 font-light mb-12">{activeProject.description}</p>
                  <div className="flex flex-wrap gap-4">
                    {activeProject.links?.map((link, i) => (
                      <a key={i} href={link.url} className="flex items-center gap-3 px-6 py-3 border border-white/10 rounded-full text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all">
                        {link.label} <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-4 border-l border-white/5 pl-8">
                  <h4 className="text-[10px] text-white/30 uppercase tracking-widest mb-4">Features</h4>
                  <ul className="text-xs space-y-2 text-white/60"><li>Spatial Audio</li><li>WebGL Rendering</li><li>Kinetic Type</li></ul>
                </div>
              </div>

              <div className="space-y-12 mb-24">
                {activeProject.videoUrl && (
                  <div className="relative aspect-video w-full border border-white/10 rounded-lg overflow-hidden bg-white/5">
                    <iframe src={activeProject.videoUrl} className="absolute inset-0 w-full h-full" frameBorder="0" allow="autoplay; fullscreen" title={activeProject.title} />
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {activeProject.images?.map((img, i) => (
                    <div key={i} className="aspect-[4/3] w-full border border-white/5 rounded-lg overflow-hidden bg-white/5 group relative">
                      <img src={img} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><ImageIcon size={24} /></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
