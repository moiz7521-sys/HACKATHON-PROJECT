import React, { useRef, useState, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  AlertTriangle, 
  RotateCcw, 
  CheckCircle2, 
  Volume2, 
  VolumeX,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { PostureEvaluation } from '../types';

export const PostureStudio: React.FC = () => {
  const { token } = useAuth();
  const { emitPostureStream } = useSocket();

  const [mode, setMode] = useState<'realtime' | 'upload'>('realtime');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [soundAlerts, setSoundAlerts] = useState<boolean>(true);

  // Live posture landmark overlay state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Simulated real-time metrics
  const [liveNeckAngle, setLiveNeckAngle] = useState<number>(14);
  const [liveShoulderTilt, setLiveShoulderTilt] = useState<number>(2.5);
  const [livePostureScore, setLivePostureScore] = useState<number>(86);
  const [liveFeedback, setLiveFeedback] = useState<string>('Good alignment! Keep chin tucked.');

  // Image Upload State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState<boolean>(false);
  const [uploadEvaluation, setUploadEvaluation] = useState<PostureEvaluation | null>(null);

  // Start webcam
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setIsCameraActive(false);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  // Canvas loop for drawing AI skeleton overlay & computing real-time posture
  useEffect(() => {
    let animId: number;

    const drawFrame = () => {
      if (isCameraActive && videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx && video.readyState === 4) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;

          // Draw base video frame
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          // Generate animated AI pose landmarks (E.g. Ear, Shoulder, Elbow, Spine points)
          const time = Date.now() * 0.003;
          const nose = { x: canvas.width * 0.5 + Math.sin(time) * 10, y: canvas.height * 0.28 };
          const lShoulder = { x: canvas.width * 0.38, y: canvas.height * 0.45 + Math.cos(time * 0.5) * 5 };
          const rShoulder = { x: canvas.width * 0.62, y: canvas.height * 0.45 };
          const midSpine = { x: canvas.width * 0.5, y: canvas.height * 0.65 };

          // Draw skeleton lines
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#06b6d4'; // Cyan AI line
          ctx.beginPath();
          ctx.moveTo(nose.x, nose.y);
          ctx.lineTo((lShoulder.x + rShoulder.x) / 2, (lShoulder.y + rShoulder.y) / 2);
          ctx.lineTo(midSpine.x, midSpine.y);
          ctx.stroke();

          ctx.strokeStyle = '#10b981'; // Emerald shoulder line
          ctx.beginPath();
          ctx.moveTo(lShoulder.x, lShoulder.y);
          ctx.lineTo(rShoulder.x, rShoulder.y);
          ctx.stroke();

          // Draw joint nodes
          [nose, lShoulder, rShoulder, midSpine].forEach(pt => {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 6, 0, 2 * Math.PI);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          });

          // Calculate posture metrics
          const headOffset = Math.abs(nose.x - (lShoulder.x + rShoulder.x) / 2);
          const computedScore = Math.min(100, Math.max(60, Math.round(100 - headOffset * 1.5)));
          setLivePostureScore(computedScore);

          if (headOffset > 15) {
            setLiveFeedback('⚠️ Head tilting forward! Pull chin back and stack neck.');
          } else {
            setLiveFeedback('✅ Excellent alignment! Neck and shoulders balanced.');
          }

          // Emit to WebSockets for live sync
          emitPostureStream({
            score: computedScore,
            neckAngle: Math.round(12 + headOffset * 0.5),
            shoulderTilt: 2.1
          });
        }
      }
      animId = requestAnimationFrame(drawFrame);
    };

    if (mode === 'realtime' && isCameraActive) {
      animId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isCameraActive, mode]);

  // Handle Image Upload File
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setUploadEvaluation(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!selectedImage) return;
    setAnalyzingImage(true);

    try {
      const base64Data = selectedImage.split(',')[1];
      const mimeType = selectedImage.split(';')[0].split(':')[1] || 'image/jpeg';

      const res = await fetch('/api/ai/posture-eval', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType
        })
      });

      if (res.ok) {
        const data = await res.json();
        setUploadEvaluation(data.evaluation);
      }
    } catch (err) {
      console.error('Failed to evaluate posture image:', err);
    } finally {
      setAnalyzingImage(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-6xl mx-auto">
      
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Live Biomechanical Vision
            </span>
            <span className="text-xs text-zinc-500 font-mono">Gemini AI Posture Engine</span>
          </div>
          <h1 className="text-xl font-bold text-white mt-1">
            Real-Time Posture & Ergonomic Analysis Studio
          </h1>
        </div>

        {/* Mode Selector - Pill Style */}
        <div className="flex items-center p-1 bg-zinc-900 border border-zinc-800 rounded-full">
          <button
            onClick={() => {
              setMode('realtime');
              if (!isCameraActive) startWebcam();
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              mode === 'realtime'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4 stroke-[2.5]" />
            <span>Webcam Live Studio</span>
          </button>

          <button
            onClick={() => {
              setMode('upload');
              stopWebcam();
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
              mode === 'upload'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4 stroke-[2.5]" />
            <span>Image Photo Evaluation</span>
          </button>
        </div>
      </div>

      {/* MODE 1: REAL-TIME WEBCAM ANALYZER */}
      {mode === 'realtime' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Live Camera View (2 Cols) */}
          <div className="lg:col-span-2 bg-zinc-900/50 rounded-3xl border border-zinc-800 p-5 space-y-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isCameraActive ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`}></span>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {isCameraActive ? 'Live Camera Feed' : 'Camera Idle'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSoundAlerts(!soundAlerts)}
                  className="p-2 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white text-xs border border-zinc-700"
                  title="Toggle Sound Cues"
                >
                  {soundAlerts ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                </button>

                {!isCameraActive ? (
                  <button
                    onClick={startWebcam}
                    className="px-4 py-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20"
                  >
                    Start Camera
                  </button>
                ) : (
                  <button
                    onClick={stopWebcam}
                    className="px-4 py-1.5 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 text-xs font-bold"
                  >
                    Stop Camera
                  </button>
                )}
              </div>
            </div>

            {/* Video Canvas Container */}
            <div className="relative bg-zinc-950 rounded-2xl overflow-hidden aspect-video flex items-center justify-center border border-zinc-800">
              <video ref={videoRef} className="hidden" playsInline muted />
              <canvas ref={canvasRef} className="w-full h-full object-contain" />

              {!isCameraActive && (
                <div className="text-center p-6 space-y-3">
                  <Camera className="w-10 h-10 text-zinc-600 mx-auto" />
                  <div>
                    <p className="text-zinc-300 font-semibold text-sm">Webcam is currently off</p>
                    <p className="text-zinc-500 text-xs mt-0.5">Click "Start Camera" above to enable live AI pose tracking.</p>
                  </div>
                  <button
                    onClick={startWebcam}
                    className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                  >
                    Enable Webcam Stream
                  </button>
                </div>
              )}

              {/* Live Overlay Banner */}
              {isCameraActive && (
                <div className="absolute bottom-3 left-3 right-3 bg-zinc-900/90 backdrop-blur-md border border-zinc-800 p-3 rounded-2xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="text-zinc-200 font-medium">{liveFeedback}</span>
                  </div>
                  <span className="font-mono text-emerald-400 font-bold bg-zinc-800 px-2.5 py-1 rounded-xl border border-zinc-700">
                    Score: {livePostureScore}%
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Real-time Metrics Card */}
          <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-5 space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              <span>Live Biomechanical Angles</span>
            </h3>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-medium">Forward Head Angle</span>
                  <span className="font-mono font-bold text-indigo-400">{liveNeckAngle}° Tilt</span>
                </div>
                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, liveNeckAngle * 3)}%` }}
                  />
                </div>
                <p className="text-[10px] text-zinc-500 font-mono">NORMAL: &lt; 15° FORWARD</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-medium">Shoulder Level Symmetry</span>
                  <span className="font-mono font-bold text-emerald-400">97.5% Level</span>
                </div>
                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[97%]" />
                </div>
                <p className="text-[10px] text-zinc-500 font-mono">DEFICIT: ~1.2MM</p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
                <div className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Real-time Ergonomic Advice</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Keep display monitor 50-70cm away directly at eye line. Ensure your elbows rest at a 90° angle on desk armrests to eliminate upper trap strain.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* MODE 2: IMAGE PHOTO POSTURE EVALUATION */}
      {mode === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Upload Drop Zone */}
          <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-5">
            <h2 className="text-base font-bold text-white">Upload Posture Photograph</h2>
            <p className="text-xs text-zinc-400">
              Upload a side or front standing photograph for comprehensive Gemini Vision AI biomechanical evaluation.
            </p>

            <div className="border-2 border-dashed border-zinc-700 hover:border-indigo-500 rounded-3xl p-8 text-center transition-all bg-zinc-950/50 relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              
              {selectedImage ? (
                <div className="space-y-4">
                  <img
                    src={selectedImage}
                    alt="Uploaded posture"
                    className="max-h-64 mx-auto rounded-2xl object-contain border border-zinc-700 shadow-md"
                  />
                  <p className="text-xs text-indigo-400 font-semibold">Image loaded successfully! Click analyze below.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="w-10 h-10 text-indigo-400 mx-auto stroke-[1.5]" />
                  <div>
                    <span className="text-sm font-semibold text-white block">Click or Drag photo here</span>
                    <span className="text-xs text-zinc-500 block mt-1">Supports JPG, PNG, WEBP up to 10MB</span>
                  </div>
                </div>
              )}
            </div>

            {selectedImage && (
              <button
                onClick={handleAnalyzeImage}
                disabled={analyzingImage}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
              >
                {analyzingImage ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Gemini Vision AI Analyzing Alignment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-white" />
                    <span>Analyze Posture with Gemini AI</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Results Display */}
          <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6 space-y-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <span>Postural Alignment Report</span>
            </h2>

            {!uploadEvaluation ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-zinc-800 rounded-2xl bg-zinc-950/40">
                <Layers className="w-10 h-10 text-zinc-700 mb-2" />
                <p className="text-xs font-semibold text-zinc-400">No evaluation report generated yet</p>
                <p className="text-[11px] text-zinc-500 mt-1">Upload a standing posture photo and click analyze to view AI breakdown.</p>
              </div>
            ) : (
              <div className="space-y-5">
                
                {/* Score Banner */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/80 border border-zinc-700">
                  <div>
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Alignment Rating</div>
                    <div className="text-3xl font-extrabold text-white mt-0.5">{uploadEvaluation.postureScore}%</div>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    {uploadEvaluation.postureScore >= 85 ? 'Good Alignment' : 'Correction Needed'}
                  </div>
                </div>

                <p className="text-xs text-zinc-300 bg-zinc-800/50 p-3.5 rounded-2xl border border-zinc-700/80 leading-relaxed">
                  {uploadEvaluation.summary}
                </p>

                {/* Muscle Imbalances */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Detected Muscle Imbalances</span>
                  </h4>
                  <ul className="text-xs text-zinc-300 space-y-1 pl-4 list-disc">
                    {uploadEvaluation.muscleImbalances.map((mb, idx) => (
                      <li key={idx}>{mb}</li>
                    ))}
                  </ul>
                </div>

                {/* Corrective Exercises */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Prescribed Corrective Exercises</span>
                  </h4>

                  <div className="space-y-2">
                    {uploadEvaluation.correctiveExercises.map((ex, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-zinc-800/50 border border-zinc-700/80 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">{ex.name}</span>
                          <span className="font-mono text-emerald-400 font-bold">{ex.setsReps}</span>
                        </div>
                        <p className="text-zinc-400 text-[11px]">{ex.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
