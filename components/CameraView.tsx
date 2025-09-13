import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import type { AnimalInfo } from '../types';
import AnimalInfoCard from './AnimalInfoCard';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import ZoomControls from './ZoomControls';
import AnimalChatModal from './AnimalChatModal';
import { ArrowLeft, RefreshCw, Info } from 'lucide-react';
import { heavyImpact, successNotification, errorNotification } from '../services/haptics';

type IdentificationSource = 'camera' | 'upload';
type ViewState = 'CAMERA' | 'LOADING' | 'RESULT' | 'ERROR' | 'PREVIEW';

// AI Client Setup
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Helper function to resize an image file and convert to a JPEG base64 string
const resizeImage = (file: File): Promise<{ base64: string, dataUrl: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const MAX_DIMENSION = 1024;
        let { width, height } = img;

        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          if (width > height) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          } else {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
        ctx.drawImage(img, 0, 0, width, height);
        
        // Use JPEG with quality 0.9 for smaller file size from photos
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64 = dataUrl.split(',')[1];
        resolve({ base64, dataUrl });
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};


interface CameraViewProps {
    initialSource: IdentificationSource;
    bag: AnimalInfo[];
    onAddToBag: (animal: AnimalInfo) => Promise<void>;
    onExit: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ initialSource, bag, onAddToBag, onExit }) => {
    const [viewState, setViewState] = useState<ViewState>(initialSource === 'camera' ? 'CAMERA' : 'LOADING');
    const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
    const [animalInfo, setAnimalInfo] = useState<AnimalInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isGrabbing, setIsGrabbing] = useState(false);
    const [identificationSource, setIdentificationSource] = useState<IdentificationSource | null>(null);
    const [chatAnimal, setChatAnimal] = useState<AnimalInfo | null>(null);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isPanning = useRef(false);
    const panStartPoint = useRef({ x: 0, y: 0 });
    const panStartOffset = useRef({ x: 0, y: 0 });
    const initialPinchDistance = useRef(0);
    const lastZoom = useRef(1);
    const requestValid = useRef(true);

    const stopStream = useCallback(() => {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
          setStream(null);
        }
    }, [stream]);

    const resetZoomAndPan = useCallback(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }, []);

    useEffect(() => {
        if (initialSource === 'upload') {
            fileInputRef.current?.click();
        }
    }, [initialSource]);

    useEffect(() => {
        if (viewState !== 'CAMERA') {
            stopStream();
            return;
        }
        
        const getCameraStream = async () => {
            stopStream();
            const constraints = { video: { facingMode: facingMode } };
            try {
                const newStream = await navigator.mediaDevices.getUserMedia(constraints);
                setStream(newStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = newStream;
                }
            } catch (err) {
                console.error("Error accessing camera: ", err);
                setError("Could not access the camera. Please check permissions and try again.");
                setViewState('ERROR');
            }
        };
        
        getCameraStream();

        return () => {
          stopStream();
        };
    }, [viewState, facingMode, stopStream]);

    useEffect(() => {
        if (zoom <= 1) {
          setPan({ x: 0, y: 0 });
        }
    }, [zoom]);

    const handleIdentify = useCallback(async (base64Image: string, mimeType: string, source: IdentificationSource, dataUrlForAnimal: string) => {
        setViewState('LOADING');
        requestValid.current = true;
        setError(null);
        setAnimalInfo(null);
        setIdentificationSource(source);

        try {
            const imagePart = {
                inlineData: {
                    data: base64Image,
                    mimeType: mimeType,
                },
            };
    
            const textPart = {
                text: `Identify the primary animal in this image. Your response MUST be a single valid JSON object, without any surrounding text, comments, or markdown formatting (like \`\`\`json).

The JSON object should conform to the following TypeScript interface:
interface AnimalInfo {
  isAnimalFound: boolean; // True if an animal is found, otherwise false.
  animalName?: string;
  scientificName?: string;
  description?: string; // If no animal found, provide a friendly message here.
  habitat?: string;
  diet?: string;
  lifespan?: string;
  behavior?: string;
  conservationStatus?: string;
  funFacts?: string[]; // 2-3 fun facts.
  conservationTips?: string[]; // 2-3 conservation tips.
  rarity?: 'Common' | 'Uncommon' | 'Rare' | 'Legendary';
  points?: number; // Common: 10, Uncommon: 25, Rare: 100, Legendary: 500.
  animalType?: 'Land' | 'Air' | 'Water' | 'Amphibious';
  averageWeight?: string;
  averageHeight?: string;
  extinctionDetails?: string; // If extinct, provide details. Otherwise, null.
  socialStructure?: string;
  matingHabits?: string;
  predators?: string;
}

Based on the image, populate this JSON object.
- Determine rarity from conservation status and general prevalence.
- Assign points based on rarity.
- Determine animalType from its habitat.
- If no animal is found or the image is unclear, set "isAnimalFound" to false and fill "description" with a helpful message. Other fields can be null or omitted.
- Do not make up information if you are uncertain.
`,
            };
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: { parts: [imagePart, textPart] },
                config: {
                    temperature: 0.2
                },
            });

            if (!requestValid.current) return;

            let jsonText = response.text.trim();
            
            // Extract JSON from the response, which might be wrapped in markdown or have other text.
            const jsonStartIndex = jsonText.indexOf('{');
            const jsonEndIndex = jsonText.lastIndexOf('}');

            if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
                throw new Error("No valid JSON object found in the model's response.");
            }

            jsonText = jsonText.substring(jsonStartIndex, jsonEndIndex + 1);

            const result: AnimalInfo = JSON.parse(jsonText);

            successNotification(); // Haptic feedback for success
            const processedResult = { ...result, imageDataUrl: dataUrlForAnimal, identificationSource: source };
            if (source === 'upload') {
                processedResult.points = undefined;
            }

            setAnimalInfo(processedResult);
            setViewState('RESULT');
        } catch (err) {
            if (!requestValid.current) return;
            errorNotification(); // Haptic feedback for error
            console.error(err);
            setError("Failed to identify the animal. The AI returned an unexpected format or couldn't process the image. Please try again with a clearer picture.");
            setViewState('ERROR');
        }
    }, []);

    const handleCapture = useCallback(() => {
        if (videoRef.current && canvasRef.current) {
            heavyImpact(); // Haptic feedback for capture
            const video = videoRef.current;
            const canvas = canvasRef.current;
            
            // --- RESIZING LOGIC ---
            const MAX_DIMENSION = 1024;
            let { videoWidth: width, videoHeight: height } = video;

            if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
              if (width > height) {
                height = Math.round((height * MAX_DIMENSION) / width);
                width = MAX_DIMENSION;
              } else {
                width = Math.round((width * MAX_DIMENSION) / height);
                height = MAX_DIMENSION;
              }
            }
            // --- END RESIZING LOGIC ---
            
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d');
            if (context) {
                // Draw the resized image onto the canvas
                context.drawImage(video, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
                setImageDataUrl(dataUrl);
                resetZoomAndPan();
                handleIdentify(dataUrl.split(',')[1], 'image/jpeg', 'camera', dataUrl);
            }
        }
    }, [videoRef, canvasRef, handleIdentify, resetZoomAndPan]);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const { base64, dataUrl } = await resizeImage(file);
                setImageDataUrl(dataUrl);
                resetZoomAndPan();
                handleIdentify(base64, 'image/jpeg', 'upload', dataUrl);
            } catch (err) {
                setError("Could not read and resize the selected file.");
                setViewState('ERROR');
            }
        } else {
            // User cancelled file picker
            onExit();
        }
        if(event.target) {
            event.target.value = '';
        }
    };
    
    const handleReset = () => {
        requestValid.current = false;
        onExit();
    };

    const handleSwitchCamera = () => {
        setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
    };

    const handleCollapseResult = () => {
        if (viewState === 'RESULT') setViewState('PREVIEW');
    };
    
    const handleShowResult = () => {
        if (viewState === 'PREVIEW') setViewState('RESULT');
    };

    const handleRecheck = useCallback(() => {
        if (imageDataUrl && identificationSource) {
            const parts = imageDataUrl.split(',');
            if (parts.length !== 2) {
                setError("Invalid image data for re-check.");
                setViewState('ERROR');
                return;
            }

            const meta = parts[0];
            const base64 = parts[1];
            
            const mimeTypeMatch = meta.match(/:(.*?);/);
            if (mimeTypeMatch && mimeTypeMatch[1]) {
                const mimeType = mimeTypeMatch[1];
                resetZoomAndPan();
                handleIdentify(base64, mimeType, identificationSource, imageDataUrl);
            } else {
                setError("Could not determine image type for re-check.");
                setViewState('ERROR');
            }
        }
      }, [imageDataUrl, handleIdentify, resetZoomAndPan, identificationSource]);

    const handleStartChat = (animal: AnimalInfo) => {
        setChatAnimal(animal);
    };

    const handleCloseChat = () => {
        setChatAnimal(null);
    };

    const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 5));
    const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 1));
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const zoomFactor = 1.1;
        if (e.deltaY < 0) setZoom(prev => Math.min(prev * zoomFactor, 5));
        else setZoom(prev => Math.max(prev / zoomFactor, 1));
    };
    const handleMouseDown = (e: React.MouseEvent) => {
        if (zoom <= 1) return;
        e.preventDefault();
        isPanning.current = true;
        setIsGrabbing(true);
        panStartPoint.current = { x: e.clientX, y: e.clientY };
        panStartOffset.current = { ...pan };
    };
    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning.current || zoom <= 1) return;
        e.preventDefault();
        const dx = e.clientX - panStartPoint.current.x;
        const dy = e.clientY - panStartPoint.current.y;
        setPan({ x: panStartOffset.current.x + dx / zoom, y: panStartOffset.current.y + dy / zoom });
    };
    const handleMouseUp = () => {
        isPanning.current = false;
        setIsGrabbing(false);
    };
    const getDistance = (touches: React.TouchList) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            e.preventDefault();
            initialPinchDistance.current = getDistance(e.touches);
            lastZoom.current = zoom;
        } else if (e.touches.length === 1 && zoom > 1) {
            e.preventDefault();
            isPanning.current = true;
            panStartPoint.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            panStartOffset.current = { ...pan };
        }
    };
    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            e.preventDefault();
            const newDist = getDistance(e.touches);
            if (initialPinchDistance.current > 0) {
                const factor = newDist / initialPinchDistance.current;
                setZoom(Math.max(1, Math.min(lastZoom.current * factor, 5)));
            }
        } else if (e.touches.length === 1 && isPanning.current && zoom > 1) {
            e.preventDefault();
            const dx = e.touches[0].clientX - panStartPoint.current.x;
            const dy = e.touches[0].clientY - panStartPoint.current.y;
            setPan({ x: panStartOffset.current.x + dx / zoom, y: panStartOffset.current.y + dy / zoom });
        }
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        isPanning.current = false;
        if (e.touches.length < 2) initialPinchDistance.current = 0;
    };

    return (
        <div className="w-full h-full bg-black">
            <div className="relative w-full h-full">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transition-opacity duration-300 ${viewState === 'CAMERA' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                />
                {imageDataUrl && (
                    <div
                        className="absolute inset-0 overflow-hidden bg-black transition-opacity duration-300"
                        style={{ opacity: viewState !== 'CAMERA' ? 1 : 0, pointerEvents: viewState !== 'CAMERA' ? 'auto' : 'none' }}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        <img
                            src={imageDataUrl}
                            alt="Captured animal"
                            draggable="false"
                            className="w-full h-full"
                            style={{ objectFit: 'contain', transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`, cursor: isGrabbing ? 'grabbing' : zoom > 1 ? 'grab' : 'default', touchAction: 'none' }}
                            onMouseDown={handleMouseDown}
                            onTouchStart={handleTouchStart}
                            onWheel={handleWheel}
                        />
                    </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />

                {imageDataUrl && viewState !== 'CAMERA' && (
                    <ZoomControls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onReset={resetZoomAndPan} isZoomed={zoom > 1} />
                )}
            </div>

            {viewState === 'LOADING' && <Loader />}

            {viewState === 'CAMERA' && (
                <div className="absolute bottom-0 left-0 right-0 z-10 p-5 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="flex justify-between items-center max-w-sm mx-auto">
                        <button onClick={handleReset} aria-label="Go back to home" className="p-3 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-slate-gray)] transition-colors focus:outline-none focus:scale-110"><ArrowLeft size={24} /></button>
                        <button onClick={handleCapture} aria-label="Capture photo" className="w-16 h-16 rounded-full bg-[var(--accent-amber)] flex items-center justify-center group shadow-lg focus:outline-none animate-glowing-border"><div className="w-14 h-14 rounded-full bg-[var(--accent-amber)] border-2 border-white/50 group-hover:scale-95 group-focus:scale-95 transition-transform"></div></button>
                        <button onClick={handleSwitchCamera} aria-label="Switch camera" className="p-3 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-slate-gray)] transition-colors focus:outline-none focus:scale-110"><RefreshCw size={24} /></button>
                    </div>
                </div>
            )}

            {viewState === 'PREVIEW' && (
                <div className="absolute bottom-20 left-0 right-0 z-10 p-5 bg-gradient-to-t from-black/50 to-transparent">
                    <div className="flex justify-center items-center max-w-sm mx-auto gap-4">
                        <button onClick={() => setViewState('CAMERA')} aria-label="Try Again" className="p-3 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-slate-gray)] transition-colors focus:outline-none focus:scale-110"><RefreshCw size={24} /></button>
                        <button onClick={handleShowResult} className="flex items-center gap-2 bg-[var(--accent-amber)] text-black font-bold py-3 px-8 rounded-full transition-transform hover:scale-105 shadow-lg shadow-[var(--accent-amber)]/30 focus:outline-none focus:scale-100" aria-label="Show Identification Info"><Info size={20}/>Show Info</button>
                    </div>
                </div>
            )}

            {(() => {
                const isSheetOpen = viewState === 'RESULT' || viewState === 'ERROR';
                if (!isSheetOpen && viewState !== 'PREVIEW') return null;

                return (
                    <div
                        className={`absolute inset-0 z-20 transition-colors duration-300 ${isSheetOpen ? 'bg-black/50' : 'bg-transparent pointer-events-none'}`}
                        onClick={handleCollapseResult}
                        aria-hidden={!isSheetOpen}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute bottom-0 left-0 right-0 max-h-[95%] flex flex-col bg-[var(--bg-slate-gray)]/80 backdrop-blur-md rounded-t-2xl shadow-2xl border-t-2 border-[var(--accent-teal)]/50 transform transition-transform duration-500 ease-in-out ${isSheetOpen ? 'translate-y-0' : 'translate-y-full'}`}
                        >
                            <div className="p-2 flex-shrink-0 flex justify-center"><div className="w-10 h-1.5 bg-gray-600 rounded-full"></div></div>
                            <div className="overflow-y-auto px-4 pb-24">
                                {viewState === 'RESULT' && animalInfo && (
                                    <AnimalInfoCard 
                                      data={animalInfo} 
                                      onAddToBag={onAddToBag} 
                                      isInBag={bag.some(item => item.scientificName === animalInfo.scientificName)} 
                                      onRecheck={handleRecheck} 
                                      identificationSource={identificationSource}
                                      onStartChat={handleStartChat} 
                                    />
                                )}
                                {viewState === 'ERROR' && error && <ErrorMessage message={error} />}
                            </div>
                        </div>
                    </div>
                );
            })()}

            <AnimalChatModal
                animal={chatAnimal}
                isOpen={!!chatAnimal}
                onClose={handleCloseChat}
            />
        </div>
    );
};

export default CameraView;
