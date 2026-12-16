'use client';

import { useRef } from 'react';
import { LINK_ARROW, Sprite } from './StatsCard';
import styles from './Projects.module.css';

// Newest first. `won` colors the line gold. Media types: photo (fills the frame), logo (centered
// on its own background color), pixel (pixel art at 3x) and video (plays while hovered or focused).
const PROJECTS = [
  {
    title: 'CardioView',
    meta: 'Knight Hacks IX',
    blurb: 'A 3D heart that beats with your real-time ECG. A Polar H10 streams your heartbeat into the browser, every beat moves the heart, and Gemini turns any patient you describe into a rhythm.',
    tags: ['Python', 'FastAPI', 'Three.js', 'Web Bluetooth', 'Gemini'],
    link: { label: 'Devpost', href: 'https://devpost.com/software/cardioview-0qx9uc' },
    media: { type: 'photo', src: '/cardioview-cover.jpg', position: 'top', alt: 'CardioView: a 3D heart beside a live heart rate and ECG trace' },
  },
  {
    title: 'Statura',
    meta: 'AI SaaS startup',
    blurb: 'Tells Florida businesses which new bills and local rules affect them. I built the frontend.',
    tags: ['Next.js', 'TypeScript', 'React', 'Supabase', 'PostgreSQL'],
    link: { label: 'Website', href: 'https://statura.app' },
    media: { type: 'logo', src: '/statura.png', background: '#14233E', alt: 'Statura logo' },
  },
  {
    title: 'CapySynth',
    meta: 'VST3 and AU plugin, 10K+ downloads',
    blurb: 'A pixel-art capybara synth plugin for lofi, house, and synthwave producers. Ships with over 1000 presets.',
    tags: ['JUCE 8', 'C++17', 'VST3', 'AU', 'DSP'],
    link: { label: 'Website', href: 'https://www.capysynth.com/' },
    media: { type: 'pixel', src: '/capysynth-pixel.png', background: '#FA7241', alt: 'CapySynth pixel-art capybara logo' },
  },
  {
    title: 'NeuroView',
    meta: 'Won Best User Design at SwampHacks XI',
    won: true,
    blurb: 'An interactive 3D brain you can explore and study with others in real time.',
    tags: ['Three.js', 'WebGL', 'NIfTI', 'React'],
    link: { label: 'Devpost', href: 'https://devpost.com/software/neuroview' },
    media: { type: 'photo', src: '/neuroview.png', alt: 'NeuroView: a 3D brain scan with MRI slice views' },
  },
  {
    title: 'KINEXIS',
    meta: 'Won Best App at Knight Hacks VIII',
    won: true,
    blurb: "Uses a webcam to measure a patient's range of motion during physical therapy.",
    tags: ['JavaScript', 'OpenCV', 'Computer Vision'],
    link: { label: 'Devpost', href: 'https://devpost.com/software/kinexis' },
    media: { type: 'video', src: '/kinexis-demo.mp4', poster: '/kinexis-poster.jpg', alt: "KINEXIS tracking a person's joints through a webcam" },
  },
  {
    title: 'Sentinel PHI',
    meta: 'Healthcare project',
    blurb: 'Scans documents and flags any protected health information inside them.',
    tags: ['Python', 'Streamlit', 'HIPAA'],
    link: { label: 'GitHub', href: 'https://github.com/CodingWithKantecki/sentinel-phi-scanner' },
    media: { type: 'photo', src: '/sentinel.png', position: 'top', alt: 'Sentinel PHI dashboard with an upload area for documents to scan' },
  },
];

function Media({ media, videoRef }) {
  if (media.type === 'video') {
    return (
      <video ref={videoRef} className={styles.photo} poster={media.poster} aria-label={media.alt} muted loop playsInline preload="none">
        <source src={media.src} type="video/mp4" />
      </video>
    );
  }
  if (media.type === 'pixel') {
    return <img className={styles.pixelArt} src={media.src} alt={media.alt} width={201} height={201} loading="lazy" />;
  }
  if (media.type === 'logo') {
    return <img className={styles.logo} src={media.src} alt={media.alt} loading="lazy" />;
  }
  return (
    <img
      className={styles.photo}
      src={media.src}
      alt={media.alt}
      loading="lazy"
      decoding="async"
      style={media.position ? { objectPosition: media.position } : undefined}
    />
  );
}

function ProjectCard({ project }) {
  const videoRef = useRef(null);
  const { media, link } = project;

  // The demo video only runs while the card is hovered or focused, and never under reduced motion.
  const play = () => {
    if (videoRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      videoRef.current.play().catch(() => {});
    }
  };
  const stop = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };
  const videoEvents = media.type === 'video' ? { onMouseEnter: play, onMouseLeave: stop, onFocus: play, onBlur: stop } : {};

  return (
    <article className={styles.card} {...videoEvents}>
      <div className={styles.media} style={media.background ? { background: media.background } : undefined}>
        <Media media={media} videoRef={videoRef} />
      </div>
      <div className={styles.body}>
        <h3 className={`title-box ${styles.title}`}>{project.title}</h3>
        <p className={`${styles.meta} ${project.won ? styles.won : ''}`}>{project.meta}</p>
        <p className={styles.blurb}>{project.blurb}</p>
        <ul className={`tag-list ${styles.tags}`} aria-label="Built with">
          {project.tags.map((tag) => (
            <li key={tag} className="tag">{tag}</li>
          ))}
        </ul>
        <a
          className={`pixel-button ${styles.link}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${link.label}: ${project.title} (opens in a new tab)`}
        >
          {link.label}
          <Sprite {...LINK_ARROW} scale={2} />
        </a>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <div className={styles.grid}>
      {PROJECTS.map((project) => (
        <ProjectCard key={project.title} project={project} />
      ))}
    </div>
  );
}
