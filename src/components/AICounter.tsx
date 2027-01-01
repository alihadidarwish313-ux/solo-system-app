import React, { useState, useEffect, useRef } from 'react';
import { AppData, Language } from '../types';
import { translations } from '../i18n';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, Eye, Sparkles, CheckCircle2, AlertTriangle, Plus } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { addXpToProfile } from '../utils/storage';

interface AICounterProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  initialTarget?: number;
}

export const AICounter: React.FC<AICounterProps> = ({ data, onUpdateData, initialTarget }) => {
  const t = translations[data.settings.language];
  const [targetReps, setTargetReps] = useState<number>(initialTarget || 20);
  const [currentReps, setCurrentReps] = useState<number>(0);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [loadingModel, setLoadingModel] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [elbowAngle, setElbowAngle] = useState<number>(180);
  const [pushupState, setPushupState] = useState<'UP' | 'DOWN'>('UP');
  const [landmarksCount, setLandmarksCount] = useState<number>(0);
  const [isMirrored, setIsMirrored] = useState<boolean>(data.settings.mirrorCamera);
  const [targetReachedNotification, setTargetReachedNotification] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const pushupStateRef = useRef<'UP' | 'DOWN'>('UP');
  const currentRepsRef = useRef<number>(0);
  const lastRepTimeRef = useRef<number>(0);

  // Keep refs in sync
  useEffect(() => {
    pushupStateRef.current = pushupState;
  }, [pushupState]);

  useEffect(() => {
    currentRepsRef.current = currentReps;
  }, [currentReps]);

  useEffect(() => {
    if (initialTarget) {
      setTargetReps(initialTarget);
    }
  }, [initialTarget]);

  // Initialize MediaPipe PoseLandmarker
  const initPoseLandmarker = async () => {
    if (poseLandmarkerRef.current) return;
    setLoadingModel(true);
    setErrorMessage(null);
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      );
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numPoses: 1
      });
      poseLandmarkerRef.current = landmarker;
      setLoadingModel(false);
    } catch (err) {
      console.error('Failed to load MediaPipe pose landmarker:', err);
      setErrorMessage(t.camera.error);
      setLoadingModel(false);
    }
  };

  const startCamera = async () => {
    soundManager.playClick(data.settings.soundEnabled);
    await initPoseLandmarker();
    if (!poseLandmarkerRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', () => {
          setIsCameraActive(true);
          predictWebcam();
        });
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setErrorMessage(t.camera.error);
    }
  };

  const stopCamera = () => {
    soundManager.playClick(data.settings.soundEnabled);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
    setIsCameraActive(false);
    setLandmarksCount(0);
  };

  const calculateAngle = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    c: { x: number; y: number }
  ) => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) {
      angle = 360.0 - angle;
    }
    return angle;
  };

  const predictWebcam = () => {
    if (!videoRef.current || !poseLandmarkerRef.current || !isCameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video.paused || video.ended) return;

    const startTimeMs = performance.now();
    const results = poseLandmarkerRef.current.detectForVideo(video, startTimeMs);

    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          setLandmarksCount(landmarks.length);

          // Use Right arm (shoulder: 12, elbow: 14, wrist: 16) or Left arm (11, 13, 15). Let's use Right arm as primary.
          const rightShoulder = landmarks[12];
          const rightElbow = landmarks[14];
          const rightWrist = landmarks[16];

          if (rightShoulder && rightElbow && rightWrist) {
            const angle = calculateAngle(rightShoulder, rightElbow, rightWrist);
            setElbowAngle(Math.round(angle));

            const now = Date.now();
            // Cooldown / debouncer of 400ms between rep phases
            if (now - lastRepTimeRef.current > 300) {
              // Pushup state machine: down < 115 deg, up > 155 deg
              if (angle < 115) {
                if (pushupStateRef.current === 'UP') {
                  setPushupState('DOWN');
                }
              } else if (angle > 155) {
                if (pushupStateRef.current === 'DOWN') {
                  setPushupState('UP');
                  lastRepTimeRef.current = now;
                  const newReps = currentRepsRef.current + 1;
                  setCurrentReps(newReps);
                  soundManager.playRepCount(data.settings.soundEnabled);
                  if (navigator.vibrate && data.settings.vibrationEnabled) {
                    navigator.vibrate(60);
                  }

                  if (newReps >= targetReps && !targetReachedNotification) {
                    setTargetReachedNotification(true);
                    soundManager.playQuestComplete(data.settings.soundEnabled);
                    handleCompleteLinkedQuest();
                  }
                }
              }
            }

            // Draw skeleton landmarks and connecting lines
            const scaleX = canvas.width;
            const scaleY = canvas.height;

            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.fillStyle = '#00f0ff';

            const drawJoint = (pt: { x: number; y: number }) => {
              ctx.beginPath();
              ctx.arc(pt.x * scaleX, pt.y * scaleY, 6, 0, 2 * Math.PI);
              ctx.fill();
            };

            drawJoint(rightShoulder);
            drawJoint(rightElbow);
            drawJoint(rightWrist);

            ctx.beginPath();
            ctx.moveTo(rightShoulder.x * scaleX, rightShoulder.y * scaleY);
            ctx.lineTo(rightElbow.x * scaleX, rightElbow.y * scaleY);
            ctx.lineTo(rightWrist.x * scaleX, rightWrist.y * scaleY);
            ctx.stroke();
          }
        } else {
          setLandmarksCount(0);
        }
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const handleCompleteLinkedQuest = () => {
    onUpdateData(prev => {
      let xpGain = 0;
      const updatedQuests = prev.quests.map(q => {
        if (q.linkedToAiWorkout && !q.completed) {
          xpGain += q.xpReward;
          return { ...q, completed: true };
        }
        return q;
      });

      let newProfile = prev.profile;
      if (xpGain > 0) {
        newProfile = addXpToProfile(prev.profile, xpGain);
      }

      return {
        ...prev,
        profile: newProfile,
        quests: updatedQuests
      };
    });
  };

  const handleManualPlus = () => {
    soundManager.playRepCount(data.settings.soundEnabled);
    const newReps = currentReps + 1;
    setCurrentReps(newReps);
    if (newReps >= targetReps && !targetReachedNotification) {
      setTargetReachedNotification(true);
      soundManager.playQuestComplete(data.settings.soundEnabled);
      handleCompleteLinkedQuest();
    }
  };

  const presets = [10, 15, 20, 30, 40];

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-28">
      {/* Title & Privacy Note */}
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4">
        <h2 className="text-base font-black text-slate-100 flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span>{t.camera.title}</span>
        </h2>
        <p className="text-xs text-slate-400">{t.camera.privacyNote}</p>
      </div>

      {/* Target Presets */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cyan-400">{t.aiTarget}: {targetReps}</span>
          <div className="flex gap-1.5">
            {presets.map(num => (
              <button
                key={num}
                onClick={() => {
                  soundManager.playClick(data.settings.soundEnabled);
                  setTargetReps(num);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  targetReps === num
                    ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Camera Viewport & Overlay */}
      <div className="relative w-full aspect-4/3 bg-slate-950 border border-cyan-500/30 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(0,240,255,0.1)] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${isMirrored ? '-scale-x-100' : ''}`}
        />
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full pointer-events-none ${isMirrored ? '-scale-x-100' : ''}`}
        />

        {!isCameraActive && (
          <div className="absolute inset-0 bg-[#070a12]/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            {loadingModel ? (
              <div className="space-y-3">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
                <p className="text-xs text-cyan-400 font-semibold">جارِ تحميل نموذج MediaPipe PoseLandmarker...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto shadow-[0_0_20px_rgba(0,240,255,0.2)]">
                  <Camera className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100 mb-1">جاهز لبدء تتبع الضغط بالذكاء الاصطناعي</h3>
                  <p className="text-xs text-slate-400 max-w-xs">قف أو انزل بحيث تظهر ذراعك بوضوح أمام الكاميرا.</p>
                </div>
                <button
                  onClick={startCamera}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-sm shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all"
                >
                  {t.camera.startCamera}
                </button>
              </div>
            )}
          </div>
        )}

        {errorMessage && (
          <div className="absolute top-4 left-4 right-4 bg-red-500/20 border border-red-500/50 rounded-xl p-3 text-xs text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Live HUD Overlay */}
        {isCameraActive && (
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
            <div className="bg-slate-900/80 backdrop-blur-md border border-cyan-500/40 rounded-xl px-4 py-2 text-center shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <span className="text-[10px] text-cyan-400 block font-bold">{t.camera.reps}</span>
              <span className="text-3xl font-black text-slate-100">{currentReps} <span className="text-sm text-slate-400">/ {targetReps}</span></span>
            </div>

            <div className="bg-slate-900/80 backdrop-blur-md border border-cyan-500/40 rounded-xl px-3 py-2 text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 block">Angle: <strong className="text-cyan-400">{elbowAngle}°</strong></span>
              <span className="text-[10px] text-slate-400 block">State: <strong className={pushupState === 'DOWN' ? 'text-amber-400' : 'text-cyan-400'}>{pushupState}</strong></span>
              <span className="text-[9px] text-slate-500 block">Landmarks: {landmarksCount}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex gap-2">
        {isCameraActive && (
          <>
            <button
              onClick={stopCamera}
              className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/40 hover:bg-red-500/30 text-red-300 font-bold text-xs transition-colors"
            >
              {t.camera.stopCamera}
            </button>
            <button
              onClick={() => {
                soundManager.playClick(data.settings.soundEnabled);
                setIsMirrored(!isMirrored);
              }}
              className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 font-bold text-xs transition-colors flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>{t.camera.mirrorToggle}</span>
            </button>
          </>
        )}

        <button
          onClick={handleManualPlus}
          className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{t.camera.manualPlus}</span>
        </button>
      </div>

      {/* Success Notification */}
      {targetReachedNotification && (
        <div className="bg-cyan-500/20 border border-cyan-500/50 rounded-2xl p-4 text-center space-y-2 animate-glow">
          <CheckCircle2 className="w-8 h-8 text-cyan-400 mx-auto" />
          <p className="text-sm font-bold text-cyan-300">{t.camera.targetReached}</p>
        </div>
      )}
    </div>
  );
};
