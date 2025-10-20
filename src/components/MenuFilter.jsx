import React, { useState, useEffect, useCallback } from "react";

const MenuFilter = ({ photoPreview, onFilterSelect }) => {
  const [recommendedFilters, setRecommendedFilters] = useState(["default"]);
  const [_isAnalyzing, setIsAnalyzing] = useState(false); // Tambahkan underscore untuk unused var
  const [currentFilter, setCurrentFilter] = useState("default");

  const filters = [
    { id: "default", img: "/default.png", label: "Original" },
    { id: "goldenhour", img: "/sun.png", label: "Golden Hour" },
    { id: "tropical", img: "/summer.png", label: "Tropical" },
    { id: "pastel", img: "/soft.png", label: "Pastel Dream" },
    { id: "arctic", img: "/cold.png", label: "Arctic" },
    { id: "ethereal", img: "/biuty.png", label: "Ethereal" },
  ];

  // Fungsi untuk menganalisis warna kulit dari foto
  const analyzeSkinTone = (imageSrc) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = imageSrc;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        
        ctx.drawImage(img, 0, 0);
        
        // Area sampling untuk kulit (pipi, dahi, dagu)
        const sampleAreas = [
          { x: img.width * 0.3, y: img.height * 0.4, radius: 10 }, // pipi kiri
          { x: img.width * 0.7, y: img.height * 0.4, radius: 10 }, // pipi kanan
          { x: img.width * 0.5, y: img.height * 0.3, radius: 8 },  // dahi
          { x: img.width * 0.5, y: img.height * 0.7, radius: 6 }   // dagu
        ];
        
        let totalR = 0, totalG = 0, totalB = 0;
        let sampleCount = 0;
        
        sampleAreas.forEach(area => {
          const imageData = ctx.getImageData(
            area.x - area.radius, 
            area.y - area.radius, 
            area.radius * 2, 
            area.radius * 2
          );
          
          const data = imageData.data;
          let areaR = 0, areaG = 0, areaB = 0;
          let areaCount = 0;
          
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Filter untuk warna kulit (range umum warna kulit manusia)
            if (r > 100 && g > 50 && b > 0 && r < 250 && g < 230 && b < 200) {
              areaR += r;
              areaG += g;
              areaB += b;
              areaCount++;
            }
          }
          
          if (areaCount > 0) {
            totalR += areaR / areaCount;
            totalG += areaG / areaCount;
            totalB += areaB / areaCount;
            sampleCount++;
          }
        });
        
        if (sampleCount > 0) {
          const avgColor = {
            r: totalR / sampleCount,
            g: totalG / sampleCount,
            b: totalB / sampleCount
          };
          
          resolve(avgColor);
        } else {
          resolve({ r: 180, g: 150, b: 120 }); // default skin tone
        }
      };
    });
  };

  // Fungsi untuk merekomendasikan filter berdasarkan warna kulit + default
  const recommendFilters = (avgColor) => {
    const { r, g, b } = avgColor;
    
    // Logika rekomendasi berdasarkan warna kulit
    if (r > 200 && g > 180 && b > 160) {
      // Kulit sangat terang - rekomendasi filter yang memperkuat warna
      return ["default", "arctic", "pastel", "ethereal"];
    } else if (r > 180 && g > 150 && b > 120) {
      // Kulit terang - rekomendasi filter soft dan natural
      return ["default", "pastel", "tropical", "arctic"];
    } else if (r > 160 && g > 120 && b > 80) {
      // Kulit medium - rekomendasi filter vibrant
      return ["default", "tropical", "ethereal", "goldenhour"];
    } else if (r > 140 && g > 100 && b > 60) {
      // Kulit sawo matang - rekomendasi filter yang mencerahkan
      return ["default", "ethereal", "goldenhour", "tropical"];
    } else if (r > 120 && g > 80 && b > 40) {
      // Kulit gelap medium - rekomendasi filter kontras tinggi
      return ["default", "arctic", "ethereal", "goldenhour"];
    } else {
      // Kulit sangat gelap - rekomendasi filter yang mencerahkan
      return ["default", "goldenhour", "ethereal", "tropical"];
    }
  };

  // Fungsi untuk menerapkan filter menggunakan Canvas 2D API dengan efek AESTHETIC
  const applyFilterWithCanvas = (filterId, imageSrc) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = imageSrc;
      
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw original image first
        ctx.drawImage(img, 0, 0);
        
        // Apply filters based on selection
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        switch(filterId) {
          case "goldenhour":
            // GOLDEN HOUR - Efek sunset yang warm dan romantic
            for (let i = 0; i < data.length; i += 4) {
              // Warm orange-gold tones
              data[i] = Math.min(255, data[i] * 1.3 + 10);     // R - warm increase
              data[i + 1] = Math.min(255, data[i + 1] * 1.2 + 5); // G - golden tone
              data[i + 2] = Math.min(255, data[i + 2] * 0.9);     // B - reduce for warmth
              
              // Soft glow effect
              const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = Math.min(255, data[i] * 0.8 + brightness * 0.3);
              data[i + 1] = Math.min(255, data[i + 1] * 0.8 + brightness * 0.4);
              data[i + 2] = Math.min(255, data[i + 2] * 0.9 + brightness * 0.2);
              
              // Add golden haze
              data[i] = Math.min(255, data[i] + 8);
              data[i + 1] = Math.min(255, data[i + 1] + 12);
            }
            break;
            
          case "tropical":
            // TROPICAL - Efek vibrant seperti pantai tropis
            for (let i = 0; i < data.length; i += 4) {
              // Boost blues and greens dramatically
              data[i] = Math.min(255, data[i] * 1.15);     // R
              data[i + 1] = Math.min(255, data[i + 1] * 1.4);  // G - tropical green boost
              data[i + 2] = Math.min(255, data[i + 2] * 1.25); // B - ocean blue boost
              
              // High saturation with tropical vibe
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = Math.min(255, avg + (data[i] - avg) * 1.6);
              data[i + 1] = Math.min(255, avg + (data[i + 1] - avg) * 1.8);
              data[i + 2] = Math.min(255, avg + (data[i + 2] - avg) * 1.7);
              
              // Bright tropical sunlight
              data[i] = Math.min(255, data[i] + 15);
              data[i + 1] = Math.min(255, data[i + 1] + 20);
              data[i + 2] = Math.min(255, data[i + 2] + 10);
            }
            break;
            
          case "pastel":
            // PASTEL DREAM - Efek soft pastel aesthetic
            for (let i = 0; i < data.length; i += 4) {
              // Soft pastel tones
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = avg * 0.6 + data[i] * 0.4 + 20;  // Soft pinkish
              data[i + 1] = avg * 0.7 + data[i + 1] * 0.3 + 15; // Soft mint
              data[i + 2] = avg * 0.8 + data[i + 2] * 0.2 + 25; // Soft lavender
              
              // Low contrast dreamy effect
              data[i] = Math.min(255, (data[i] - 128) * 0.4 + 160);
              data[i + 1] = Math.min(255, (data[i + 1] - 128) * 0.4 + 160);
              data[i + 2] = Math.min(255, (data[i + 2] - 128) * 0.4 + 160);
              
              // Brighten for dreamy look
              data[i] = Math.min(255, data[i] * 1.15);
              data[i + 1] = Math.min(255, data[i + 1] * 1.15);
              data[i + 2] = Math.min(255, data[i + 2] * 1.15);
            }
            break;
            
          case "arctic":
            // ARCTIC - Efek cool tone yang crisp dan clean
            for (let i = 0; i < data.length; i += 4) {
              // Cool blue-white tones
              data[i] = Math.min(255, data[i] * 0.7 + 5);      // R - reduce warmth
              data[i + 1] = Math.min(255, data[i + 1] * 0.85 + 10); // G - slight cool
              data[i + 2] = Math.min(255, data[i + 2] * 1.3 + 15);  // B - boost blue
              
              // High contrast for crisp look
              data[i] = Math.min(255, (data[i] - 128) * 1.3 + 128);
              data[i + 1] = Math.min(255, (data[i + 1] - 128) * 1.3 + 128);
              data[i + 2] = Math.min(255, (data[i + 2] - 128) * 1.3 + 128);
              
              // Brighten for snowy effect
              data[i] = Math.min(255, data[i] * 1.1);
              data[i + 1] = Math.min(255, data[i + 1] * 1.15);
              data[i + 2] = Math.min(255, data[i + 2] * 1.2);
              
              // Add icy blue tint
              data[i + 2] = Math.min(255, data[i + 2] + 20);
            }
            break;
            
          case "ethereal":
            // ETHEREAL - Efek magical glow dan soft focus
            for (let i = 0; i < data.length; i += 4) {
              // Magical glow tones
              data[i] = Math.min(255, data[i] * 1.25 + 8);    // R - soft pink glow
              data[i + 1] = Math.min(255, data[i + 1] * 1.2 + 5); // G - soft gold
              data[i + 2] = Math.min(255, data[i + 2] * 1.35 + 12); // B - soft purple
              
              // Soft focus effect (simple blur)
              if (i > 8 && i < data.length - 12) {
                const avgR = (data[i-8] + data[i-4] + data[i] + data[i+4] + data[i+8]) / 5;
                const avgG = (data[i-7] + data[i-3] + data[i+1] + data[i+5] + data[i+9]) / 5;
                const avgB = (data[i-6] + data[i-2] + data[i+2] + data[i+6] + data[i+10]) / 5;
                data[i] = avgR * 0.6 + data[i] * 0.4;
                data[i + 1] = avgG * 0.6 + data[i + 1] * 0.4;
                data[i + 2] = avgB * 0.6 + data[i + 2] * 0.4;
              }
              
              // Reduce saturation for dreamy look
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = avg * 0.3 + data[i] * 0.7;
              data[i + 1] = avg * 0.3 + data[i + 1] * 0.7;
              data[i + 2] = avg * 0.3 + data[i + 2] * 0.7;
              
              // Add magical brightness
              data[i] = Math.min(255, data[i] + 25);
              data[i + 1] = Math.min(255, data[i + 1] + 20);
              data[i + 2] = Math.min(255, data[i + 2] + 30);
            }
            break;
            
          default: // default - no filter, return original
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
            return;
        }
        
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
    });
  };

  // Fungsi untuk menerapkan filter dengan CamanJS yang benar
  const applyFilterWithCaman = (filterId, imageSrc) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = imageSrc;
      
      img.onload = function() {
        // Buat canvas temporary
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        tempCtx.drawImage(img, 0, 0);
        
        // Gunakan CamanJS pada canvas temporary
        window.Caman(tempCanvas, function() {
          this.revert();
          
          switch(filterId) {
            case "goldenhour":
              this.brightness(10).contrast(5).saturation(15).vibrance(20).exposure(5);
              break;
            case "tropical":
              this.brightness(15).saturation(35).contrast(10).vibrance(25).exposure(8);
              break;
            case "pastel":
              this.brightness(20).contrast(-20).saturation(-30).vibrance(15).exposure(10);
              break;
            case "arctic":
              this.brightness(15).contrast(20).saturation(-15).vibrance(10).exposure(5);
              break;
            case "ethereal":
              this.brightness(25).contrast(-10).saturation(10).vibrance(30).exposure(15);
              break;
            default:
              this.revert();
              break;
          }
          
          this.render(function() {
            resolve(this.toBase64());
          });
        });
      };
    });
  };

  // Fungsi untuk menerapkan filter
  const applyFilter = useCallback(async (filterId) => {
    if (!photoPreview) {
      return;
    }

    setCurrentFilter(filterId);

    try {
      let filteredImage;
      
      // Coba gunakan CamanJS jika tersedia
      if (window.Caman && typeof window.Caman === 'function') {
        filteredImage = await applyFilterWithCaman(filterId, photoPreview);
      } else {
        // Fallback ke Canvas 2D API
        filteredImage = await applyFilterWithCanvas(filterId, photoPreview);
      }
      
      if (onFilterSelect && filteredImage) {
        onFilterSelect(filteredImage);
      }
    } catch {
      // Fallback: gunakan Canvas 2D API
      try {
        const fallbackImage = await applyFilterWithCanvas(filterId, photoPreview);
        if (onFilterSelect && fallbackImage) {
          onFilterSelect(fallbackImage);
        }
      } catch {
        // Ultimate fallback: gunakan photo original
        if (onFilterSelect) {
          onFilterSelect(photoPreview);
        }
      }
    }
  }, [photoPreview, onFilterSelect]);

  // Efek untuk menganalisis foto ketika photoPreview berubah
  useEffect(() => {
    const analyzePhoto = async () => {
      if (photoPreview) {
        setIsAnalyzing(true);
        
        try {
          const avgColor = await analyzeSkinTone(photoPreview);
          const recommended = recommendFilters(avgColor);
          setRecommendedFilters(recommended);
          
          // Hanya terapkan default jika belum ada filter yang dipilih
          if (currentFilter === "default") {
            applyFilter("default");
          }
        } catch {
          // Hanya terapkan default jika belum ada filter yang dipilih
          if (currentFilter === "default") {
            applyFilter("default");
          }
        } finally {
          setIsAnalyzing(false);
        }
      }
    };

    analyzePhoto();
  }, [photoPreview, currentFilter, applyFilter]); // Tambahkan dependencies yang diperlukan

  // Filter yang akan ditampilkan (hanya recommended + default)
  const visibleFilters = filters.filter(filter => 
    recommendedFilters.includes(filter.id)
  );

  return (
    <div className="flex flex-col items-center">
      {/* Daftar Filter - Langsung muncul tanpa loading text */}
      <div className="flex flex-wrap justify-center items-center gap-4 md:gap-5">
        {visibleFilters.map((filter, index) => (
          <div
            key={index}
            className={`flex flex-col items-center cursor-pointer transition-all duration-300 hover:scale-110 group ${
              currentFilter === filter.id 
                ? 'ring-3 ring-white ring-opacity-80 rounded-xl p-1 bg-gradient-to-br from-purple-600 to-pink-600' 
                : 'hover:ring-2 hover:ring-white hover:ring-opacity-50 rounded-xl'
            }`}
            onClick={() => applyFilter(filter.id)}
          >
            <div className="relative">
              <div className="w-18 h-18 md:w-22 md:h-22 rounded-xl border-2 border-white overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300">
                <img
                  src={filter.img}
                  alt={filter.label}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              {filter.id !== "default" && (
                <div className="absolute -top-2 -right-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
                  <span className="text-xs text-white font-bold">AI</span>
                </div>
              )}
            </div>
            <span className={`text-xs mt-2 font-semibold px-2 py-1 rounded-full ${
              currentFilter === filter.id
                ? 'text-black bg-white'
                : 'text-white bg-black/40 backdrop-blur-sm'
            }`}>
              {filter.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuFilter;