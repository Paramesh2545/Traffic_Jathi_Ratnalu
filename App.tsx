import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Car, TrafficPhase, PhaseConfig } from './types';
import { INITIAL_CARS, PHASE_SEQUENCE, SIMULATION_WIDTH, SIMULATION_HEIGHT, ROAD_WIDTH, CAR_COLORS } from './constants';

interface CarProps {
  car: Car;
}

const CarComponent: React.FC<CarProps> = ({ car }) => {
  return (
    <div
      className={`absolute ${car.color} rounded-lg flex items-center justify-center shadow-md transition-all duration-100 ease-linear`}
      style={{
        width: `${car.size.width}px`,
        height: `${car.size.height}px`,
        transform: `translate(${car.position.x - car.size.width / 2}px, ${car.position.y - car.size.height / 2}px) rotate(${car.rotation}deg)`,
        transformOrigin: 'center center',
      }}
    >
      <div className="w-3/5 h-3/5 bg-black/20 rounded-md"></div>
      <div 
        className="absolute bg-black rounded-full" 
        style={{ width: '20px', height: '20px', bottom: '-10px', left: '15px' }}
      ></div>
      <div 
        className="absolute bg-black rounded-full" 
        style={{ width: '20px', height: '20px', bottom: '-10px', right: '15px' }}
      ></div>
    </div>
  );
};

const Light: React.FC<{ color: string; active: boolean }> = ({ color, active }) => {
    const activeClass = active ? `bg-${color}-500 shadow-[0_0_12px_3px_rgba(255,255,255,0.7)]` : `bg-gray-700 opacity-50`;
    return <div className={`w-8 h-8 rounded-full transition-all duration-300 ${activeClass}`}></div>;
};

const TrafficLight: React.FC<{ phase: TrafficPhase }> = ({ phase }) => {
    const getLightState = (p: TrafficPhase, direction: 'NS' | 'EW') => {
        if (direction === 'NS') {
            return {
                red: p !== TrafficPhase.NS_GREEN && p !== TrafficPhase.NS_YELLOW,
                yellow: p === TrafficPhase.NS_YELLOW,
                green: p === TrafficPhase.NS_GREEN,
            };
        } else { // EW
            return {
                red: p !== TrafficPhase.EW_GREEN && p !== TrafficPhase.EW_YELLOW,
                yellow: p === TrafficPhase.EW_YELLOW,
                green: p === TrafficPhase.EW_GREEN,
            };
        }
    };

    const lightPositions = [
        { top: SIMULATION_HEIGHT/2 - ROAD_WIDTH/2 - 120, left: SIMULATION_WIDTH/2 - ROAD_WIDTH/2 - 45, direction: 'NS'}, // Top-left for S-bound
        { top: SIMULATION_HEIGHT/2 - ROAD_WIDTH/2 - 45, left: SIMULATION_WIDTH/2 + ROAD_WIDTH/2 + 10, rotation: 90, direction: 'EW' }, // Top-right for W-bound
        { top: SIMULATION_HEIGHT/2 + ROAD_WIDTH/2 + 10, left: SIMULATION_WIDTH/2 - ROAD_WIDTH/2 - 120, rotation: -90, direction: 'EW' }, // Bottom-left for E-bound
        { top: SIMULATION_HEIGHT/2 + ROAD_WIDTH/2 - 45, left: SIMULATION_WIDTH/2 + ROAD_WIDTH/2 + 10, rotation: 180, direction: 'NS' }, // Bottom-right for N-bound
    ];

    return (
        <>
            {lightPositions.map((pos, i) => {
                const state = getLightState(phase, pos.direction as 'NS' | 'EW');
                return (
                    <div key={i} className="absolute" style={{ top: pos.top, left: pos.left, transform: `rotate(${pos.rotation || 0}deg)` }}>
                        <div className="w-12 h-32 bg-gray-900 rounded-lg shadow-lg flex flex-col items-center justify-around p-2">
                            <Light color="red" active={state.red} />
                            <Light color="yellow" active={state.yellow} />
                            <Light color="green" active={state.green} />
                        </div>
                    </div>
                );
            })}
        </>
    );
};

interface ImageInputProps {
  direction: Car['direction'];
  imageSrc: string | null;
  onImageUpload: (direction: Car['direction'], file: File) => void;
}

const ImageInput: React.FC<ImageInputProps & {
  imageFiles: { [key in Car['direction']]: File | null };
  setImageFiles: React.Dispatch<React.SetStateAction<{ [key in Car['direction']]: File | null }>>;
  setCameraFeeds: React.Dispatch<React.SetStateAction<{ [key in Car['direction']]: string | null }>>;
}> = ({ direction, imageSrc, onImageUpload, imageFiles, setImageFiles, setCameraFeeds }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Set preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCameraFeeds(prev => ({ ...prev, [direction]: result }));
      };
      reader.readAsDataURL(file);
      // Store file for upload
      setImageFiles(prev => ({ ...prev, [direction]: file }));
    }
    event.target.value = '';
  };

  const directionName = { N: 'North', S: 'South', E: 'East', W: 'West' }[direction];
  const inputId = `file-input-${direction}`;

  return (
    <label
      htmlFor={inputId}
      className="aspect-square bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-600 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-700/50 hover:border-blue-500 transition-all relative overflow-hidden group"
      aria-label={`Upload image for ${directionName} direction`}
    >
      <input
        type="file"
        id={inputId}
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        accept="image/png, image/jpeg"
        aria-hidden="true"
      />
      {imageSrc ? (
        <>
          <img src={imageSrc} alt={`${directionName} camera feed preview`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white font-semibold">Change</span>
          </div>
        </>
      ) : (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-sm text-gray-400">{directionName}</span>
          <span className="text-xs text-gray-500">Click to upload</span>
        </>
      )}
    </label>
  );
};

const PhaseDisplay: React.FC<{ phase: TrafficPhase; duration: number; mode: 'auto' | 'manual' }> = ({ phase, duration, mode }) => {
  const [timeLeft, setTimeLeft] = useState(duration / 1000);

  useEffect(() => {
    if (mode === 'manual') return;
    setTimeLeft(duration / 1000);
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 0.1 : 0));
    }, 100);
    return () => clearInterval(timer);
  }, [phase, duration, mode]);
  
  return (
    <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm text-gray-800 font-mono text-lg font-semibold px-4 py-2 rounded-lg shadow-md">
      <div>Phase: {phase}</div>
      {mode === 'auto' && <div className="text-sm">Time left: {timeLeft.toFixed(1)}s</div>}
    </div>
  );
};

const Intersection: React.FC = () => {
    return (
        <div className="absolute inset-0 w-full h-full">
            {/* Roads */}
            <div className="absolute top-1/2 -translate-y-1/2 w-full bg-gray-800" style={{height: `${ROAD_WIDTH}px`}}>
                 <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-1 border-t-4 border-dashed border-white/50"></div>
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 h-full bg-gray-800" style={{width: `${ROAD_WIDTH}px`}}>
                <div className="absolute left-1/2 -translate-x-1/2 top-0 w-1 h-full border-l-4 border-dashed border-white/50"></div>
            </div>
             {/* Intersection Fill */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800" style={{width: `${ROAD_WIDTH}px`, height: `${ROAD_WIDTH}px`}}></div>
        </div>
    );
};

const ControlSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="border-t border-gray-600/50 pt-4">
    <h3 className="text-lg font-semibold mb-4 text-center text-blue-300">{title}</h3>
    {children}
  </div>
);

const ControlsPanel: React.FC<{
  mode: 'auto' | 'manual';
  setMode: (mode: 'auto' | 'manual') => void;
  forcePhase: (phase: TrafficPhase) => void;
  phaseConfigs: PhaseConfig[];
  updateDuration: (phase: TrafficPhase, duration: number) => void;
  simulationSpeed: number;
  setSimulationSpeed: (speed: number) => void;
  spawnCar: (direction: Car['direction']) => void;
  cameraFeeds: { [key in Car['direction']]: string | null };
  imageFiles: { [key in Car['direction']]: File | null };
  setImageFiles: React.Dispatch<React.SetStateAction<{ [key in Car['direction']]: File | null }>>;
  setCameraFeeds: React.Dispatch<React.SetStateAction<{ [key in Car['direction']]: string | null }>>;
}> = ({ mode, setMode, forcePhase, phaseConfigs, updateDuration, simulationSpeed, setSimulationSpeed, spawnCar, cameraFeeds, imageFiles, setImageFiles, setCameraFeeds }) => {
    
    const DurationSlider: React.FC<{ phase: TrafficPhase }> = ({ phase }) => {
        const config = phaseConfigs.find(p => p.phase === phase);
        if (!config) return null;
        return (
            <div>
                <label htmlFor={`${phase}_duration`} className="block mb-1 text-sm capitalize">{phase.replace(/_/g, ' ').toLowerCase()} ({config.duration / 1000}s)</label>
                <input
                    id={`${phase}_duration`}
                    type="range"
                    min="1000"
                    max="15000"
                    step="500"
                    value={config.duration}
                    onChange={(e) => updateDuration(phase, parseInt(e.target.value))}
                    className="w-full"
                    disabled={mode === 'manual'}
                />
            </div>
        );
    };

    // Test connection handler
    const handleTestConnection = async () => {
      try {
        console.log('Testing connection to backend...');
        const res = await fetch('http://localhost:8000/test-cors', {
          method: 'GET',
        });
        
        if (res.ok) {
          const data = await res.json();
          console.log('Connection test successful:', data);
          alert(`✅ Backend connection successful!\n${data.message}`);
        } else {
          console.error('Connection test failed:', res.status);
          alert(`❌ Backend connection failed (${res.status})`);
        }
      } catch (err) {
        console.error('Connection test error:', err);
        alert(`❌ Backend connection error: ${err.message}`);
      }
    };

    // Predict button handler
    const handlePredict = async () => {
      const files = ['N', 'S', 'E', 'W'].map(dir => imageFiles[dir]);
      if (files.some(f => !f)) {
        alert('Please upload all 4 images.');
        return;
      }
      const formData = new FormData();
      files.forEach((file, idx) => {
        if (file) formData.append('images', file, file.name);
      });
      
      console.log('Sending prediction request to backend...');
      try {
        const res = await fetch('http://localhost:8000/predict', {
          method: 'POST',
          body: formData,
        });
        
        console.log('Response status:', res.status);
        console.log('Response headers:', Object.fromEntries(res.headers.entries()));
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Server error:', errorText);
          alert(`Prediction failed (${res.status}): ${errorText}`);
          return;
        }
        const data = await res.json();
        console.log('Prediction successful:', data);
        const counts: number[] = Array.isArray(data?.vehicle_counts) ? data.vehicle_counts : [];
        if (counts.length !== 4) {
          alert('Unexpected prediction result from server.');
          return;
        }

        // Map counts to directions in N,S,E,W order
        const [nCount, sCount, eCount, wCount] = counts;
        const nsCount = Math.max(0, (nCount ?? 0)) + Math.max(0, (sCount ?? 0));
        const ewCount = Math.max(0, (eCount ?? 0)) + Math.max(0, (wCount ?? 0));
        const totalCount = nsCount + ewCount;

        // Fixed durations for yellows and all-reds (ms)
        const ALL_RED_MS = 2000;
        const YELLOW_MS = 3000;

        // Total cycle target (1 minute = 60000 ms) distributed across NS/EW greens only
        const TOTAL_GREEN_MS = 60000; // 1 minute for testing

        let nsGreen = 0;
        let ewGreen = 0;
        if (totalCount === 0) {
          // If no vehicles, split evenly but keep a reasonable minimum
          nsGreen = TOTAL_GREEN_MS / 2;
          ewGreen = TOTAL_GREEN_MS / 2;
        } else {
          nsGreen = Math.round((nsCount / totalCount) * TOTAL_GREEN_MS);
          ewGreen = Math.round((ewCount / totalCount) * TOTAL_GREEN_MS);
        }

        // Enforce sensible min/max bounds to avoid extremely short or long greens
        const MIN_GREEN_MS = 3000;
        const MAX_GREEN_MS = 60000; // 1 minute cap per direction (testing)
        nsGreen = Math.min(MAX_GREEN_MS, Math.max(MIN_GREEN_MS, nsGreen));
        ewGreen = Math.min(MAX_GREEN_MS, Math.max(MIN_GREEN_MS, ewGreen));

        // Update phase durations while preserving sequence order
        updateDuration(TrafficPhase.ALL_RED, ALL_RED_MS);
        updateDuration(TrafficPhase.NS_YELLOW, YELLOW_MS);
        updateDuration(TrafficPhase.EW_YELLOW, YELLOW_MS);
        updateDuration(TrafficPhase.NS_GREEN, nsGreen);
        updateDuration(TrafficPhase.EW_GREEN, ewGreen);

        alert(`Durations updated based on counts N:${nCount}, S:${sCount}, E:${eCount}, W:${wCount}\n` +
              `NS green: ${(nsGreen/1000).toFixed(1)}s, EW green: ${(ewGreen/1000).toFixed(1)}s`);
      } catch (err) {
        console.error('Prediction error:', err);
        if (err instanceof TypeError && err.message === 'Failed to fetch') {
          alert('Network error: Could not reach backend server. Please ensure the backend is running on http://localhost:8000');
        } else {
          alert(`Network error: ${err.message}`);
        }
      }
    };

    return (
        <div className="w-96 bg-gray-900/50 backdrop-blur-sm border border-white/10 text-white p-6 rounded-2xl shadow-lg flex flex-col gap-6">
            <h2 className="text-2xl font-bold text-center border-b border-gray-600/50 pb-3">Traffic Controls</h2>
            
            <ControlSection title="Global Settings">
              <label htmlFor="sim_speed" className="block mb-1 text-sm">Simulation Speed ({simulationSpeed.toFixed(1)}x)</label>
              <input
                  id="sim_speed"
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={simulationSpeed}
                  onChange={(e) => setSimulationSpeed(parseFloat(e.target.value))}
                  className="w-full"
              />
            </ControlSection>

            <div>
                <label className="block mb-2 font-semibold text-center">Mode</label>
                <div className="flex bg-gray-700 rounded-lg p-1">
                    <button onClick={() => setMode('auto')} className={`flex-1 py-2 rounded-md transition-colors ${mode === 'auto' ? 'bg-blue-600 shadow-lg' : 'hover:bg-gray-600'}`}>Automatic</button>
                    <button onClick={() => setMode('manual')} className={`flex-1 py-2 rounded-md transition-colors ${mode === 'manual' ? 'bg-blue-600 shadow-lg' : 'hover:bg-gray-600'}`}>Manual</button>
                </div>
            </div>

            {mode === 'auto' ? (
                <ControlSection title="Automatic Phase Durations">
                    <div className="space-y-4">
                        <DurationSlider phase={TrafficPhase.NS_GREEN} />
                        <DurationSlider phase={TrafficPhase.NS_YELLOW} />
                        <DurationSlider phase={TrafficPhase.EW_GREEN} />
                        <DurationSlider phase={TrafficPhase.EW_YELLOW} />
                        <DurationSlider phase={TrafficPhase.ALL_RED} />
                    </div>
                </ControlSection>
            ) : (
                <ControlSection title="Manual Phase Control">
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => forcePhase(TrafficPhase.NS_GREEN)} className="py-2 bg-green-700 rounded-lg font-semibold transition-all hover:bg-green-600">NS Green</button>
                        <button onClick={() => forcePhase(TrafficPhase.EW_GREEN)} className="py-2 bg-green-700 rounded-lg font-semibold transition-all hover:bg-green-600">EW Green</button>
                        <button onClick={() => forcePhase(TrafficPhase.NS_YELLOW)} className="py-2 bg-yellow-600 rounded-lg font-semibold transition-all hover:bg-yellow-500">NS Yellow</button>
                        <button onClick={() => forcePhase(TrafficPhase.EW_YELLOW)} className="py-2 bg-yellow-600 rounded-lg font-semibold transition-all hover:bg-yellow-500">EW Yellow</button>
                        <button onClick={() => forcePhase(TrafficPhase.ALL_RED)} className="col-span-2 py-2 bg-red-700 rounded-lg font-semibold transition-all hover:bg-red-600">All Red (Stop)</button>
                    </div>
                </ControlSection>
            )}

            <ControlSection title="Spawn Car">
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => spawnCar('N')} className="py-2 bg-indigo-600 rounded-lg font-semibold transition-all hover:bg-indigo-500">North-bound</button>
                    <button onClick={() => spawnCar('S')} className="py-2 bg-indigo-600 rounded-lg font-semibold transition-all hover:bg-indigo-500">South-bound</button>
                    <button onClick={() => spawnCar('W')} className="py-2 bg-indigo-600 rounded-lg font-semibold transition-all hover:bg-indigo-500">West-bound</button>
                    <button onClick={() => spawnCar('E')} className="py-2 bg-indigo-600 rounded-lg font-semibold transition-all hover:bg-indigo-500">East-bound</button>
                </div>
            </ControlSection>
            
            <ControlSection title="Camera Feeds">
                <div className="grid grid-cols-2 gap-4">
                  <ImageInput key="N" direction="N" imageSrc={cameraFeeds['N']} onImageUpload={() => {}} imageFiles={imageFiles} setImageFiles={setImageFiles} setCameraFeeds={setCameraFeeds} />
                  <ImageInput key="S" direction="S" imageSrc={cameraFeeds['S']} onImageUpload={() => {}} imageFiles={imageFiles} setImageFiles={setImageFiles} setCameraFeeds={setCameraFeeds} />
                  <ImageInput key="E" direction="E" imageSrc={cameraFeeds['E']} onImageUpload={() => {}} imageFiles={imageFiles} setImageFiles={setImageFiles} setCameraFeeds={setCameraFeeds} />
                  <ImageInput key="W" direction="W" imageSrc={cameraFeeds['W']} onImageUpload={() => {}} imageFiles={imageFiles} setImageFiles={setImageFiles} setCameraFeeds={setCameraFeeds} />
                </div>
                <div className="mt-6 flex gap-2">
                  <button
                    className="flex-1 py-2 bg-green-700 rounded-lg font-semibold transition-all hover:bg-green-600"
                    onClick={handleTestConnection}
                  >
                    Test Connection
                  </button>
                  <button
                    className="flex-1 py-2 bg-blue-700 rounded-lg font-semibold transition-all hover:bg-blue-600"
                    onClick={handlePredict}
                  >
                    Predict
                  </button>
                </div>
              </ControlSection>
        </div>
    );
};


export default function App() {
  const [cars, setCars] = useState<Car[]>(INITIAL_CARS);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseConfigs, setPhaseConfigs] = useState<PhaseConfig[]>(PHASE_SEQUENCE);
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [cameraFeeds, setCameraFeeds] = useState<{ [key in Car['direction']]: string | null }>({
    N: null,
    S: null,
    E: null,
    W: null,
  });
  const [imageFiles, setImageFiles] = useState<{ [key in Car['direction']]: File | null }>({
    N: null,
    S: null,
    E: null,
    W: null,
  });
  const animationFrameId = useRef<number | null>(null);
  const nextId = useRef<number>(INITIAL_CARS.length > 0 ? Math.max(...INITIAL_CARS.map(c => c.id)) + 1 : 1);

  const currentPhaseConfig = phaseConfigs[phaseIndex];
  const currentPhase = currentPhaseConfig.phase;

  useEffect(() => {
    if (mode === 'manual') return;

    const phaseInterval = setTimeout(() => {
      setPhaseIndex((prevIndex) => (prevIndex + 1) % phaseConfigs.length);
    }, currentPhaseConfig.duration);

    return () => clearTimeout(phaseInterval);
  }, [phaseIndex, phaseConfigs, mode, currentPhaseConfig.duration]);
  
  const handleForcePhase = (phase: TrafficPhase) => {
    // Find the first occurrence of the desired phase in the sequence
    const newIndex = phaseConfigs.findIndex(p => p.phase === phase);
    if (newIndex !== -1) {
      setPhaseIndex(newIndex);
    }
  };

  const handleUpdateDuration = (phase: TrafficPhase, duration: number) => {
    setPhaseConfigs(prevConfigs => 
      prevConfigs.map(config => 
        config.phase === phase ? { ...config, duration } : config
      )
    );
  };
  
  const handleSpawnCar = (direction: Car['direction']) => {
    const newCar: Car = {
      id: nextId.current,
      color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
      size: { width: 90, height: 50 },
      direction,
      position: {x: 0, y: 0}, // Will be set below
      initialPosition: {x: 0, y: 0}, // Will be set below
      rotation: 0 // Will be set below
    };

    switch (direction) {
      case 'N':
        newCar.position = { x: SIMULATION_WIDTH / 2 + ROAD_WIDTH / 4, y: SIMULATION_HEIGHT + 100 };
        newCar.rotation = -90;
        break;
      case 'S':
        newCar.position = { x: SIMULATION_WIDTH / 2 - ROAD_WIDTH / 4, y: -100 };
        newCar.rotation = 90;
        break;
      case 'E':
        newCar.position = { x: -100, y: SIMULATION_HEIGHT / 2 + ROAD_WIDTH / 4 };
        newCar.rotation = 0;
        break;
      case 'W':
        newCar.position = { x: SIMULATION_WIDTH + 100, y: SIMULATION_HEIGHT / 2 - ROAD_WIDTH / 4 };
        newCar.rotation = 180;
        break;
    }
    newCar.initialPosition = {...newCar.position};

    setCars(prev => [...prev, newCar]);
    nextId.current += 1;
  };

  const handleImageUpload = (direction: Car['direction'], file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setCameraFeeds(prevFeeds => ({
        ...prevFeeds,
        [direction]: result,
      }));
    };
    reader.readAsDataURL(file);
    setImageFiles(prev => ({ ...prev, [direction]: file }));
  };

  const moveCars = useCallback(() => {
    setCars(prevCars => {
      const getCarBoundingBox = (car: Car, position: { x: number; y: number }) => {
        const width = car.direction === 'N' || car.direction === 'S' ? car.size.height : car.size.width;
        const height = car.direction === 'N' || car.direction === 'S' ? car.size.width : car.size.height;
        return {
          x1: position.x - width / 2,
          y1: position.y - height / 2,
          x2: position.x + width / 2,
          y2: position.y + height / 2,
        };
      };
  
      const doBoxesOverlap = (boxA, boxB) => {
        return !(boxA.x2 < boxB.x1 || boxA.x1 > boxB.x2 || boxA.y2 < boxB.y1 || boxA.y1 > boxB.y2);
      };
  
      return prevCars.map(car => {
        const speed = 2 * simulationSpeed;
  
        // 1. Determine if car should stop for the traffic light
        const stopLineN = SIMULATION_HEIGHT / 2 + ROAD_WIDTH / 2;
        const stopLineS = SIMULATION_HEIGHT / 2 - ROAD_WIDTH / 2;
        const stopLineW = SIMULATION_WIDTH / 2 + ROAD_WIDTH / 2;
        const stopLineE = SIMULATION_WIDTH / 2 - ROAD_WIDTH / 2;
  
        let canGoPastLight = false;
        if ((car.direction === 'N' || car.direction === 'S') && (currentPhase === TrafficPhase.NS_GREEN || currentPhase === TrafficPhase.NS_YELLOW)) {
          canGoPastLight = true;
        } else if ((car.direction === 'W' || car.direction === 'E') && (currentPhase === TrafficPhase.EW_GREEN || currentPhase === TrafficPhase.EW_YELLOW)) {
          canGoPastLight = true;
        }
  
        let isApproachingStopLine = false;
        switch (car.direction) {
          case 'N': isApproachingStopLine = car.position.y > stopLineN && car.position.y - speed <= stopLineN + car.size.width / 2; break;
          case 'S': isApproachingStopLine = car.position.y < stopLineS && car.position.y + speed >= stopLineS - car.size.width / 2; break;
          case 'W': isApproachingStopLine = car.position.x > stopLineW && car.position.x - speed <= stopLineW + car.size.width / 2; break;
          case 'E': isApproachingStopLine = car.position.x < stopLineE && car.position.x + speed >= stopLineE - car.size.width / 2; break;
        }
  
        if (!canGoPastLight && isApproachingStopLine) {
          return car; // Stop for light
        }
  
        // 2. Determine proposed next position
        let proposedPos = { ...car.position };
        switch (car.direction) {
          case 'N': proposedPos.y -= speed; break;
          case 'S': proposedPos.y += speed; break;
          case 'W': proposedPos.x -= speed; break;
          case 'E': proposedPos.x += speed; break;
        }
  
        // 3. Check for imminent collision at proposed position
        let collisionImminent = false;
        const proposedBox = getCarBoundingBox(car, proposedPos);
        
        for (const otherCar of prevCars) {
          if (car.id === otherCar.id) continue;
          
          const otherCarBox = getCarBoundingBox(otherCar, otherCar.position);
          
          if (doBoxesOverlap(proposedBox, otherCarBox)) {
            let isInFront = false;
            switch(car.direction) {
              case 'N': if (otherCar.position.y < car.position.y) isInFront = true; break;
              case 'S': if (otherCar.position.y > car.position.y) isInFront = true; break;
              case 'W': if (otherCar.position.x < car.position.x) isInFront = true; break;
              case 'E': if (otherCar.position.x > car.position.x) isInFront = true; break;
            }
  
            if (isInFront) {
              collisionImminent = true;
              break;
            }
          }
        }
  
        if (collisionImminent) {
          return car; // Stop for other car
        }
        
        // 4. If no stops, update position and check for off-screen respawn
        let newPos = proposedPos;
        let isOffScreen = false;
        if (car.direction === 'N' && newPos.y < -car.size.width) isOffScreen = true;
        else if (car.direction === 'S' && newPos.y > SIMULATION_HEIGHT + car.size.width) isOffScreen = true;
        else if (car.direction === 'W' && newPos.x < -car.size.width) isOffScreen = true;
        else if (car.direction === 'E' && newPos.x > SIMULATION_WIDTH + car.size.width) isOffScreen = true;
  
        if (isOffScreen) {
          const newCar = {
            ...car,
            id: nextId.current,
            position: { ...car.initialPosition },
          };
          nextId.current += 1;
          return newCar;
        }
  
        return { ...car, position: newPos };
      });
    });
  }, [currentPhase, simulationSpeed]);

  useEffect(() => {
    const animate = () => {
      moveCars();
      animationFrameId.current = requestAnimationFrame(animate);
    };

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [moveCars]);

  return (
    <div className="flex justify-center items-start min-h-screen bg-gray-950 p-4 lg:p-8 gap-8">
      <div
        className="relative overflow-hidden rounded-2xl shadow-2xl bg-green-700"
        style={{ width: `${SIMULATION_WIDTH}px`, height: `${SIMULATION_HEIGHT}px` }}
      >
        <Intersection />
        <TrafficLight phase={currentPhase} />
        {cars.map(car => (
          <CarComponent key={car.id} car={car} />
        ))}
        <PhaseDisplay phase={currentPhase} duration={currentPhaseConfig.duration} mode={mode} />
      </div>
      <ControlsPanel
        mode={mode}
        setMode={setMode}
        forcePhase={handleForcePhase}
        phaseConfigs={phaseConfigs}
        updateDuration={handleUpdateDuration}
        simulationSpeed={simulationSpeed}
        setSimulationSpeed={setSimulationSpeed}
        spawnCar={handleSpawnCar}
        cameraFeeds={cameraFeeds}
        imageFiles={imageFiles}
        setImageFiles={setImageFiles}
        setCameraFeeds={setCameraFeeds}
        onImageUpload={handleImageUpload}
      />
    </div>
  );
}
//       moveCars();
//       animationFrameId.current = requestAnimationFrame(animate);
//     };

//     animationFrameId.current = requestAnimationFrame(animate);

//     return () => {
//       if (animationFrameId.current) {
//         cancelAnimationFrame(animationFrameId.current);
//       }
//     };
//   }, [moveCars]);

//   return (
//     <div className="flex justify-center items-start min-h-screen bg-gray-950 p-4 lg:p-8 gap-8">
//       <div
//         className="relative overflow-hidden rounded-2xl shadow-2xl bg-green-700"
//         style={{ width: `${SIMULATION_WIDTH}px`, height: `${SIMULATION_HEIGHT}px` }}
//       >
//         <Intersection />
//         <TrafficLight phase={currentPhase} />
//         {cars.map(car => (
//           <CarComponent key={car.id} car={car} />
//         ))}
//         <PhaseDisplay phase={currentPhase} duration={currentPhaseConfig.duration} mode={mode} />
//       </div>
//       <ControlsPanel
//         mode={mode}
//         setMode={setMode}
//         forcePhase={handleForcePhase}
//         phaseConfigs={phaseConfigs}
//         updateDuration={handleUpdateDuration}
//         simulationSpeed={simulationSpeed}
//         setSimulationSpeed={setSimulationSpeed}
//         spawnCar={handleSpawnCar}
//         cameraFeeds={cameraFeeds}
//         onImageUpload={handleImageUpload}
//         imageFiles={imageFiles}
//         setImageFiles={setImageFiles}
//       />
//     </div>
//   );
// }
