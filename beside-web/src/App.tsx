import { useEffect, useState, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Papa from 'papaparse';

// --- 데이터 타입 정의 ---
interface ClubInfo {
  clubName: string;
  logoUrl: string;
  clubDescription: string;
  showInsta: string;
  instaUrl?: string;
  showWeb: string;
  webUrl?: string;
  showExhibition: string;
  exhibitionTitle?: string;
  exhibitionDescription?: string;
  showExhibitionImage: string;
  exhibitionImageUrl?: string;
}

interface Project extends ClubInfo {
  title: string;
  artist: string;
  imageUrl: string;
  somoim: string;
}

const THEME_BLUE = "#4B75BA";

// 💡 깃허브 페이지 서브 경로 대응 유틸 함수
const getAssetUrl = (path: string) => {
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${path.startsWith('/') ? path.slice(1) : path}`;
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  
  const PROJECTS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSyD2QPaNOlsChOsozQz3UQUSELpXtb9Kv3sqeKyJE_YkvKH4WA752sidymmJbLhTaKKCT2k-0NPTqO/pub?gid=0&single=true&output=csv"; 
  const CLUBS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSyD2QPaNOlsChOsozQz3UQUSELpXtb9Kv3sqeKyJE_YkvKH4WA752sidymmJbLhTaKKCT2k-0NPTqO/pub?gid=835641903&single=true&output=csv";

  useEffect(() => {
    const fetchData = async () => {
      const fetchCSV = (url: string) => new Promise((resolve) => {
        Papa.parse(url, { download: true, header: true, complete: (results) => resolve(results) });
      });
      try {
        const [resProjects, resClubs] = await Promise.all([fetchCSV(PROJECTS_URL), fetchCSV(CLUBS_URL)]) as any[];
        const combinedData = (resProjects.data as any[])
          .filter((p: any) => p.title && p.imageUrl)
          .map((project: any) => {
            const clubMaster = (resClubs.data as ClubInfo[]).find(c => c.clubName?.trim().toLowerCase() === project.somoim?.trim().toLowerCase());
            return { ...project, ...clubMaster };
          }) as Project[];
        setProjects(combinedData);
      } catch (e) { console.error("데이터 로드 실패", e); }
    };
    fetchData();
  }, []);

  return (
    <HashRouter>
      <div className="min-h-screen bg-white text-black font-sans selection:bg-blue-100 overflow-x-hidden scroll-smooth text-left">
        <Header />
        <Routes>
          <Route path="/" element={<HomeView projects={projects} />} />
          <Route path="/projects" element={<ProjectsArchiveView projects={projects} />} />
        </Routes>
        <Footer />
      </div>
    </HashRouter>
  );
}

function Header() {
  const navigate = useNavigate();
  return (
    <header className="max-w-[1600px] mx-auto px-6 md:px-16 pt-12 md:pt-20 flex flex-row justify-between items-start mb-24 md:mb-48">
      <Link to="/" className="w-[60%] md:w-[380px]">
        <img src={getAssetUrl("mainlogo.png")} alt="Be-Side Logo" className="w-full h-auto object-contain" />
      </Link>
      <div className="flex flex-col items-end gap-16">
        <nav className="flex gap-10 text-xl font-black uppercase tracking-tighter text-black">
          <button onClick={() => { navigate('/'); setTimeout(() => document.getElementById('about-section')?.scrollIntoView({behavior:'smooth'}), 100); }} className="hover:text-[#4B75BA] transition-colors">About</button>
          <Link to="/projects" className="hover:text-[#4B75BA] transition-colors">Projects</Link>
        </nav>
        <div className="text-right flex flex-col gap-6 pt-4">
          <div className="flex flex-col gap-1">
            <span className="font-black text-[14px] uppercase tracking-tight" style={{ color: THEME_BLUE }}>Participate</span>
            <ul className="text-[12px] font-bold text-black uppercase leading-tight tracking-tighter">
              <li>YAWAYATS</li><li>VROOM VROOM</li><li>Open Source Lab</li><li>Penser</li><li>Lab void</li><li>MXS</li>
            </ul>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-black text-[14px] uppercase tracking-tight" style={{ color: THEME_BLUE }}>Instagram</span>
            <a href="https://instagram.com/hidc.ex_archive" target="_blank" rel="noreferrer" className="text-[12px] font-bold text-black hover:text-[#4B75BA] transition-colors">@hidc.ex_archive</a>
          </div>
        </div>
      </div>
    </header>
  );
}

function HomeView({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;
  const autoplayRef = useRef(Autoplay({ delay: 4000, stopOnInteraction: false }));
  // 💡 friction 제거됨 (최신 버전 문법 준수)
  const [emblaRef] = useEmblaCarousel({ align: 'start', loop: true, dragFree: true, duration: 25 }, [autoplayRef.current]);
  return (
    <div className="animate-in fade-in duration-700">
      <main className="max-w-[1600px] mx-auto px-6 md:px-16 pb-32">
        <div className="overflow-hidden cursor-grab active:cursor-grabbing" ref={emblaRef}>
          <div className="flex ml-[-20px] md:ml-[-40px]">
            {projects.map((p, i) => (
              <div key={i} className="flex-[0_0_82%] sm:flex-[0_0_58%] md:flex-[0_0_440px] pl-[20px] md:pl-[40px] group">
                <div className="mb-6 h-44 flex flex-col justify-end border-b-2 border-black pb-4">
                  {p.logoUrl && <img src={p.logoUrl} className="h-6 w-fit mb-4 grayscale group-hover:grayscale-0 transition-all" alt="logo" />}
                  <h2 className="text-3xl font-black italic tracking-tighter leading-tight mb-2 uppercase">{p.title}</h2>
                  <p className="text-gray-400 font-bold text-sm uppercase">{p.artist}</p>
                </div>
                <div className="aspect-[4/3] bg-gray-50 shadow-2xl overflow-hidden border border-gray-100">
                  <img src={p.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="work" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <section id="about-section" className="max-w-[1600px] mx-auto px-6 md:px-16 py-32 border-t border-gray-100 flex flex-col md:flex-row gap-12 items-center justify-between">
        <div className="w-[85%] md:w-[90%]"><img src={getAssetUrl("visual.png")} className="w-full h-auto" alt="visual" /></div>
        <div className="w-[60%] md:w-[40%] pt-4 md:pt-10"><img src={getAssetUrl("text.png")} className="w-full h-auto" alt="text" /></div>
      </section>
    </div>
  );
}

function ProjectsArchiveView({ projects }: { projects: Project[] }) {
  const grouped = projects.reduce((acc, p) => {
    const name = p.somoim || "Etc";
    if (!acc[name]) acc[name] = [];
    acc[name].push(p);
    return acc;
  }, {} as Record<string, Project[]>);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="max-w-[1600px] mx-auto px-6 md:px-16 pb-32 space-y-48 animate-in fade-in duration-700">
      {Object.entries(grouped).map(([name, items], idx) => {
        const club = items[0];
        return (
          <div key={idx} className="w-full flex flex-col md:flex-row gap-12 lg:gap-24 items-start border-t border-gray-100 pt-24 first:border-t-0 first:pt-0">
            <div className="w-full md:w-[320px] shrink-0">
              <img src={club.logoUrl} className="w-16 h-auto mb-8 object-contain" alt="club logo" />
              <h2 className="text-5xl font-black mb-6 uppercase italic tracking-tighter">{name}</h2>
              <p className="text-gray-500 font-medium text-[17px] leading-8 mb-10">{club.clubDescription}</p>
              <div className="space-y-3 text-[12px] font-bold uppercase border-t border-gray-100 pt-8">
                {club.showInsta === "TRUE" && club.instaUrl && <p className="flex justify-between"><span>Insta |</span> <a href={club.instaUrl} target="_blank" className="text-gray-400 hover:text-[#4B75BA] underline underline-offset-4 decoration-gray-100">@{club.instaUrl.split('/').filter(Boolean).pop()}</a></p>}
                {club.showWeb === "TRUE" && club.webUrl && <p className="flex justify-between"><span>WEB |</span> <a href={club.webUrl} target="_blank" className="text-gray-400 hover:text-[#4B75BA] underline underline-offset-4 decoration-gray-100">{club.webUrl.replace(/(^\w+:|^)\/\//, '')}</a></p>}
              </div>
            </div>
            <div className="flex-1 w-full">
              {club.showExhibition === "TRUE" && (
                <div className="bg-white pt-16 flex flex-col lg:flex-row gap-12 items-start border-b border-gray-50 pb-12 mb-6">
                  <div className="flex-1">
                    <h3 className="text-2xl font-black mb-6 tracking-tighter italic uppercase">{club.exhibitionTitle}</h3>
                    <p className="text-gray-600 text-[14px] leading-8">{club.exhibitionDescription}</p>
                  </div>
                  {club.showExhibitionImage === "TRUE" && club.exhibitionImageUrl && <img src={club.exhibitionImageUrl} className="w-full lg:w-[320px] shadow-2xl" alt="exhibition" />}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-20 pt-8">
                {items.map((p, pIdx) => (
                  <div key={pIdx} className="group">
                    <div className="mb-4 h-[130px] flex flex-col justify-end">
                      <h4 className="text-[18px] font-black uppercase italic tracking-tighter leading-tight mb-1">{p.title}</h4>
                      <p className="text-[12px] text-gray-400 uppercase font-bold tracking-tight">{p.artist}</p>
                    </div>
                    <div className="aspect-[4/3] bg-gray-50 shadow-2xl overflow-hidden border border-gray-100">
                      <img src={p.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="work" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Footer() {
  return (
    <footer className="w-full pb-32 max-w-[1600px] mx-auto px-6 md:px-16 border-t border-gray-100 pt-32">
      <p className="text-[12px] font-black uppercase tracking-widest text-gray-300">© 2026 BE-SIDE. ALL RIGHTS RESERVED.</p>
    </footer>
  );
}