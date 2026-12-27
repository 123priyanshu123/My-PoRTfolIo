import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Printer } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { SaigonWord } from './SaigonWord';

export function ResumeView({ onBack, autoPrint = false }) {
  const { profile, experience, education, skills, achievements, certifications } = PORTFOLIO_DATA;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const params = new URLSearchParams(window.location.search);
    if (autoPrint || params.get('print') === '1') {
      const timer = setTimeout(() => window.print(), 380);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  return (
    <motion.div
      className="resume-page"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3 }}
    >
      <div className="resume-toolbar">
        <button type="button" className="btn btn--linen" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Back to Portfolio Scroll</span>
        </button>
        <button type="button" className="btn btn--terracotta" onClick={() => window.print()}>
          <Printer size={14} />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      <article className="resume-sheet">
        <header className="rs-header">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="rs-name">
              <SaigonWord
                text={profile.name}
                progress={1}
                color="#0D0D0E"
                strokeWidth={10.5}
                tracking={8}
                ghost={false}
                filterId=""
              />
            </div>
            <div className="rs-subtitle">{profile.role} · B.Tech CSE</div>
            <div className="rs-contact">
              <span>{profile.phone}</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/priyanshusahu-datascientist
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                github.com/123priyanshu123
              </a>
              <span>Noida, Uttar Pradesh</span>
            </div>
          </div>
          <div className="rs-hanko" aria-hidden="true">
            <span>印</span>
          </div>
        </header>

        <section className="rs-section">
          <h2 className="rs-sec-title">
            <span>Education</span>
            <span className="rs-kanji">学歴</span>
          </h2>
          {education.map((e) => (
            <div className="rs-entry" key={e.institution}>
              <div className="rs-entry-head">
                <span className="rs-entry-title">{e.institution}</span>
                <span className="rs-entry-date">
                  {e.period} · {e.location}
                </span>
              </div>
              <div className="rs-entry-sub">
                {e.degree} ({e.score})
              </div>
            </div>
          ))}
        </section>

        <section className="rs-section">
          <h2 className="rs-sec-title">
            <span>Experience</span>
            <span className="rs-kanji">経歴</span>
          </h2>
          {experience.map((item) => (
            <div className="rs-entry" key={item.org}>
              <div className="rs-entry-head">
                <span className="rs-entry-title">
                  {item.role} <span className="rs-accent">| {item.org}</span>
                </span>
                <span className="rs-entry-date">
                  {item.period} · {item.mode}
                </span>
              </div>
              <ul>
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="rs-section">
          <h2 className="rs-sec-title">
            <span>Technical Projects</span>
            <span className="rs-kanji">作品</span>
          </h2>
          {PORTFOLIO_DATA.projects.slice(0, 7).map((p) => (
            <div className="rs-entry" key={p.id}>
              <div className="rs-entry-head">
                <span className="rs-entry-title">
                  {p.shortTitle}{' '}
                  <span className="rs-accent">| {p.stack.slice(0, 4).join(', ')}</span>
                </span>
                <span className="rs-entry-date">
                  {p.date}
                  {p.live && (
                    <a
                      className="rs-link"
                      href={p.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live
                    </a>
                  )}
                  {p.github && (
                    <a
                      className="rs-link"
                      href={p.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                  )}
                </span>
              </div>
              <ul>
                <li>{p.summary}</li>
              </ul>
            </div>
          ))}
        </section>

        <section className="rs-section">
          <h2 className="rs-sec-title">
            <span>Technical Skills</span>
            <span className="rs-kanji">技術</span>
          </h2>
          {skills.map((g) => (
            <div className="rs-skill-row" key={g.group}>
              <strong>{g.group}:</strong> {g.items.join(', ')}
            </div>
          ))}
        </section>

        <section className="rs-section" style={{ marginBottom: 0 }}>
          <h2 className="rs-sec-title">
            <span>Achievements &amp; Certifications</span>
            <span className="rs-kanji">栄誉</span>
          </h2>
          <ul className="rs-plain-list">
            {achievements.map((a) => (
              <li key={a.title}>
                <strong>{a.title}:</strong> {a.detail}
              </li>
            ))}
            <li>
              <strong>Certifications:</strong>{' '}
              {certifications.map((c) => `${c.title} (${c.issuer}, ${c.year})`).join('; ')}.
            </li>
          </ul>
        </section>
      </article>
    </motion.div>
  );
}
