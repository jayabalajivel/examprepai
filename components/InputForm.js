'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Video, Type, Send, Loader2, UploadCloud, FileText } from 'lucide-react';
import styles from './InputForm.module.css';

export default function InputForm({ onSubmit, isLoading }) {
  const [activeTab, setActiveTab] = useState('video');
  const [inputValue, setInputValue] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [summarySize, setSummarySize] = useState('medium');
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab !== 'file' && !inputValue.trim()) return;
    if (activeTab === 'file' && !selectedFile) return;

    onSubmit({ 
      type: activeTab, 
      content: inputValue, 
      file: selectedFile,
      summarySize 
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const isSubmitDisabled = isLoading || (activeTab === 'file' ? !selectedFile : !inputValue.trim());

  return (
    <div className={`${styles.container} glass animate-fade-in`}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'video' ? styles.active : ''}`}
          onClick={() => { setActiveTab('video'); setInputValue(''); setSelectedFile(null); }}
          type="button"
        >
          <Video size={18} />
          Video Link
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'text' ? styles.active : ''}`}
          onClick={() => { setActiveTab('text'); setInputValue(''); setSelectedFile(null); }}
          type="button"
        >
          <Type size={18} />
          Raw Text
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'file' ? styles.active : ''}`}
          onClick={() => { setActiveTab('file'); setInputValue(''); }}
          type="button"
        >
          <UploadCloud size={18} />
          Upload File
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {activeTab === 'video' && (
          <div className={styles.inputGroup}>
            <input
              type="url"
              placeholder="Paste YouTube link here..."
              className={styles.input}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              required
            />
          </div>
        )}

        {activeTab === 'text' && (
          <div className={styles.inputGroup}>
            <textarea
              placeholder="Paste your study material or transcript here..."
              className={styles.textarea}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              required
              rows={5}
            />
          </div>
        )}

        {activeTab === 'file' && (
          <div 
            className={`${styles.dropzone} ${selectedFile ? styles.hasFile : ''}`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".pdf,.txt"
              className={styles.hiddenInput} 
            />
            {selectedFile ? (
              <div className={styles.fileInfo}>
                <FileText size={32} className={styles.fileIcon} />
                <span className={styles.fileName}>{selectedFile.name}</span>
                <span className={styles.fileSize}>{(selectedFile.size / 1024).toFixed(1)} KB</span>
              </div>
            ) : (
              <div className={styles.uploadPrompt}>
                <UploadCloud size={40} className={styles.uploadIcon} />
                <p>Click or drag to upload</p>
                <span>Supports PDF and TXT files</span>
              </div>
            )}
          </div>
        )}

        <div className={styles.controlsRow}>
          <div className={styles.sizeSelector}>
            <label htmlFor="summarySize">Detail Level:</label>
            <select 
              id="summarySize" 
              value={summarySize} 
              onChange={(e) => setSummarySize(e.target.value)}
              className={styles.select}
            >
              <option value="2 mark">2 Mark Question (Short, key definition)</option>
              <option value="5 mark">5 Mark Question (Detailed points)</option>
              <option value="16 mark">16 Mark Question (Comprehensive essay with all crucial lines)</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className={styles.submitBtn}
            disabled={isSubmitDisabled}
          >
            {isLoading ? (
              <>
                <Loader2 className={styles.spinner} size={20} />
                Processing...
              </>
            ) : (
              <>
                <Send size={20} />
                Analyze Content
              </>
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
