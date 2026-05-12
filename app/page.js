'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpenCheck } from 'lucide-react';
import InputForm from '../components/InputForm';
import ResultsDashboard from '../components/ResultsDashboard';
import styles from './page.module.css';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (data) => {
    setIsLoading(true);
    setError('');
    setResults(null);

    try {
      let body;
      let headers = {};

      if (data.type === 'file') {
        body = new FormData();
        body.append('type', data.type);
        body.append('summarySize', data.summarySize);
        body.append('file', data.file);
      } else {
        body = JSON.stringify({
          type: data.type,
          content: data.content,
          summarySize: data.summarySize
        });
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to analyze content');
      }

      const resultData = await response.json();
      setResults(resultData);
    } catch (err) {
      setError(err.message || 'An error occurred while analyzing the content. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className={styles.logo}
        >
          <BookOpenCheck size={40} className={styles.logoIcon} />
          <h1>ExamPrep AI</h1>
        </motion.div>
        
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.2 }}
          className={styles.tagline}
        >
          Reduce your last-minute rush. Paste a video link or text to instantly extract key concepts, summaries, and visual study aids.
        </motion.p>
      </div>

      {!results && (
        <div className={styles.formSection}>
          <InputForm onSubmit={handleAnalyze} isLoading={isLoading} />
          {error && <p className={styles.error}>{error}</p>}
        </div>
      )}

      {results && (
        <div className={styles.resultsSection}>
          <button className={styles.resetBtn} onClick={() => setResults(null)}>
            &larr; Analyze Another Topic
          </button>
          <ResultsDashboard data={results} />
        </div>
      )}
      
      <footer className={styles.footer}>
        <p>© 2026 ExamPrep AI. Student-Friendly Learning Platform.</p>
      </footer>
    </main>
  );
}
