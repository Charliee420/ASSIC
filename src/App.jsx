import { useState, useRef, useEffect } from 'react';
import Toolbar from './components/Toolbar';
import AsciiCanvas from './components/AsciiCanvas';
import { Camera, CameraOff } from 'lucide-react';

function App() {
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [settings, setSettings] = useState({
    resolutionMs: 10, // Font size essentially & sampling size
    asciiSet: '@%#*+=-:. ', // Density set, from dark to light
    brightness: 0, // -100 to 100
    contrast: 0, // -100 to 100
    filter: 'none', // none, grayscale, inverted, sepia, neon
    colorMode: 'monochrome', // monochrome, color
    fpsLimit: 30, // Max FPS
    edgeDetection: false,
  });

  const videoRef = useRef(null);

  useEffect(() => {
    let stream = null;
    if (webcamEnabled) {
      navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        })
        .catch(err => console.error("Webcam error:", err));
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
         const tracks = videoRef.current.srcObject.getTracks();
         tracks.forEach(track => track.stop());
         videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [webcamEnabled]);

  return (
    <div className="flex bg-zinc-950 text-white h-screen overflow-hidden font-sans">
      {/* Hidden Video Element */}
      <video ref={videoRef} className="hidden" playsInline muted />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative bg-black shadow-inner">
        {!webcamEnabled ? (
          <div className="flex flex-col items-center justify-center space-y-4 opacity-70">
            <CameraOff size={64} className="text-zinc-600" />
            <h2 className="text-2xl font-bold tracking-widest text-zinc-500 uppercase">Camera Offline</h2>
            <button 
              onClick={() => setWebcamEnabled(true)}
              className="px-6 py-2 mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-full transition-all flex items-center space-x-2"
            >
              <Camera size={20} />
              <span>Start Webcam</span>
            </button>
          </div>
        ) : (
          <AsciiCanvas videoRef={videoRef} settings={settings} />
        )}
      </div>

      {/* Right Control Panel */}
      <Toolbar settings={settings} setSettings={setSettings} webcamEnabled={webcamEnabled} setWebcamEnabled={setWebcamEnabled} />
    </div>
  );
}

export default App;
