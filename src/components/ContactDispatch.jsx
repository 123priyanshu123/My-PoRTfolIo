import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, FileText, Send } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { ChapterHeader } from './ChapterHeader';

export function ContactDispatch({ onCopy, onOpenResume, onTipUpdate }) {
  const { profile } = PORTFOLIO_DATA;
  const [copiedField, setCopiedField] = useState(null);
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('Collaboration / AI Role Inquiry');
  const [message, setMessage] = useState('');

  function copyValue(label, value) {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    onCopy(`COPIED: ${value}`);
    setTimeout(() => setCopiedField(null), 1800);
  }

  function handleDispatch(e) {
    e.preventDefault();
    const fullSubject = senderName.trim()
      ? `${subject} — from ${senderName.trim()}`
      : subject;
    const body = message.trim() || 'Hi Priyanshu,\n\nI saw your portfolio and would love to connect!';
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(body)}`;
    onCopy('OPENING EMAIL DISPATCH...');
  }

  return (
    <section id="contact" className="chapter chapter--terracotta">
      <div className="container">
        <ChapterHeader
          kanji="漆"
          index="CH.07"
          kicker="FINAL SEAL · COLLABORATIONS & OPPORTUNITIES"
          title="SUMMON"
          meta="MANUSCRIPT // END"
          terracotta
          stampBg="#28282A"
          onTipUpdate={onTipUpdate}
        />

        <div className="summon-grid">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
          >
            <p className="summon-lead">
              Ready to build intelligent models, real-time analytics pipelines, or ambitious AI
              products together? Send a scroll and let&rsquo;s craft something unforgettable.
            </p>

            <div className="summon-buttons">
              <a href={`mailto:${profile.email}`} className="btn btn--ink">
                <span>Direct Email</span>
                <ArrowRight size={14} />
              </a>
              <button
                type="button"
                className="btn btn--linen"
                onClick={() => copyValue('email', profile.email)}
              >
                {copiedField === 'email' ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedField === 'email' ? 'Email Copied' : 'Copy Email'}</span>
              </button>
              <button type="button" className="btn btn--linen" onClick={onOpenResume}>
                <FileText size={14} />
                <span>Resume / CV</span>
              </button>
            </div>

            <div className="summon-card">
              <div className="summon-row">
                <div className="summon-row-label">ELECTRONIC MAIL</div>
                <div className="summon-row-val">
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </div>
              </div>
              <div className="summon-row">
                <div className="summon-row-label">TELEPHONE</div>
                <div className="summon-row-val" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                  <button
                    type="button"
                    className="mini-copy-btn"
                    onClick={() => copyValue('phone', profile.phone)}
                    aria-label="Copy phone number"
                  >
                    {copiedField === 'phone' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
              <div className="summon-row">
                <div className="summon-row-label">LINKEDIN</div>
                <div className="summon-row-val">
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    linkedin.com/in/priyanshusahu-datascientist
                  </a>
                </div>
              </div>
              <div className="summon-row">
                <div className="summon-row-label">GITHUB</div>
                <div className="summon-row-val">
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    github.com/123priyanshu123
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.form
            className="dispatch-form"
            onSubmit={handleDispatch}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            <div className="dispatch-head">
              <span>QUICK DISPATCH SCROLL</span>
              <span className="dispatch-kanji">文</span>
            </div>

            <label className="dispatch-field">
              <span>YOUR NAME / ORG</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Recruiter at Acme AI"
              />
            </label>

            <label className="dispatch-field">
              <span>SUBJECT</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </label>

            <label className="dispatch-field">
              <span>MESSAGE</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a role, project idea, or collaboration note..."
              />
            </label>

            <button type="submit" className="btn btn--terracotta" style={{ width: '100%', justifyContent: 'center' }}>
              <Send size={14} />
              <span>Compose &amp; Send Dispatch</span>
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
