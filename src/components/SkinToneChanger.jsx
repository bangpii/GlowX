import React, { useEffect, useRef, useCallback } from 'react';
import * as bodyPix from '@tensorflow-models/body-pix';
import * as tf from '@tensorflow/tfjs';

const SkinToneChanger = ({ videoRef, canvasRef, skinToneColor, intensity = 0.7 }) => {
  const netRef = useRef(null);
  const isProcessingRef = useRef(false);
  const animationFrameRef = useRef(null);

  // Color space conversion utilities
  const rgbToHsv = useCallback((r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let hue = 0;
    const saturation = max === 0 ? 0 : (max - min) / max;
    const value = max;

    const delta = max - min;
    if (delta !== 0) {
      switch (max) {
        case r: hue = (g - b) / delta + (g < b ? 6 : 0); break;
        case g: hue = (b - r) / delta + 2; break;
        case b: hue = (r - g) / delta + 4; break;
        default: break;
      }
      hue /= 6;
    }

    return [hue * 360, saturation, value];
  }, []);

  const hsvToRgb = useCallback((h, s, v) => {
    h /= 360;
    let red, green, blue;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
      case 0: red = v; green = t; blue = p; break;
      case 1: red = q; green = v; blue = p; break;
      case 2: red = p; green = v; blue = t; break;
      case 3: red = p; green = q; blue = v; break;
      case 4: red = t; green = p; blue = v; break;
      case 5: red = v; green = p; blue = q; break;
      default: red = v; green = p; blue = q; break;
    }

    return [
      Math.round(red * 255),
      Math.round(green * 255),
      Math.round(blue * 255)
    ];
  }, []);

  const hexToRgb = useCallback((hex) => {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return { r, g, b };
  }, []);

  // Improved skin tone detection algorithm
  const isSkinTone = useCallback((r, g, b) => {
    if (r + g + b === 0) return false;

    // Convert to normalized RGB
    const sum = r + g + b;
    const rNorm = r / sum;
    const gNorm = g / sum;

    // HSV values for better detection
    const [h, s, v] = rgbToHsv(r, g, b);

    // Extended skin tone detection rules
    const rule1 = r > 60 && g > 30 && b > 20; // Basic RGB range
    const rule2 = Math.max(r, g, b) - Math.min(r, g, b) > 10; // Sufficient color difference
    const rule3 = r > g && r > b; // Red dominant
    
    // HSV-based rules
    const rule5 = h >= 0 && h <= 50; // Hue range for skin tones (red to yellow)
    const rule6 = s >= 0.1 && s <= 0.8; // Saturation range for natural skin
    const rule7 = v >= 0.2 && v <= 0.95; // Value range for skin tones
    
    // Normalized RGB rules
    const rule8 = rNorm >= 0.30 && rNorm <= 0.55;
    const rule9 = gNorm >= 0.25 && gNorm <= 0.45;

    // Combine rules with different weights
    const basicRules = rule1 && rule2 && rule3;
    const hsvRules = rule5 && rule6 && rule7;
    const normalizedRules = rule8 && rule9;

    return basicRules || (hsvRules && normalizedRules);
  }, [rgbToHsv]);

  // Improved blending ratio calculation with skin characteristics
  const calculateAdvancedBlendRatio = useCallback((r, g, b, baseIntensity, targetRgb, skinCharacteristics = null) => {
    const [hOrig, sOrig, vOrig] = rgbToHsv(r, g, b);
    const [hTarget] = rgbToHsv(targetRgb.r, targetRgb.g, targetRgb.b);
    
    let ratio = baseIntensity;
    
    // Use skin characteristics for more natural blending if available
    if (skinCharacteristics) {
      const hDiff = Math.abs(hOrig - skinCharacteristics.avgH) / 360;
      const sDiff = Math.abs(sOrig - skinCharacteristics.avgS);
      const vDiff = Math.abs(vOrig - skinCharacteristics.avgV);
      
      // Adjust ratio based on similarity to average skin tone
      const similarity = 1 - Math.sqrt(hDiff * hDiff + sDiff * sDiff + vDiff * vDiff) / Math.sqrt(3);
      ratio *= (0.5 + similarity * 0.5); // More effect on typical skin tones
    }
    
    // Calculate color similarity - less effect on similar colors
    const colorDiff = Math.abs(hOrig - hTarget) / 360;
    if (colorDiff < 0.1) {
      ratio *= 0.6; // Reduce effect for similar colors
    }
    
    // Adjust based on intensity level with smoother transition
    if (baseIntensity <= 0.5) {
      // Untuk intensitas rendah: efek lebih natural dan subtle
      ratio *= 0.7 + (baseIntensity * 0.6); // 0.7 to 1.0
    } else {
      // Untuk intensitas tinggi: efek lebih kuat
      ratio *= 0.8 + ((baseIntensity - 0.5) * 0.8); // 0.8 to 1.6
    }
    
    // Adjust based on brightness - preserve highlights and shadows
    if (vOrig > 0.85) {
      ratio *= 0.4; // Very bright areas (highlights)
    } else if (vOrig > 0.7) {
      ratio *= 0.7; // Bright areas
    } else if (vOrig < 0.2) {
      ratio *= 0.3; // Very dark areas (shadows)
    } else if (vOrig < 0.4) {
      ratio *= 0.6; // Dark areas
    }
    
    // Adjust based on saturation
    if (sOrig < 0.15) {
      ratio *= 0.8; // Less effect on desaturated areas
    } else if (sOrig > 0.6) {
      ratio *= 1.2; // More effect on highly saturated areas
    }
    
    return Math.max(0.05, Math.min(1.0, ratio));
  }, [rgbToHsv]);

  // Advanced skin tone transformation with better color preservation
  const transformSkinTone = useCallback((originalRgb, targetRgb, ratio, skinCharacteristics = null) => {
    const [hOrig, sOrig, vOrig] = rgbToHsv(...originalRgb);
    const [hTarget, sTarget, vTarget] = rgbToHsv(targetRgb.r, targetRgb.g, targetRgb.b);
    
    // Use skin characteristics for more natural transformation
    let hNew, sNew, vNew;
    
    if (skinCharacteristics) {
      // Smart blending that considers original skin characteristics
      const hAdjust = skinCharacteristics.avgH > 20 ? 0.7 : 0.8; // Adjust based on original skin warmth
      const sAdjust = skinCharacteristics.avgS > 0.4 ? 0.4 : 0.6; // Adjust based on original saturation
      
      hNew = hOrig * (1 - ratio * hAdjust) + hTarget * (ratio * hAdjust);
      sNew = sOrig * (1 - ratio * sAdjust) + sTarget * (ratio * sAdjust);
      vNew = vOrig * (1 - ratio * 0.3) + vTarget * (ratio * 0.3);
    } else {
      // Default blending
      hNew = hOrig * (1 - ratio * 0.8) + hTarget * (ratio * 0.8);
      sNew = sOrig * (1 - ratio * 0.5) + sTarget * (ratio * 0.5);
      vNew = vOrig * (1 - ratio * 0.3) + vTarget * (ratio * 0.3);
    }
    
    // Convert back to RGB
    return hsvToRgb(hNew, sNew, vNew);
  }, [rgbToHsv, hsvToRgb]);

  // New function to analyze skin tone clusters for better matching
  const analyzeSkinToneCharacteristics = useCallback((imageData, segmentation) => {
    const data = imageData.data;
    let totalH = 0, totalS = 0, totalV = 0;
    let skinPixelCount = 0;
    
    // Sample skin pixels to understand original skin characteristics
    for (let i = 0; i < data.length; i += 16) { // Sample every 16th pixel for performance
      const pixelIndex = i / 4;
      if (segmentation.data[pixelIndex] === 1) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        if (isSkinTone(r, g, b)) {
          const [h, s, v] = rgbToHsv(r, g, b);
          totalH += h;
          totalS += s;
          totalV += v;
          skinPixelCount++;
        }
      }
    }
    
    if (skinPixelCount > 0) {
      return {
        avgH: totalH / skinPixelCount,
        avgS: totalS / skinPixelCount,
        avgV: totalV / skinPixelCount,
        pixelCount: skinPixelCount
      };
    }
    
    return null;
  }, [isSkinTone, rgbToHsv]);

  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        console.log('TensorFlow.js loaded successfully');
        
        netRef.current = await bodyPix.load({
          architecture: 'MobileNetV1',
          outputStride: 16,
          multiplier: 0.75,
          quantBytes: 2
        });
        console.log('BodyPix model loaded successfully');
      } catch (error) {
        console.error('Error loading models:', error);
      }
    };
    
    loadModel();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!netRef.current || !skinToneColor || !videoRef?.current || !canvasRef?.current) return;

    const processFrame = async () => {
      if (isProcessingRef.current || videoRef.current.readyState !== 4) {
        animationFrameRef.current = requestAnimationFrame(processFrame);
        return;
      }

      isProcessingRef.current = true;

      try {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Draw original video first
        ctx.drawImage(videoRef.current, 0, 0, width, height);

        // Perform segmentation
        const segmentation = await netRef.current.segmentPerson(videoRef.current, {
          flipHorizontal: false,
          internalResolution: 'low',
          segmentationThreshold: 0.6,
          maxDetections: 1
        });

        // Get image data
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        // Convert target color to RGB
        const targetRgb = hexToRgb(skinToneColor);
        
        // Analyze original skin characteristics for better matching
        const skinCharacteristics = analyzeSkinToneCharacteristics(imageData, segmentation);
        
        let skinPixelsProcessed = 0;
        let totalPixelsProcessed = 0;

        // Process each pixel
        for (let i = 0; i < data.length; i += 4) {
          totalPixelsProcessed++;
          const pixelIndex = i / 4;
          
          // Only process pixels that are part of a person
          if (segmentation.data[pixelIndex] === 1) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Check if pixel is skin tone
            if (isSkinTone(r, g, b)) {
              skinPixelsProcessed++;
              
              // Calculate smart blending based on skin characteristics
              const blendRatio = calculateAdvancedBlendRatio(r, g, b, intensity, targetRgb, skinCharacteristics);
              
              // Apply color transformation with skin characteristics
              const newColor = transformSkinTone([r, g, b], targetRgb, blendRatio, skinCharacteristics);
              
              data[i] = newColor[0];     // Red
              data[i + 1] = newColor[1]; // Green
              data[i + 2] = newColor[2]; // Blue
              // Alpha channel remains unchanged
            }
          }
        }

        // Put modified image data back to canvas
        ctx.putImageData(imageData, 0, 0);

        if (skinPixelsProcessed > 0) {
          console.log(`Processed ${skinPixelsProcessed} skin pixels (${Math.round((skinPixelsProcessed/totalPixelsProcessed)*100)}% of face)`);
        }

      } catch (error) {
        console.error('Error in skin tone processing:', error);
      } finally {
        isProcessingRef.current = false;
        animationFrameRef.current = requestAnimationFrame(processFrame);
      }
    };

    // Start processing
    animationFrameRef.current = requestAnimationFrame(processFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [
    skinToneColor, 
    intensity, 
    videoRef, 
    canvasRef, 
    isSkinTone, 
    calculateAdvancedBlendRatio, 
    transformSkinTone, 
    hexToRgb,
    analyzeSkinToneCharacteristics
  ]);

  return null;
};

export default SkinToneChanger;