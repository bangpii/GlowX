import React, { useEffect, useRef, useState } from "react";
import Menu from "./Menu";
import WarnaMata from "./WarnaMata";
import WarnaBlush from "./WarnaBlush";
import WarnaKulit from "./WarnaKulit";
import Eyeshadow from "./Eyeshadow";
import Blush from "./Blush";
import Lipstick from "./Lipstick";
import WarnaLipstick from './WarnaLipstick';
import MenuFilter from "./MenuFilter";
import { FaceMesh } from "@mediapipe/face_mesh";
import { Camera } from "@mediapipe/camera_utils";

const Hero = () => {
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [eyeColor, setEyeColor] = useState(null);
  const [blushColor, setBlushColor] = useState(null);
  const [skinToneIntensity, setSkinToneIntensity] = useState(50);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [lipstickColor, setLipstickColor] = useState(null);
  const [filteredPhoto, setFilteredPhoto] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(true); // State baru untuk kontrol visibilitas menu
  
  const videoRef = useRef(null);
  const canvasDisplayRef = useRef(null);
  const streamRef = useRef(null);
  const landmarksRef = useRef(null);
  const faceMeshRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    let camera = null;
    const faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMeshRef.current = faceMesh;

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((results) => {
      if (!isCameraActive) return;
      
      const displayCanvas = canvasDisplayRef.current;
      const displayCtx = displayCanvas.getContext("2d");
      
      // Clear canvas completely
      displayCtx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);

      // Apply brightness/contrast filter to video based on intensity
      displayCtx.filter = `brightness(${100 + (skinToneIntensity - 50)}%) contrast(${100 + (skinToneIntensity - 50) * 0.5}%)`;

      // Draw original video first
      if (videoRef.current) {
        displayCtx.drawImage(videoRef.current, 0, 0, displayCanvas.width, displayCanvas.height);
      }

      // Reset filter for makeup effects
      displayCtx.filter = "none";

      // Save landmarks for other components
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        landmarksRef.current = results.multiFaceLandmarks[0];
      }

      // Apply makeup effects
      if (results.multiFaceLandmarks) {
        for (const landmarks of results.multiFaceLandmarks) {
          const ctxW = displayCanvas.width;
          const ctxH = displayCanvas.height;
          
          if (eyeColor) {
            Eyeshadow({ landmarks, eyeColor, ctxW, ctxH, ctx: displayCtx });
          }
          
          if (blushColor) {
            Blush({ landmarks, blushColor, ctxW, ctxH, ctx: displayCtx });
          }

          if (lipstickColor && landmarks) {
            Lipstick({ 
              landmarks, 
              lipstickColor, 
              intensity: 0.8,
              ctxW, 
              ctxH, 
              ctx: displayCtx 
            });
          }
        }
      }
    });

    const initWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 480, height: 360 } 
        });
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        
        camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (isCameraActive) {
              await faceMesh.send({ image: videoRef.current });
            }
          },
          width: 480,
          height: 360,
        });
        cameraRef.current = camera;
        camera.start();
      } catch (error) {
        console.error("Error accessing webcam:", error);
      }
    };

    if (isCameraActive) {
      initWebcam();
    }

    return () => {
      if (camera) camera.stop();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [eyeColor, blushColor, lipstickColor, skinToneIntensity, isCameraActive]);

  const takePhoto = () => {
    setIsCameraActive(false);
    setIsMenuVisible(false); // Sembunyikan menu ketika ambil foto
    
    const displayCanvas = canvasDisplayRef.current;
    const photoData = displayCanvas.toDataURL('image/png');
    setPhotoPreview(photoData);
    setFilteredPhoto(photoData);
    
    // Stop camera to save resources
    if (cameraRef.current) {
      cameraRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const handleFilterSelect = (filteredImageData) => {
    console.log("Filter selected, new image data received:", filteredImageData ? "Yes" : "No");
    setFilteredPhoto(filteredImageData);
  };

  const savePhoto = () => {
    const photoToSave = filteredPhoto || photoPreview;
    if (photoToSave) {
      const link = document.createElement('a');
      link.download = 'professional-makeup-photo.png';
      link.href = photoToSave;
      link.click();
    }
  };

  const cancelPhoto = () => {
    setPhotoPreview(null);
    setFilteredPhoto(null);
    setIsCameraActive(true);
    setIsMenuVisible(true); // Tampilkan kembali menu ketika batal
    
    // Restart camera
    if (videoRef.current && !videoRef.current.srcObject) {
      initWebcam();
    }
  };

  const initWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 480, height: 360 } 
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      
      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (faceMeshRef.current) {
            await faceMeshRef.current.send({ image: videoRef.current });
          }
        },
        width: 480,
        height: 360,
      });
      cameraRef.current = camera;
      camera.start();
    } catch (error) {
      console.error("Error accessing webcam:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center relative space-y-6">
      <div className="relative flex items-center justify-center">
        {/* Color Picker Sidebar */}
        <div
          className="absolute left-[-80px] md:left-[-100px] top-1/2 transform -translate-y-1/2"
          style={{ display: (selectedMenu && isMenuVisible) ? "block" : "none" }} // Tambahkan kondisi isMenuVisible
        >
          {selectedMenu === "Eyeshadow" && (
            <WarnaMata onSelectColor={setEyeColor} />
          )}
          {selectedMenu === "Blush" && (
            <WarnaBlush onSelectColor={setBlushColor} />
          )}
          {selectedMenu === "Lipstick" && (
            <WarnaLipstick onSelectColor={setLipstickColor} />
          )}
          {selectedMenu === "SkinTone" && (
            <WarnaKulit 
              onSelectColor={() => {}} // Tetap ada tapi tidak digunakan
            />
          )}
        </div>

        {/* Main Camera/Preview Container */}
        <div className="relative rounded-2xl overflow-hidden border-4 border-[#FF69B4] shadow-[0_0_10px_#FF69B4]">
          {photoPreview ? (
            <div className="relative">
              <img 
                src={filteredPhoto || photoPreview} 
                alt="Preview Foto"
                className="w-[320px] h-[240px] md:w-[480px] md:h-[360px] object-cover"
              />
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-[320px] h-[240px] md:w-[480px] md:h-[360px] object-cover"
              />
              <canvas
                ref={canvasDisplayRef}
                width="480"
                height="360"
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
            </div>
          )}
        </div>

        {/* Menu Sidebar */}
        {isMenuVisible && ( // Hanya tampilkan menu jika isMenuVisible true
          <div className="absolute right-[-80px] md:right-[-100px] top-1/2 transform -translate-y-1/2">
            <Menu onSelect={setSelectedMenu} />
          </div>
        )}
      </div>

      {/* Skin Tone Intensity Control */}
      {selectedMenu === "SkinTone" && !photoPreview && isMenuVisible && ( // Tambahkan kondisi isMenuVisible
        <div className="absolute bottom-20 md:bottom-24 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-lg w-[85%] max-w-[400px] flex flex-col items-center space-y-3 z-10">
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-gray-500">Gelap</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={skinToneIntensity}
              onChange={(e) => setSkinToneIntensity(parseInt(e.target.value))}
              className="w-[70%] accent-purple-500"
            />
            <span className="text-xs text-gray-500">Terang</span>
          </div>
        </div>
      )}

      {/* Action Buttons and Filter Section */}
      {photoPreview ? (
        <div className="flex flex-col items-center space-y-4 w-full">
          {/* MenuFilter Section */}
          <div className="w-full max-w-2xl">
            <MenuFilter 
              photoPreview={photoPreview} 
              onFilterSelect={handleFilterSelect}
            />
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-4 mt-4">
            <button 
              onClick={cancelPhoto}
              className="cursor-pointer px-8 py-3 bg-white hover:bg-gray-100 text-black font-semibold rounded-full transition-all duration-300 hover:scale-105 shadow-lg border border-gray-300"
            >
              Batal
            </button>
            <button 
              onClick={savePhoto}
              className="cursor-pointer px-8 py-3 bg-gradient-to-b from-purple-500 to-pink-500 text-white font-semibold rounded-full transition-all duration-300 hover:scale-105 shadow-lg"
            >
              Simpan
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={takePhoto}
          className="mt-2 px-8 py-3 bg-white hover:bg-[f85c2#f] text-black font-semibold rounded-full transition-all duration-300 hover:scale-105 shadow-lg border-2 border-pink-300"
        >
          📸 Ambil Foto
        </button>
      )}
    </div>
  );
};

export default Hero;