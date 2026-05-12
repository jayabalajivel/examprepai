import styles from './KeywordBadge.module.css';

export default function KeywordBadge({ keyword }) {
  return (
    <span className={styles.badge}>
      {keyword}
    </span>
  );
}
