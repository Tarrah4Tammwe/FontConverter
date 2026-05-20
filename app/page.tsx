'use client';

import { useState, useRef } from 'react';
import styles from './page.module.css';

type FontFormat = 'ttf' | 'otf' | 'woff' | 'woff2';

export default function FontConverterPage() {
  const [fromFormat, setFromFormat] = useState<FontFormat>('ttf');
  const [toFormat, setToFormat] = useState<FontFormat>('otf');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragAreaRef = useRef<HTMLDivElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    dragAreaRef.current?.classList.add('dragging');
  };

  const handleDragLeave = () => {
    dragAreaRef.current?.classList.remove('dragging');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragAreaRef.current?.classList.remove('dragging');

    if (e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (/\.(ttf|otf|woff|woff2)$/i.test(file.name)) {
        setSelectedFile(file);
        setFromFormat(file.name.split('.').pop()?.toLowerCase() as FontFormat);
        setError('');
      } else {
        setError('Invalid font format. Supported: TTF, OTF, WOFF, WOFF2');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setFromFormat(file.name.split('.').pop()?.toLowerCase() as FontFormat);
      setError('');
    }
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      setError('Please select a font file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('toFormat', toFormat);

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Conversion failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `converted.${toFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess('Font converted and downloaded successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Font Converter</h1>
        <p>Convert between TTF, OTF, WOFF, and WOFF2 font formats</p>
      </div>

      <div className={styles.card}>
        <div className={styles.formGroup}>
          <label>From Format</label>
          <select value={fromFormat} onChange={(e) => setFromFormat(e.target.value as FontFormat)}>
            <option value="ttf">TTF (TrueType)</option>
            <option value="otf">OTF (OpenType)</option>
            <option value="woff">WOFF</option>
            <option value="woff2">WOFF2</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>To Format</label>
          <select value={toFormat} onChange={(e) => setToFormat(e.target.value as FontFormat)}>
            <option value="ttf">TTF (TrueType)</option>
            <option value="otf">OTF (OpenType)</option>
            <option value="woff">WOFF</option>
            <option value="woff2">WOFF2</option>
          </select>
        </div>

        <div className={styles.dragDrop} ref={dragAreaRef} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <div onClick={() => fileInputRef.current?.click()}>
            <p>🎨 Drag font file here or click to upload</p>
          </div>
        </div>

        {selectedFile && (
          <div className={styles.fileInfo}>
            <p>
              Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
            </p>
          </div>
        )}

        <button onClick={handleConvert} disabled={loading || !selectedFile} className={styles.convertBtn}>
          {loading ? 'Converting...' : 'Convert Font'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {success && <div className={styles.success}>{success}</div>}

      <div className={styles.faq}>
        <h2>About Font Formats</h2>
        <details>
          <summary>What's the difference between TTF and OTF?</summary>
          <p>
            <strong>TTF (TrueType):</strong> Older format, works on all platforms. Uses TrueType outlines.
            <br />
            <strong>OTF (OpenType):</strong> Modern format with advanced typography features. Uses PostScript outlines.
          </p>
        </details>
        <details>
          <summary>When should I use WOFF/WOFF2?</summary>
          <p>
            <strong>WOFF:</strong> Web-optimized format, smaller file size than TTF/OTF. Good browser support.
            <br />
            <strong>WOFF2:</strong> Newer web format with better compression. Best for modern web use.
          </p>
        </details>
        <details>
          <summary>Can I convert WOFF back to TTF?</summary>
          <p>
            Yes, but it requires special tools to decode the WOFF wrapper. This converter currently supports TTF ↔ OTF
            conversions. For WOFF decoding, use dedicated tools like FontForge.
          </p>
        </details>
      </div>
    </div>
  );
}
