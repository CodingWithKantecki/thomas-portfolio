'use client';

import { useId, useState } from 'react';
import { LINK_ARROW, Sprite, pixelSprite } from './StatsCard';
import styles from './Experience.module.css';

// Newest first. A job has an org line; a hackathon win has a gold award line. Every entry has a big
// 4:3 picture: a photo fills it, a logo sits centered on `background`. Logos (and the Lacoste
// crocodile) have empty alt text because the name is printed beside them.
const EXPERIENCE = [
  {
    title: 'Data Analytics Intern',
    org: 'AdventHealth',
    place: 'Altamonte Springs, FL',
    dates: 'Aug 2026 – Dec 2026',
    picture: { src: '/adventhealth.svg', logo: true, background: '#fff', alt: '' },
    summary: 'Data analytics intern at AdventHealth, one of the largest nonprofit health systems in the United States, working with internal healthcare data in Snowflake.',
    skills: ['Snowflake', 'Microsoft Fabric', 'Power BI', 'SQL', 'Healthcare Data'],
    bullets: [
      'Validated Press Ganey patient experience data in Snowflake and Power BI before production release',
      'Queried Snowflake and supported Power BI dashboard development for the enterprise analytics team',
      "Helped deploy a dashboard web app to AdventHealth's Azure environment with Docker, Kubernetes, and CI/CD",
    ],
    links: [{ label: 'Website', name: 'AdventHealth', href: 'https://www.adventhealth.com' }],
  },
  {
    title: 'Software Engineer',
    org: 'Statura',
    place: 'Miami, FL',
    dates: 'May 2026 – Sep 2026',
    picture: { src: '/statura.png', logo: true, background: '#14233E', alt: '' },
    summary: 'Built the frontend of Statura, an AI-native legislative intelligence platform that shows Florida businesses exactly how every bill, ordinance, and appropriation affects them across federal, state, county, and municipal government.',
    skills: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'AI Integration'],
    bullets: [
      'Built core product surfaces: the intelligence dashboard and county, state, and federal legislative pages',
      'Developed the legislative news experience and relevance filtering so each workspace sees the bills that matter to it',
      'Shipped responsive UI and performance improvements across the marketing site and app',
      'Worked across a Next.js + Supabase monorepo with AI-powered bill analysis pipelines',
    ],
    links: [{ label: 'Website', name: 'Statura', href: 'https://statura.app' }],
  },
  {
    title: 'SwampHacks XI Winner',
    award: 'Best User Design',
    place: 'Gainesville, FL',
    dates: 'Jan 2026',
    picture: { src: '/neuroview.png', alt: 'NeuroView showing a 3D brain beside MRI slice views' },
    summary: 'NeuroView is a free, open-source, web-based 3D brain MRI viewer that makes neuroanatomy accessible through interactive visualization.',
    skills: ['Three.js', 'WebGL', 'React', 'NIfTI', 'Real-time Collaboration'],
    bullets: [
      'Created UI art elements and visual design for the application',
      'Contributed to the landing page, presentation, and research',
      'Built interactive 3D brain visualization with NIfTI file support',
      'Implemented real-time collaborative viewing features',
    ],
    links: [
      { label: 'Devpost', name: 'NeuroView', href: 'https://devpost.com/software/neuroview' },
      { label: 'Demo', name: 'NeuroView video on YouTube', href: 'https://www.youtube.com/watch?v=4fMkUkWLkVI' },
    ],
  },
  {
    title: 'Knight Hacks VIII Winner',
    award: 'Best App',
    place: 'Orlando, FL',
    dates: 'Fall 2025 – Present',
    picture: { src: '/knighthacks.jpg', position: '54% 50%', alt: 'The KINEXIS team in front of the Knight Hacks VIII backdrop' },
    summary: "Active member and Fall 2025 Mentee at UCF's software development organization. Built KINEXIS, a physical therapy tracking platform, at Knight Hacks VIII.",
    skills: ['Hackathons', 'Software Development', 'Mentorship'],
    bullets: [
      'Learned from experienced developers as a Fall 2025 Mentee',
      'Participating in workshops, hackathons, and networking events',
      'Building skills in collaborative software development',
    ],
    links: [
      { label: 'Devpost', name: 'KINEXIS', href: 'https://devpost.com/software/kinexis' },
      { label: 'Demo', name: 'KINEXIS video on YouTube', href: 'https://www.youtube.com/watch?v=HFNppbczE-M' },
    ],
  },
  {
    title: 'Data & Ad Optimization Analyst',
    org: 'AJR Publishing LLC',
    place: 'Remote',
    dates: 'Nov 2024 – Jul 2025',
    picture: { src: '/ajr.png', logo: true, background: '#fff', alt: '' },
    summary: 'Analyzed sales data and optimized ad campaigns using keyword research and A/B testing. Tracked advertising ROI and created sales reports using Tableau.',
    skills: ['Data Analysis', 'A/B Testing', 'Tableau', 'Ad Optimization', 'ROI Tracking'],
    bullets: [
      'Analyzed sales data and market trends to identify high-performing keywords',
      'Conducted A/B testing to improve book discoverability and conversion rates',
      'Tracked and reported on advertising ROI with budget recommendations',
      'Created sales reports and ad budgeting visualizations using Tableau',
    ],
  },
  {
    title: 'Sales Associate',
    org: 'Lacoste',
    place: 'Orlando, FL',
    dates: 'Mar 2023 – Jul 2023',
    picture: { src: '/lacoste.gif', alt: '' },
    summary: 'Achieved sales targets through product knowledge and client relationships in a luxury retail environment. Maintained visual merchandising standards and inventory management.',
    skills: ['Sales', 'Customer Service', 'Luxury Retail', 'Inventory', 'Visual Merchandising'],
    bullets: [
      'Provided customer service in a luxury retail environment',
      'Achieved sales targets through product knowledge and client relationships',
      'Maintained visual merchandising standards and inventory management',
      'Collaborated with the team to enhance store performance',
    ],
  },
  {
    title: 'Administrative Assistant',
    org: 'Sharelife Vacations',
    place: 'Orlando, FL',
    dates: 'Apr 2021 – Aug 2022',
    picture: { src: '/sharelife.png', logo: true, background: '#fff', alt: '' },
    summary: 'Processed approximately 100 guests daily, handling contracts and payments via Authorize.net. Managed payroll, sales reports, and credit checks using Experian.',
    skills: ['Authorize.net', 'Experian', 'Payroll', 'Administration', 'Guest Services'],
    bullets: [
      'Processed and checked in approximately 100 guests daily',
      'Drafted contracts and handled payments using Authorize.net system',
      'Collected sensitive information and ran credit checks using Experian',
      'Maintained office supplies, handled payroll, and distributed weekly sales reports',
    ],
    photo: {
      src: '/nascar.png',
      width: 1872,
      height: 1010,
      alt: 'The Sharelife Vacations #66 race car',
      caption: 'Sharelife Vacations sponsored the #66 car in the 2022 NASCAR Xfinity Series',
    },
  },
];

const CHEVRON_ROWS = ['##...##', '.##.##.', '..###..', '...#...'];
const CHEVRON_DOWN = pixelSprite(CHEVRON_ROWS, { '#': '#ffffff' });
const CHEVRON_UP = pixelSprite([...CHEVRON_ROWS].reverse(), { '#': '#ffffff' });

function Picture({ picture }) {
  return (
    <div className={styles.picture} style={picture.background ? { background: picture.background } : undefined}>
      <img
        className={picture.logo ? styles.logo : styles.photo}
        src={picture.src}
        alt={picture.alt}
        loading="lazy"
        decoding="async"
        style={picture.position ? { objectPosition: picture.position } : undefined}
      />
    </div>
  );
}

// One entry: its text on one side of the rail and its picture on the other. `flip` swaps the
// sides, so the entries alternate down the page; the text always comes first in the page order.
function ExperienceEntry({ item, flip }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { photo } = item;

  return (
    <li className={styles.item}>
      <article className={`${styles.entry} ${flip ? styles.flip : ''}`}>
        <div className={styles.text}>
          <div className={styles.heading}>
            <h4 className={`title-box ${styles.title}`}>{item.title}</h4>
            {item.org && <p className={styles.org}>{item.org}</p>}
            {item.award && <p className={`${styles.org} ${styles.award}`}>{item.award}</p>}
            <p className={styles.when}>
              <span>{item.place}</span>
              <span>{item.dates}</span>
            </p>
          </div>

          <p className={styles.summary}>{item.summary}</p>

          <div className={styles.actions}>
            <button
              type="button"
              className="pixel-button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? 'Show less' : 'Show more'}
              <Sprite {...(open ? CHEVRON_UP : CHEVRON_DOWN)} scale={2} />
            </button>
            {item.links?.map((link) => (
              <a
                key={link.href}
                className="pixel-button"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label}: ${link.name} (opens in a new tab)`}
              >
                {link.label}
                <Sprite {...LINK_ARROW} scale={2} />
              </a>
            ))}
          </div>

          <div id={detailsId} className={styles.details} hidden={!open}>
            <ul className="tag-list" aria-label="Skills">
              {item.skills.map((skill) => (
                <li key={skill} className="tag">{skill}</li>
              ))}
            </ul>
            <ul className={styles.bullets}>
              {item.bullets.map((bullet) => (
                <li key={bullet} className={styles.bullet}>{bullet}</li>
              ))}
            </ul>
            {photo && (
              <figure className={styles.figure}>
                <img
                  className={styles.figurePhoto}
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
                {photo.caption && <figcaption className={styles.caption}>{photo.caption}</figcaption>}
              </figure>
            )}
          </div>
        </div>

        <Picture picture={item.picture} />
      </article>
    </li>
  );
}

export default function Experience() {
  return (
    <ol className={styles.timeline}>
      {EXPERIENCE.map((item, index) => (
        <ExperienceEntry key={item.title} item={item} flip={index % 2 === 1} />
      ))}
    </ol>
  );
}
