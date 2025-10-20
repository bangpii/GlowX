import React from "react";

const Blush = ({ landmarks, blushColor, ctxW, ctxH, ctx }) => {
  // Titik untuk blush yang lebih presisi - area cheekbones
  const leftCheekPoints = {
    center: landmarks[117],     // Apple of cheek
    highlighter: landmarks[234], // Upper cheekbone
    contour: landmarks[118],     // Lower cheek
    noseSide: landmarks[126],    // Near nose
    outer: landmarks[227]        // Outer cheek
  };

  const rightCheekPoints = {
    center: landmarks[346],
    highlighter: landmarks[454],
    contour: landmarks[347],
    noseSide: landmarks[356],
    outer: landmarks[447]
  };

  // Convert hex to RGB dengan alpha
  const hexToRgba = (hex, alpha = 1) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? 
      `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})` 
      : `rgba(255, 182, 193, ${alpha})`;
  };

  // Fungsi untuk membuat gradient glow effect
  const createGlowGradient = (centerX, centerY, radius, color) => {
    const gradient = ctx.createRadialGradient(
      centerX, centerY, radius * 0.1,
      centerX, centerY, radius
    );
    
    gradient.addColorStop(0, hexToRgba(color, 0.8));  // Intense center
    gradient.addColorStop(0.3, hexToRgba(color, 0.5)); // Medium glow
    gradient.addColorStop(0.6, hexToRgba(color, 0.3)); // Soft glow
    gradient.addColorStop(1, hexToRgba(color, 0.1));  // Very subtle edge
    
    return gradient;
  };

  // Fungsi untuk menggambar blush profesional dengan efek glowing
  const drawProfessionalBlush = (cheekPoints, isLeftCheek = true) => {
    ctx.save();

    const centerX = cheekPoints.center.x * ctxW;
    const centerY = cheekPoints.center.y * ctxH;
    
    // Calculate blush area based on facial structure
    const width = Math.abs(cheekPoints.noseSide.x - cheekPoints.outer.x) * ctxW * 0.6;
    const height = Math.abs(cheekPoints.highlighter.y - cheekPoints.contour.y) * ctxH * 0.5;

    // LAYER 1: Base Glow - Soft diffuse glow
    const baseGlow = createGlowGradient(centerX, centerY, width * 0.8, blushColor);
    
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width * 0.7, height * 0.6, 0, 0, 2 * Math.PI);
    ctx.fillStyle = baseGlow;
    ctx.globalAlpha = 0.4;
    ctx.filter = 'blur(8px)';
    ctx.fill();

    // LAYER 2: Core Color - More intense center
    const coreGradient = ctx.createRadialGradient(
      centerX, centerY, width * 0.05,
      centerX, centerY, width * 0.4
    );
    
    coreGradient.addColorStop(0, hexToRgba(blushColor, 0.9));
    coreGradient.addColorStop(0.7, hexToRgba(blushColor, 0.5));
    coreGradient.addColorStop(1, hexToRgba(blushColor, 0.2));

    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width * 0.4, height * 0.3, 0, 0, 2 * Math.PI);
    ctx.fillStyle = coreGradient;
    ctx.globalAlpha = 0.6;
    ctx.filter = 'blur(4px)';
    ctx.fill();

    // LAYER 3: Highlight Effect - Instagram style dewy glow
    const highlightX = isLeftCheek ? centerX - width * 0.15 : centerX + width * 0.15;
    const highlightY = centerY - height * 0.2;
    
    const highlightGradient = ctx.createRadialGradient(
      highlightX, highlightY, 0,
      highlightX, highlightY, width * 0.2
    );
    
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.beginPath();
    ctx.arc(highlightX, highlightY, width * 0.15, 0, 2 * Math.PI);
    ctx.fillStyle = highlightGradient;
    ctx.globalAlpha = 0.3;
    ctx.filter = 'blur(3px)';
    ctx.fill();

    // LAYER 4: Subtle Sparkle/Shimmer Effect
    if (Math.random() > 0.7) { // Random sparkle for natural look
      const sparkleX = isLeftCheek ? 
        centerX - width * 0.1 + (Math.random() * width * 0.1) : 
        centerX + width * 0.1 + (Math.random() * width * 0.1);
      const sparkleY = centerY - height * 0.1 + (Math.random() * height * 0.1);
      
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, width * 0.02, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.globalAlpha = 0.6;
      ctx.filter = 'none';
      ctx.fill();
    }

    // Reset filter and alpha
    ctx.filter = 'none';
    ctx.globalAlpha = 1.0;
    ctx.restore();
  };

  // LAYER 5: Blush Contour - Untuk dimensi ala makeup artist
  const drawBlushContour = (cheekPoints = true) => {
    ctx.save();

    const contourX = cheekPoints.contour.x * ctxW;
    const contourY = cheekPoints.contour.y * ctxH;
    const contourWidth = Math.abs(cheekPoints.noseSide.x - cheekPoints.outer.x) * ctxW * 0.3;
    const contourHeight = Math.abs(cheekPoints.highlighter.y - cheekPoints.contour.y) * ctxH * 0.2;

    // Create contour color (darker version of blush)
    const contourColor = darkenColor(blushColor, 30);
    const contourGradient = ctx.createRadialGradient(
      contourX, contourY, 0,
      contourX, contourY, contourWidth
    );
    
    contourGradient.addColorStop(0, hexToRgba(contourColor, 0.3));
    contourGradient.addColorStop(1, hexToRgba(contourColor, 0));

    ctx.beginPath();
    ctx.ellipse(contourX, contourY, contourWidth, contourHeight, 0, 0, 2 * Math.PI);
    ctx.fillStyle = contourGradient;
    ctx.globalAlpha = 0.2;
    ctx.filter = 'blur(6px)';
    ctx.fill();

    ctx.restore();
  };

  // Helper function untuk menggelapkan warna
  const darkenColor = (color, percent) => {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
  };

  // Gambar semua layer untuk kedua pipi
  drawProfessionalBlush(leftCheekPoints, true);
  drawProfessionalBlush(rightCheekPoints, false);
  
  drawBlushContour(leftCheekPoints, true);
  drawBlushContour(rightCheekPoints, false);

  return null;
};

export default Blush;