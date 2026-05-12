'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Network, BarChart2, Image as ImageIcon } from 'lucide-react';
import styles from './PictorialView.module.css';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function PictorialView({ data }) {
  const [viewMode, setViewMode] = useState('mindmap'); // mindmap, graph, image

  if (!data) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Visual Learning</h3>
        <div className={styles.controls}>
          <button 
            className={`${styles.iconBtn} ${viewMode === 'mindmap' ? styles.active : ''}`}
            onClick={() => setViewMode('mindmap')}
            title="Concept Map"
          >
            <Network size={18} />
          </button>
          <button 
            className={`${styles.iconBtn} ${viewMode === 'graph' ? styles.active : ''}`}
            onClick={() => setViewMode('graph')}
            title="Data Graph"
          >
            <BarChart2 size={18} />
          </button>
          <button 
            className={`${styles.iconBtn} ${viewMode === 'image' ? styles.active : ''}`}
            onClick={() => setViewMode('image')}
            title="Educational Image"
          >
            <ImageIcon size={18} />
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {viewMode === 'graph' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
            className={styles.chartContainer}
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.keywordFrequencies} margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="keyword" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: 'var(--radius-md)' }}
                  cursor={{ fill: 'var(--surface-hover)' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar name="Frequency in Text" dataKey="frequency" barSize={40} fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {viewMode === 'mindmap' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={styles.mindmap}>
            <div className={styles.rootNode}>{data.topic}</div>
            <div className={styles.branches}>
              {data.subtopics.map((sub, idx) => (
                <motion.div 
                  key={idx} 
                  className={styles.branchNode}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  {sub}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {viewMode === 'image' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={styles.imageContainer}>
            {data.base64Image ? (
              <div className={styles.dynamicImageWrapper}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={data.base64Image} 
                  alt={data.unsplashQuery}
                  className={styles.dynamicImage}
                />
                <span className={styles.imageCaption}>AI Concept Art: "{data.unsplashQuery}"</span>
              </div>
            ) : (
              <div className={styles.placeholderImage}>
                <ImageIcon size={48} className={styles.placeholderIcon} />
                <p>{data.unsplashQuery ? 'Visual generation temporarily unavailable.' : 'Waiting for AI query...'}</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
