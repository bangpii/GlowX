import React from "react";

const Lipstick = ({ landmarks, lipstickColor, intensity = 0.8, ctxW, ctxH, ctx }) => {
  if (!lipstickColor || !landmarks) return null;

  // Enhanced lip landmarks untuk hasil lebih natural
  const LIP_LANDMARKS = {
    UPPER_LIP: [61, 84, 85, 86, 87, 88, 89, 90, 91, 146, 181, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181],
    LOWER_LIP: [61, 146, 91, 181, 84, 17, 314, 405, 320, 307, 375, 291, 409, 270, 269, 267, 302, 303, 304, 408, 306, 307, 320, 319, 318, 324, 308, 415],
    LIP_INNER: [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191]
  };

  // Helper function untuk convert hex to rgba
  const hexToRgba = (hex, alpha = 1) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? 
      `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})` 
      : `rgba(255, 182, 193, ${alpha})`;
  };

  // Fungsi untuk membuat gradient glow effect
  const createLipGradient = (centerX, centerY, radius, color) => {
    const gradient = ctx.createRadialGradient(
      centerX, centerY, radius * 0.1,
      centerX, centerY, radius
    );
    
    gradient.addColorStop(0, hexToRgba(color, 0.9));  // Intense center
    gradient.addColorStop(0.4, hexToRgba(color, 0.7)); 
    gradient.addColorStop(0.7, hexToRgba(color, 0.4)); 
    gradient.addColorStop(1, hexToRgba(color, 0.1));  
    
    return gradient;
  };

  // Extract lip points
  const getLipPoints = (indices) => {
    return indices.map(index => {
      const landmark = landmarks[index];
      return {
        x: (1 - landmark.x) * ctxW,
        y: landmark.y * ctxH
      };
    });
  };

  const upperLip = getLipPoints(LIP_LANDMARKS.UPPER_LIP);
  const lowerLip = getLipPoints(LIP_LANDMARKS.LOWER_LIP);

  // Calculate lip center untuk glow effect
  const lipCenterX = (upperLip[0].x + lowerLip[lowerLip.length - 1].x) / 2;
  const lipCenterY = (upperLip[0].y + lowerLip[lowerLip.length - 1].y) / 2;
  const lipWidth = Math.abs(upperLip[0].x - lowerLip[lowerLip.length - 1].x);

  ctx.save();

  // LAYER 1: Base Glow Effect - Soft outer glow
  const baseGlow = createLipGradient(lipCenterX, lipCenterY, lipWidth * 0.8, lipstickColor);
  
  ctx.beginPath();
  ctx.moveTo(upperLip[0].x, upperLip[0].y);
  for (let i = 1; i < upperLip.length; i++) {
    const prev = upperLip[i-1];
    const curr = upperLip[i];
    const controlX = (prev.x + curr.x) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, controlX, curr.y);
  }
  for (let i = 0; i < lowerLip.length; i++) {
    const curr = lowerLip[i];
    const next = lowerLip[(i + 1) % lowerLip.length];
    const controlX = (curr.x + next.x) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, controlX, next.y);
  }
  ctx.closePath();
  
  ctx.fillStyle = baseGlow;
  ctx.globalAlpha = intensity * 0.6;
  ctx.filter = 'blur(8px)';
  ctx.fill();

  // LAYER 2: Core Lip Color dengan glow medium
  const coreGradient = createLipGradient(lipCenterX, lipCenterY, lipWidth * 0.5, lipstickColor);
  
  ctx.beginPath();
  ctx.moveTo(upperLip[0].x, upperLip[0].y);
  for (let i = 1; i < upperLip.length; i++) {
    const prev = upperLip[i-1];
    const curr = upperLip[i];
    const controlX = (prev.x + curr.x) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, controlX, curr.y);
  }
  for (let i = 0; i < lowerLip.length; i++) {
    const curr = lowerLip[i];
    const next = lowerLip[(i + 1) % lowerLip.length];
    const controlX = (curr.x + next.x) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, controlX, next.y);
  }
  ctx.closePath();
  
  ctx.fillStyle = coreGradient;
  ctx.globalAlpha = intensity * 0.8;
  ctx.filter = 'blur(4px)';
  ctx.fill();

  // LAYER 3: Detailed Lip Shape dengan warna solid
  ctx.beginPath();
  ctx.moveTo(upperLip[0].x, upperLip[0].y);
  for (let i = 1; i < upperLip.length; i++) {
    const prev = upperLip[i-1];
    const curr = upperLip[i];
    const controlX = (prev.x + curr.x) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, controlX, curr.y);
  }
  for (let i = 0; i < lowerLip.length; i++) {
    const curr = lowerLip[i];
    const next = lowerLip[(i + 1) % lowerLip.length];
    const controlX = (curr.x + next.x) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, controlX, next.y);
  }
  ctx.closePath();
  
  ctx.fillStyle = lipstickColor;
  ctx.globalAlpha = intensity * 0.6;
  ctx.filter = 'blur(2px)';
  ctx.fill();

  // LAYER 4: Lip Gloss/Highlight Effect
  const highlightGradient = ctx.createRadialGradient(
    lipCenterX, lipCenterY - lipWidth * 0.1, 0,
    lipCenterX, lipCenterY - lipWidth * 0.1, lipWidth * 0.2
  );
  
  highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
  highlightGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.3)');
  highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.beginPath();
  ctx.ellipse(lipCenterX, lipCenterY - lipWidth * 0.1, lipWidth * 0.15, lipWidth * 0.08, 0, 0, 2 * Math.PI);
  ctx.fillStyle = highlightGradient;
  ctx.globalAlpha = intensity * 0.4;
  ctx.filter = 'blur(3px)';
  ctx.fill();

  ctx.restore();

  return null;
};

export default Lipstick;