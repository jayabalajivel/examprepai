'use client';

import { motion } from 'framer-motion';
import { Sparkles, FileText, LayoutDashboard } from 'lucide-react';
import KeywordBadge from './KeywordBadge';
import PictorialView from './PictorialView';
import ReferenceList from './ReferenceList';
import styles from './ResultsDashboard.module.css';

export default function ResultsDashboard({ data }) {
  if (!data) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={styles.dashboard}
    >
      <div className={styles.header}>
        <LayoutDashboard className={styles.headerIcon} size={28} />
        <h2 className={styles.title}>Analysis Results</h2>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainColumn}>
          <section className={`${styles.card} ${styles.glass}`}>
            <h3 className={styles.cardTitle}>
              <FileText size={20} className={styles.iconPrimary} />
              Exam Answer / Summarization
            </h3>
            <div className={styles.examAnswer}>
              {data.examAnswer && data.examAnswer.map((paragraph, i) => (
                <p key={i} className={styles.paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          {data.keyDefinitions && data.keyDefinitions.length > 0 && (
            <section className={`${styles.card} ${styles.glass}`}>
              <h3 className={styles.cardTitle}>
                <Sparkles size={20} className={styles.iconPrimary} />
                Crucial Definitions
              </h3>
              <ul className={styles.definitionList}>
                {data.keyDefinitions.map((def, i) => (
                  <li key={i}>
                    <strong>{def.term}:</strong> {def.definition}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.sideColumn}>
          <PictorialView data={data.pictorialData} />
          <ReferenceList references={data.references} />
        </div>
      </div>
    </motion.div>
  );
}
