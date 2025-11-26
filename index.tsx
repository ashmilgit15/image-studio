import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- STYLES ---
// Using a style object to keep styles organized within the file.
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '1rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
    color: '#EAEAEA',
  },
  headerIcon: {
    fontSize: '2.5rem',
    verticalAlign: 'middle',
    marginRight: '0.5rem',
  },
  main: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
    alignItems: 'start',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    backgroundColor: '#1E1E1E',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
  imageUploader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px dashed #444',
    borderRadius: '8px',
    padding: '2rem',
    minHeight: '300px',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#282828',
  },
  imagePreview: {
    maxWidth: '100%',
    maxHeight: '400px',
    borderRadius: '8px',
    objectFit: 'contain',
  },
  button: {
    backgroundColor: '#8A2BE2',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'background-color 0.2s, transform 0.2s',
  },
  buttonSecondary: {
    backgroundColor: '#333',
  },
  buttonDisabled: {
    backgroundColor: '#444',
    cursor: 'not-allowed',
    color: '#888',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    width: '100%',
  },
  modeSelector: {
    display: 'flex',
    gap: '0.5rem',
    backgroundColor: '#333',
    padding: '0.5rem',
    borderRadius: '8px',
  },
  modeButton: {
    flex: '1',
    padding: '0.7rem',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    color: '#ccc',
    fontSize: '0.9rem',
    fontWeight: '500',
    transition: 'background-color 0.2s, color 0.2s',
  },
  modeButtonActive: {
    backgroundColor: '#8A2BE2',
    color: 'white',
  },
  textarea: {
    width: '100%',
    minHeight: '100px',
    backgroundColor: '#333',
    border: '1px solid #444',
    borderRadius: '8px',
    color: 'white',
    padding: '1rem',
    fontSize: '1rem',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  outputContainer: {
    minHeight: '300px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#282828',
    borderRadius: '8px',
    padding: '1rem',
    position: 'relative',
    border: '1px solid #444',
  },
  outputImage: {
    maxWidth: '100%',
    maxHeight: '400px',
    borderRadius: '8px',
  },
  outputText: {
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    fontFamily: 'monospace',
    textAlign: 'left',
    width: '100%',
    maxHeight: '400px',
    overflowY: 'auto',
  },
  error: {
    color: '#FF6B6B',
    textAlign: 'center',
    padding: '1rem'
  },
  loader: {
    border: '5px solid #444',
    borderTop: '5px solid #8A2BE2',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    animation: 'spin 1s linear infinite',
  },
  cameraView: {
    position: 'absolute',
    top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'black',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    zIndex: 10,
  },
  video: {
    width: '90%',
    height: 'auto',
    borderRadius: '8px',
  },
};
// Inject keyframes for loader animation
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
document.head.appendChild(styleSheet);


// --- App Component ---
function App() {
  const [mode, setMode] = useState<'edit' | 'analyze'>('edit');
  const [image, setImage] = useState<{data: string; mimeType: string} | null>(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage({ data: reader.result as string, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowCamera(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access the camera. Please check permissions.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setImage({ data: dataUrl, mimeType: 'image/jpeg' });
        stopCamera();
      }
    }
  };

  const clearImage = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }
  
  const handleGenerate = async () => {
    if (!image) {
      setError("Please provide an image first.");
      return;
    }
    if (!prompt) {
      setError("Please enter a prompt.");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const modelName = mode === 'edit' ? 'gemini-2.5-flash-image' : 'gemini-3-pro-preview';

      const imagePart = {
        inlineData: {
          data: image.data.split(',')[1],
          mimeType: image.mimeType,
        },
      };

      const textPart = { text: prompt };

      const response = await ai.models.generateContent({
        model: modelName,
        contents: { parts: [imagePart, textPart] },
      });

      if (mode === 'edit') {
         for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64String = part.inlineData.data;
              setResult(`data:image/png;base64,${base64String}`);
              return;
            }
         }
         setError("Could not find an image in the response.");
      } else {
        const text = response.text;
        if(text){
          setResult(text);
        } else {
          setError("Received an empty analysis. Please try a different prompt.");
        }
      }
    } catch (e: any) {
      console.error(e);
      setError(`Error: ${e.message || "An unexpected error occurred."}`);
    } finally {
      setLoading(false);
    }
  };
  
  const isGenerateDisabled = loading || !image || !prompt;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>
          <span role="img" aria-label="magic wand icon" style={styles.headerIcon}>✨</span>
          Creative Image Studio
        </h1>
      </header>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      
      <main style={{...styles.main, gridTemplateColumns: window.innerWidth < 800 ? '1fr' : '1fr 1fr'}}>
        <section style={styles.column} aria-labelledby="input-heading">
          <h3 id="input-heading">1. Your Image</h3>
          <div style={styles.imageUploader}>
            {image ? (
              <img src={image.data} alt="Preview" style={styles.imagePreview} />
            ) : (
              <p>Upload an image or take a photo to get started</p>
            )}
            {showCamera && (
              <div style={styles.cameraView}>
                <video ref={videoRef} autoPlay playsInline style={styles.video}/>
                <div style={styles.buttonGroup}>
                  <button onClick={capturePhoto} style={styles.button}>Capture</button>
                  <button onClick={stopCamera} style={{...styles.button, ...styles.buttonSecondary}}>Cancel</button>
                </div>
              </div>
            )}
          </div>
          <div style={styles.buttonGroup}>
            {!image ? (
              <>
                <button onClick={() => fileInputRef.current?.click()} style={styles.button}>
                  Upload Image
                </button>
                <button onClick={startCamera} style={{...styles.button, ...styles.buttonSecondary}}>
                  Take Photo
                </button>
              </>
            ) : (
               <button onClick={clearImage} style={{...styles.button, ...styles.buttonSecondary}}>
                  Clear Image
                </button>
            )}
          </div>
        </section>
        
        <section style={styles.column} aria-labelledby="controls-heading">
          <h3 id="controls-heading">2. Describe Your Goal</h3>
          <div style={styles.modeSelector} role="tablist" aria-label="Application Mode">
             <button
               id="edit-tab"
               role="tab"
               aria-selected={mode === 'edit'}
               aria-controls="panel-edit"
               style={{...styles.modeButton, ...(mode === 'edit' ? styles.modeButtonActive : {})}}
               onClick={() => setMode('edit')}
             >
               Edit & Create
             </button>
             <button
               id="analyze-tab"
               role="tab"
               aria-selected={mode === 'analyze'}
               aria-controls="panel-analyze"
               style={{...styles.modeButton, ...(mode === 'analyze' ? styles.modeButtonActive : {})}}
               onClick={() => setMode('analyze')}
             >
               Analyze
             </button>
          </div>
          <textarea
            style={styles.textarea}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={mode === 'edit' ? "e.g., Make the background a futuristic city, add a talking squirrel on my shoulder, put my face on Mount Rushmore..." : "e.g., What is in this image? Describe the scene in detail."}
            aria-label="Prompt for image generation"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerateDisabled}
            style={{...styles.button, ...(isGenerateDisabled ? styles.buttonDisabled : {})}}
          >
            {loading ? 'Generating...' : '✨ Generate'}
          </button>
          
          <h3 id="result-heading">3. Result</h3>
          <div style={styles.outputContainer} aria-live="polite" aria-busy={loading}>
            {loading && <div style={styles.loader} role="status" aria-label="Loading content"></div>}
            {error && <p style={styles.error}>{error}</p>}
            {result && !loading && !error && (
              mode === 'edit' ? (
                <img src={result} alt="Generated result" style={styles.outputImage}/>
              ) : (
                <p style={styles.outputText}>{result}</p>
              )
            )}
            {!result && !loading && !error && <p>Your result will appear here.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}


const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
