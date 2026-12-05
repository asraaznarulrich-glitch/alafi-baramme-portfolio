import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type TouchEvent } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, Code2, Video, Sparkles, Github, Instagram, Youtube, X, Menu } from "lucide-react";

import videoAsset from "@/assets/codecontenu_presentation.mp4.asset.json";
import { checkApiHealth } from "@/lib/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Alafi Baramme | Développeur web & créateur de contenu — Codecontenu" },
      { name: "description", content: "Découvrez le portfolio d'Alafi Baramme : développement web, applications, création de contenu et projets numériques." },
      { name: "keywords", content: "Alafi Baramme, Codecontenu, développeur web, création de contenu, portfolio, applications web" },
      { property: "og:title", content: "Alafi Baramme | Développeur web & créateur de contenu" },
      { property: "og:description", content: "Développement web, applications et création de contenu : découvrez les projets de Codecontenu." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://codecontenu4.netlify.app/" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const EMAIL = "asraaznarulrich@gmail.com";
const API_BASE_URL = (import.meta.env.VITE_API_URL || "https://alafi-baramme-portfolio.onrender.com").replace(/\/$/, "");
const GITHUB = "https://github.com/asraaznarulrich-glitch";
const CHANNEL = "https://youtube.com/@codecontenu";
const REEL = "https://www.facebook.com/share/r/1DuzDqNbik/";
const STORE = "https://codecontenu.mychariow.store/";
const socials = [
  { name: "Instagram", handle: "@codecontenu", url: "https://www.instagram.com/codecontenu/", Icon: Instagram },
  { name: "TikTok", handle: "@codecontenu", url: "https://www.tiktok.com/@codecontenu", Icon: Video },
  { name: "YouTube", handle: "@codecontenu", url: CHANNEL, Icon: Youtube },
  { name: "Facebook", handle: "IAF Plateforms", url: "https://www.facebook.com/IAFPLATEFORMS", Icon: Video },
  { name: "GitHub", handle: "asraaznarulrich-glitch", url: GITHUB, Icon: Github },
];
const projects = [
  {
    type: "Application web",
    name: "Orbitacle",
    tagline: "Le travail d'équipe, avec une vue claire.",
    description: "Une application pour organiser les tâches, suivre l'avancement de l'équipe et garder les priorités visibles.",
    url: "https://orbitacle.base44.app",
    host: "orbitacle.base44.app",
    tags: ["Gestion de tâches", "Collaboration"],
  },
  {
    type: "Site web",
    name: "LivingArch",
    tagline: "Un atelier d'architecture en ligne.",
    description: "Un espace pour découvrir des projets d'architecture, explorer des terrains et prendre contact avec l'atelier.",
    url: "https://livingarch.base44.app",
    host: "livingarch.base44.app",
    tags: ["Architecture", "Portfolio"],
  },
  {
    type: "Portfolio client",
    name: "Alex Martin",
    tagline: "Un portfolio clair pour valoriser un parcours informatique.",
    description: "Un site réalisé pour un ami afin de présenter son profil, ses compétences techniques, ses projets et ses objectifs professionnels.",
    url: "https://joyful-biscotti-4b8889.netlify.app/",
    host: "joyful-biscotti-4b8889.netlify.app",
    tags: ["Portfolio", "Développement web", "Projet réalisé pour un ami"],
  },
  {
    type: "Projet numérique",
    name: "Tchad Tech",
    tagline: "Une réalisation numérique signée Codecontenu.",
    description: "Découvrez Tchad Tech directement sur son site et explorez cette réalisation parmi les projets développés par Codecontenu.",
    url: "https://tchad-tech.base44.app",
    host: "tchad-tech.base44.app",
    tags: ["Projet web", "Base44"],
  },
  {
    type: "Application web",
    name: "LeftSend",
    tagline: "Une autre idée mise en ligne.",
    description: "Découvrez LeftSend directement sur son site et explorez cette réalisation parmi les projets développés par Codecontenu.",
    url: "https://leftsend.base44.app",
    host: "leftsend.base44.app",
    tags: ["Application web", "Base44"],
  },
  {
    type: "Application web",
    name: "Application de la probabilité",
    tagline: "Application de la probabilité",
    description: "Projet ajouté à la sélection. Le lien de lancement sera associé dès qu'il sera fourni.",
    url: "",
    host: "Lien à ajouter",
    tags: ["Probabilités", "Application"],
  },
];
const services = [
  { Icon: Code2, title: "Développement web", text: "Des sites et applications rapides, accessibles et adaptés à ton activité." },
  { Icon: Video, title: "Création vidéo", text: "Des vidéos courtes et des présentations qui rendent la technologie plus simple." },
  { Icon: Sparkles, title: "Visibilité de marque", text: "Des contenus créatifs pour présenter un produit à une audience intéressée par la tech." },
];
const questions = [
  { q: "Combien de temps faut-il pour créer un site ?", a: "Cela dépend du projet. Une première version peut être prête en quelques jours, puis évoluer selon les retours." },
  { q: "Tu peux présenter ma marque dans tes vidéos ?", a: "Oui, si le produit correspond à l'univers tech et créatif de Codecontenu. Contacte-moi pour en discuter." },
  { q: "Tu travailles à distance ?", a: "Oui. Les échanges et le suivi du projet peuvent se faire entièrement en ligne." },
];

function Index() {
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [projectOrder, setProjectOrder] = useState(() => projects.map((_, index) => index));
  const touchStartX = useRef<number | null>(null);
  const [isMobileDeck, setIsMobileDeck] = useState(false);
  const [projectScrollProgress, setProjectScrollProgress] = useState(0);
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [contactStatus, setContactStatus] = useState({ type: "", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const updateContactField = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setContactForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submitContactForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setContactStatus({ type: "", message: "" });
    try {
      const response = await fetch(API_BASE_URL + "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "L'envoi a échoué. Réessayez.");
      setContactForm({ name: "", email: "", subject: "", message: "", website: "" });
      setContactStatus({ type: "success", message: "Merci ! Ton message a bien été envoyé. Je te répondrai dès que possible." });
    } catch (error) {
      setContactStatus({ type: "error", message: error instanceof Error ? error.message : "Une erreur est survenue. Réessaie plus tard." });
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    const updateDeckSize = () => setIsMobileDeck(window.innerWidth <= 600);
    updateDeckSize();
    window.addEventListener("resize", updateDeckSize);
    return () => window.removeEventListener("resize", updateDeckSize);
  }, []);

  useEffect(() => {
    const shuffleProjects = () => {
      setProjectOrder((current) => {
        const next = [...current];
        for (let index = next.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
        }
        if (next.every((projectId, index) => projectId === current[index])) {
          next.push(next.shift() as number);
        }
        return next;
      });
      setActiveProjectIndex(0);
    };
    const intervalId = window.setInterval(shuffleProjects, 9000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const section = document.getElementById("projets");
    if (!section) return;

    let ticking = false;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const start = window.innerHeight * 0.72;
      const finish = window.innerHeight * 0.16;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - finish)));
      setProjectScrollProgress((current) => Math.abs(current - progress) < 0.004 ? current : progress);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const showPreviousProject = () => setActiveProjectIndex((current) => (current - 1 + projects.length) % projects.length);
  const showNextProject = () => setActiveProjectIndex((current) => (current + 1) % projects.length);
  const handleProjectTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(distance) > 45) {
      if (distance > 0) showPreviousProject();
      else showNextProject();
    }
    touchStartX.current = null;
  };

  return (
    <main className="site-shell">
      <header className="site-header">
        <nav className="nav-wrap" aria-label="Navigation principale">
          <Link to="/" className="brand-lockup" aria-label="Codecontenu, accueil">
            <img src="/codecontenu-logo.svg" alt="Logo Codecontenu" className="brand-logo" />
            <span>codecontenu<span className="brand-dot">.</span></span>
          </Link>
          <div className="center-menu">
            <button
              type="button"
              className={`center-menu-toggle${isMenuOpen ? " is-open" : ""}`}
              aria-expanded={isMenuOpen}
              aria-controls="portfolio-main-menu"
              aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? <X size={21} /> : <Menu size={22} />}
              <span>MENU</span>
            </button>
            {isMenuOpen && (
              <div className="center-menu-panel" id="portfolio-main-menu">
                <a href="#accueil" onClick={() => setIsMenuOpen(false)}>Accueil <span>00</span></a>
                <a href="#presentation" onClick={() => setIsMenuOpen(false)}>À propos <span>01</span></a>
                <a href="#projets" onClick={() => setIsMenuOpen(false)}>Projets réalisés <span>02</span></a>
                <a href="#video" onClick={() => setIsMenuOpen(false)}>Présentation vidéo <span>03</span></a>
                <a href="#services" onClick={() => setIsMenuOpen(false)}>Services <span>04</span></a>
                <a href="#liens" onClick={() => setIsMenuOpen(false)}>Contact & réseaux <span>05</span></a>
              </div>
            )}
          </div>
          <a className="nav-contact" href={`mailto:${EMAIL}`}>Me contacter <ArrowUpRight size={16} /></a>
        </nav>
      </header>
      <section id="accueil" className="hero-section">
        <div className="content-width hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> CRÉATION · CODE · TRANSMISSION</div>
            <h1>Je transforme les idées en <span>expériences numériques.</span></h1>
            <p className="hero-lead">Je suis Alafi, créateur de contenu et développeur web. Je conçois des projets utiles et je partage ce que j'apprends autour de la technologie.</p>
            <div className="hero-actions">
              <a href="#projets" className="button-primary">Découvrir mes projets <ArrowUpRight size={17} /></a>
              <a href={"mailto:" + EMAIL} className="button-secondary">Parlons de ton idée</a>
            </div>
          </div>
          <div className="hero-art" aria-label="Identité visuelle Codecontenu">
            <div className="hero-orb hero-orb-one" />
            <div className="hero-orb hero-orb-two" />
            <img src="/codecontenu-logo.svg" alt="" className="hero-logo" />
            <div className="hero-art-caption"><span>CODECONTENU</span><span>01 / DIGITAL STUDIO</span></div>
          </div>
        </div>
        <div className="content-width hero-bottom">
          <span>Développement web</span><i /> <span>Création de contenu</span><i /> <span>Projets numériques</span>
        </div>
      </section>

      <section id="presentation" className="section-block intro-section">
        <div className="content-width intro-grid">
          <div>
            <p className="section-kicker">01 — QUI SUIS-JE ?</p>
            <h2>La technologie devient plus forte quand on la partage.</h2>
          </div>
          <div className="intro-copy">
            <p>Codecontenu est mon espace de création. J'y rassemble le développement web, l'expérimentation et la pédagogie pour rendre les outils numériques plus accessibles.</p>
            <p>Mon approche : comprendre le besoin, construire une solution claire, puis documenter et partager le chemin.</p>
            <div className="stats-row">
              <div><strong>06</strong><span>projets présentés</span></div>
              <div><strong>03</strong><span>domaines de création</span></div>
              <div><strong>01</strong><span>objectif : créer utile</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="projets" className="section-block projects-section">
        <div className="content-width">
          <div className="section-heading" style={{ opacity: 1 - projectScrollProgress, transform: `translateY(${-28 * projectScrollProgress}px)`, maxHeight: `${180 * (1 - projectScrollProgress)}px`, marginBottom: `${34 * (1 - projectScrollProgress)}px`, overflow: "hidden", pointerEvents: projectScrollProgress > 0.92 ? "none" : "auto" }}>
            <div><p className="section-kicker">02 — SÉLECTION DE TRAVAUX</p><h2>Des idées mises en ligne.</h2></div>
            <p>Chaque projet part d’un besoin : présenter une activité, simplifier une organisation ou donner vie à une idée. Explore les réalisations et parlons de la tienne.</p>
          </div>
          <div className="project-deck" aria-label="Galerie de projets en éventail" tabIndex={0} onKeyDown={(event) => { if (event.key === "ArrowLeft") showPreviousProject(); if (event.key === "ArrowRight") showNextProject(); if ((event.key === " " || event.key === "Enter") && projects[projectOrder[activeProjectIndex]].url) { event.preventDefault(); setSelectedProject(projects[projectOrder[activeProjectIndex]]); } }} onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={handleProjectTouchEnd}>
            {projectOrder.map((projectId, index) => {
              const project = projects[projectId];
              const relativeIndex = (index - activeProjectIndex + projects.length) % projects.length;
              const fanOrder = [0, -1, 1, -2, 2, 3];
              const position = fanOrder[relativeIndex] ?? relativeIndex;
              const fanX = position * (isMobileDeck ? 22 : 76);
              const fanY = Math.abs(position) * (isMobileDeck ? 5 : 10);
              const fanRotation = position * (isMobileDeck ? 4 : 7);
              const x = fanX;
              const y = fanY;
              const rotation = fanRotation;
              return (
                <article
                  className={`project-card project-deck-card${relativeIndex === 0 ? " is-front" : ""}`}
                  key={project.name}
                  style={{
                    zIndex: relativeIndex === 0 ? 20 : 10 - Math.abs(position),
                    transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`,
                    pointerEvents: relativeIndex === 0 ? "auto" : "none",
                  }}
                  aria-hidden={relativeIndex !== 0}
                  role={project.url ? "link" : "group"}
                  tabIndex={relativeIndex === 0 && project.url ? 0 : -1}
                  aria-label={project.url ? `Ouvrir le projet ${project.name} dans un nouvel onglet` : project.name}
                  onClick={(event) => {
                    if (!project.url || (event.target as HTMLElement).closest("a, button")) return;
                    window.open(project.url, "_blank", "noopener,noreferrer");
                  }}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget || !project.url) return;
                    if (event.key === "Enter") {
                      event.preventDefault();
                      window.open(project.url, "_blank", "noopener,noreferrer");
                    }
                  }}
                >
                  <div className="project-topline"><span>0{index + 1}</span><span>{project.type}</span></div>
                  <div className="project-symbol">{index === 0 ? <Code2 size={27} /> : index === 1 ? <Sparkles size={27} /> : <Code2 size={27} />}</div>
                  <h3>{project.name}</h3>
                  <p className="project-tagline">{project.tagline}</p>
                  <p className="project-description">{project.description}</p>
                  <div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  <div className="project-footer"><span>{project.host}</span><div className="project-actions"><button type="button" className="project-details-button" onClick={() => setSelectedProject(project)} tabIndex={relativeIndex === 0 ? 0 : -1}>Découvrir ce projet <ArrowUpRight size={15} /></button>{project.url && <a href={project.url} target="_blank" rel="noreferrer" tabIndex={relativeIndex === 0 ? 0 : -1}>Ouvrir le site <ArrowUpRight size={16} /></a>}</div></div>
                </article>
              );
            })}
          </div>
          <div className="project-deck-controls" aria-label="Commandes de la galerie">
            <button type="button" className="deck-arrow" onClick={showPreviousProject} aria-label="Projet précédent"><ArrowLeft size={18} /></button>
            <div className="deck-pagination" aria-label="Choisir un projet">
              {projectOrder.map((projectId, index) => { const project = projects[projectId]; return <button key={project.name} type="button" className={`deck-dot${index === activeProjectIndex ? " is-active" : ""}`} onClick={() => setActiveProjectIndex(index)} aria-label={`Afficher le projet ${project.name}`} aria-current={index === activeProjectIndex ? "true" : undefined} />; })}
            </div>
            <button type="button" className="deck-arrow" onClick={showNextProject} aria-label="Projet suivant"><ArrowRight size={18} /></button>
          </div>
          <p className="project-deck-hint" style={{ opacity: 1 - projectScrollProgress, pointerEvents: projectScrollProgress > 0.9 ? "none" : "auto" }}><span className="project-deck-indicator" /> Les projets sont présentés en éventail · Glisse ou utilise les flèches pour explorer</p>
          <p className="sr-only" aria-live="polite" aria-atomic="true">Projet {activeProjectIndex + 1} sur {projects.length} : {projects[projectOrder[activeProjectIndex]].name}</p>
        </div>
      </section>

      <section id="video" className="video-section">
        <div className="content-width video-grid">
          <div className="video-copy">
            <p className="section-kicker">03 — EN IMAGES</p>
            <h2>Je construis. Je teste. Je partage.</h2>
            <p>Une présentation de mon univers et de ma démarche, entre création numérique et transmission.</p>
            <a href={CHANNEL} target="_blank" rel="noreferrer" className="text-link">Retrouver mes vidéos <ArrowUpRight size={17} /></a>
          </div>
          <div className="video-frame">
            <video
              src={API_BASE_URL + "/api/media/portfolio"}
              controls
              playsInline
              preload="none"
              className="presentation-video"
              aria-label="Vidéo de présentation Codecontenu"
            />
          </div>
        </div>
      </section>

      <section id="services" className="section-block services-section">
        <div className="content-width">
          <div className="section-heading">
            <div><p className="section-kicker">04 — CE QUE JE FAIS</p><h2>De l'idée au résultat.</h2></div>
            <p>Un accompagnement simple, avec une attention portée à l'utilité et à la qualité.</p>
          </div>
          <div className="service-grid">
            {services.map(({ Icon, title, text }, index) => (
              <article className="service-item" key={title}>
                <div className="service-icon"><Icon size={23} /></div>
                <span className="service-number">0{index + 1}</span>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
          <div className="service-cta"><div><strong>Tu as une idée à concrétiser ?</strong><span>Décrivons ensemble la prochaine étape.</span></div><a href={"mailto:" + EMAIL + "?subject=Parlons%20de%20mon%20projet"}>Démarrer une conversation <ArrowUpRight size={17} /></a></div>
        </div>
      </section>

      <section className="section-block learning-section">
        <div className="content-width learning-grid">
          <div><p className="section-kicker">05 — APPRENDRE & PARTAGER</p><h2>La curiosité en mouvement.</h2></div>
          <div><p>Je publie des contenus autour du développement web, des outils numériques et du vibe coding. L'objectif : apprendre en construisant et aider d'autres personnes à se lancer.</p><div className="learning-links"><a href={CHANNEL} target="_blank" rel="noreferrer"><Youtube size={18} /> YouTube <ArrowUpRight size={15} /></a><a href={REEL} target="_blank" rel="noreferrer"><Video size={18} /> Facebook Reels <ArrowUpRight size={15} /></a><a href={STORE} target="_blank" rel="noreferrer"><Code2 size={18} /> Boutique de cours <ArrowUpRight size={15} /></a></div></div>
        </div>
      </section>

      <section className="faq-section">
        <div className="content-width faq-grid">
          <div><p className="section-kicker">06 — FAQ</p><h2>Quelques réponses.</h2></div>
          <div className="faq-list">{questions.map((item) => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div>
        </div>
      </section>

      <section id="liens" className="contact-section">
        <div className="content-width contact-inner">
          <img src="/codecontenu-logo.svg" alt="" className="contact-logo" />
          <p className="section-kicker">ON CRÉE QUELQUE CHOSE ?</p>
          <h2>Une bonne idée mérite<br />de prendre forme.</h2>
          <p className="contact-intro">Décris-moi ton projet, ta question ou ta proposition. Je te répondrai par e-mail.</p>
          <form className="contact-form" onSubmit={submitContactForm}>
            <div className="contact-form-grid">
              <label>Nom complet<input name="name" value={contactForm.name} onChange={updateContactField} autoComplete="name" maxLength={100} required placeholder="Ton nom" /></label>
              <label>Adresse e-mail<input name="email" type="email" value={contactForm.email} onChange={updateContactField} autoComplete="email" maxLength={254} required placeholder="ton@email.com" /></label>
            </div>
            <label>Sujet<input name="subject" value={contactForm.subject} onChange={updateContactField} maxLength={150} required placeholder="De quoi souhaites-tu parler ?" /></label>
            <label>Ton message<textarea name="message" value={contactForm.message} onChange={updateContactField} rows={6} maxLength={5000} required placeholder="Présente-moi ton besoin ou ton idée..." /></label>
            <label className="contact-honeypot" aria-hidden="true">Ne pas remplir<input name="website" value={contactForm.website} onChange={updateContactField} tabIndex={-1} autoComplete="off" /></label>
            <button className="contact-submit" type="submit" disabled={isSending}>{isSending ? "Envoi en cours..." : "Envoyer mon message"} <ArrowUpRight size={17} /></button>
            {contactStatus.message && <p className={"contact-feedback " + contactStatus.type} role="status" aria-live="polite">{contactStatus.message}</p>}
            <p className="contact-privacy">Tes coordonnées servent uniquement à répondre à ta demande.</p>
          </form>
          <div className="social-list">{socials.map(({ name, handle, url, Icon }) => <a href={url} key={name} target="_blank" rel="noreferrer"><Icon size={17} /><span>{name}</span><small>{handle}</small><ArrowUpRight size={15} /></a>)}</div>
        </div>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 py-10 font-mono text-sm text-muted-foreground">
        <span className="size-8 shrink-0 overflow-hidden rounded-lg border-2 border-foreground shadow-[2px_2px_0_var(--color-primary)]">
          <img src="/codecontenu-logo.svg" alt="" className="size-full object-cover" />
        </span>
        <span>© 2026 Alafi Baramme · Codecontenu</span>
      </footer>
      <footer className="site-footer"><div className="content-width footer-inner"><Link to="/" className="footer-brand"><img src="/codecontenu-logo.svg" alt="" /> codecontenu.</Link><span>© {new Date().getFullYear()} Alafi Baramme. Tous droits réservés.</span><a href={GITHUB} target="_blank" rel="noreferrer">Code source <ArrowUpRight size={14} /></a></div></footer>
      {selectedProject && (
        <div className="project-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}>
          <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
            <button type="button" className="project-modal-close" aria-label="Fermer" onClick={() => setSelectedProject(null)}><X size={20} /></button>
            <p className="section-kicker">APERÇU DE LA RÉALISATION · {selectedProject.type.toUpperCase()}</p>
            <h2 id="project-modal-title">{selectedProject.name}</h2>
            <p className="project-modal-tagline">{selectedProject.tagline}</p>
            <p className="project-modal-description">{selectedProject.description}</p>
            <div className="project-modal-label">Compétences et points clés</div>
            <div className="tag-list">{selectedProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            <div className="project-modal-actions">
              {selectedProject.url ? <a className="button-primary" href={selectedProject.url} target="_blank" rel="noreferrer">Explorer le site <ArrowUpRight size={16} /></a> : <span className="button-secondary" aria-disabled="true">Lien du site à ajouter</span>}
              <a className="button-secondary" href={`mailto:${EMAIL}?subject=${encodeURIComponent("Discutons de mon projet web")}`}>Créer un projet similaire</a>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
