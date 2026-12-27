import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';

export function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-backdrop is-open"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            className="modal-sheet"
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close dossier">
              <X size={18} />
            </button>

            <div className="modal-eyebrow">
              <span className="hanko-mini" style={{ width: 28, height: 28, fontSize: 15 }}>
                {project.kanji}
              </span>
              <span>
                {project.code} // {project.status} · {project.date}
              </span>
            </div>

            <h2 className="modal-title">{project.title}</h2>
            <p className="modal-summary">{project.summary}</p>

            <ul className="modal-list">
              {project.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            {project.artifacts && project.artifacts.length > 0 && (
              <div className="modal-artifacts">
                <h4>VERIFIED REPOSITORY NOTEBOOKS ({project.artifacts.length})</h4>
                <div className="artifact-grid">
                  {project.artifacts.map((a) => (
                    <div className="artifact-item" key={a}>
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="tag-row" style={{ marginBottom: 24 }}>
              {project.stack.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {project.live && (
                <a
                  className="btn btn--terracotta"
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Launch Live App</span>
                  <ArrowUpRight size={14} />
                </a>
              )}
              {project.github && (
                <a
                  className="btn btn--ink"
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>View GitHub Repo</span>
                  <ArrowUpRight size={14} />
                </a>
              )}
              <button type="button" className="btn btn--linen" onClick={onClose}>
                Close Scroll
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
