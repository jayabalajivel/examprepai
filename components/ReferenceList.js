import { BookOpen, ExternalLink, CheckCircle } from 'lucide-react';
import styles from './ReferenceList.module.css';

export default function ReferenceList({ references }) {
  if (!references || references.length === 0) return null;

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        <BookOpen size={20} className={styles.icon} />
        Verified Textbook References
      </h3>
      <p className={styles.subtitle}>
        Content trueness verified against these academic sources:
      </p>
      
      <ul className={styles.list}>
        {references.map((ref, idx) => (
          <li key={idx} className={styles.listItem}>
            <div className={styles.refInfo}>
              <CheckCircle size={16} className={styles.checkIcon} />
              <span className={styles.bookTitle}>{ref.bookTitle}</span>
              <span className={styles.chapter}>- {ref.chapter}</span>
            </div>
            <a href={ref.link} target="_blank" rel="noopener noreferrer" className={styles.link}>
              View <ExternalLink size={14} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
