import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { ChapterHeader } from './ChapterHeader';

const FILTERS = [
  { id: 'all', label: 'All Builds' },
  { id: 'ai', label: 'AI / ML & Vision' },
  { id: 'data', label: 'Data & Analytics' },
  { id: 'systems', label: 'Systems & Edge' },
  { id: 'web', label: 'Live Web Apps' },
];

export function ArmorySection({ onSelectProject, onTipUpdate }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PORTFOLIO_DATA.projects.filter((p) => {
      const catOk = filter === 'all' || p.categories.includes(filter);
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.summary} ${p.stack.join(' ')} ${p.status}`.toLowerCase();
      return hay.includes(q);
    });
  }, [filter, query]);

  return (
    <section id="projects" className="chapter">
      <div className="container">
        <ChapterHeader
          kanji="参"
          index="CH.03"
          kicker={`TECHNICAL ARCHIVE · ${PORTFOLIO_DATA.projects.length} PROJECTS & REPOSITORIES`}
          title="ARMORY"
          meta="MANUSCRIPT // III"
          onTipUpdate={onTipUpdate}
        />

        <div className="armory-controls">
          <div className="filter-bar" role="tablist" aria-label="Filter projects by domain">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              const count =
                f.id === 'all'
                  ? PORTFOLIO_DATA.projects.length
                  : PORTFOLIO_DATA.projects.filter((p) => p.categories.includes(f.id)).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`filter-btn ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="armory-filter-pill"
                      className="filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="filter-btn-label">
                    {f.label} <span className="filter-count">({count})</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="armory-search">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH TECH OR PROJECT..."
              aria-label="Search projects"
            />
            {query && (
              <button
                type="button"
                className="armory-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => {
              const isLive = Boolean(p.live);
              return (
                <motion.article
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className={`project-card ${p.featured ? 'project-card--featured' : ''}`}
                  onClick={() => onSelectProject(p)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Inspect ${p.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(p);
                    }
                  }}
                >
                  <div>
                    <div className="project-card-top">
                      <div className="project-code-wrap">
                        <div className="project-kanji">{p.kanji}</div>
                        <div>
                          <div className="project-code">{p.code}</div>
                          <div className="project-date">{p.date}</div>
                        </div>
                      </div>
                      <span className={`project-status ${isLive ? 'project-status--live' : ''}`}>
                        {p.status}
                      </span>
                    </div>

                    <h3 className="project-title">{p.title}</h3>
                    <p className="project-summary">{p.summary}</p>

                    <div className="tag-row">
                      {p.stack.slice(0, 6).map((t) => (
                        <span className="tag" key={t}>
                          {t}
                        </span>
                      ))}
                      {p.stack.length > 6 && (
                        <span className="tag">+{p.stack.length - 6}</span>
                      )}
                    </div>
                  </div>

                  <div className="project-card-foot">
                    <div className="project-links">
                      {p.live && (
                        <a
                          className="proj-link proj-link--live"
                          href={p.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Live <ArrowUpRight size={12} />
                        </a>
                      )}
                      {p.github && (
                        <a
                          className="proj-link"
                          href={p.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          GitHub <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                    <span className="proj-inspect">
                      OPEN SCROLL <ArrowRight size={12} />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="empty-state">
            No scrolls matched &ldquo;{query}&rdquo;. Try clearing the search or switching filters.
          </div>
        )}
      </div>
    </section>
  );
}
