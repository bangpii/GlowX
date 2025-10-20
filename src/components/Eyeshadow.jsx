import React from "react";

const Eyeshadow = ({ landmarks, eyeColor, ctxW, ctxH, ctx }) => {
  // POINT YANG MENGIKUTI BENTUK MATA USER
  // Mata kiri - mengikuti bentuk alami
  const leftEyePoints = [
    landmarks[33],  // corner kiri
    landmarks[7],   // bawah
    landmarks[163], // bawah
    landmarks[144], // bawah  
    landmarks[145], // bawah
    landmarks[153], // bawah
    landmarks[154], // bawah
    landmarks[155], // bawah
    landmarks[133], // corner kanan
    landmarks[173], // atas
    landmarks[157], // atas
    landmarks[158], // atas
    landmarks[159], // atas
    landmarks[160], // atas
    landmarks[161], // atas
    landmarks[246], // atas
    landmarks[33]   // kembali ke corner kiri
  ];

  // Mata kanan - mengikuti bentuk alami  
  const rightEyePoints = [
    landmarks[362], // corner kiri
    landmarks[382], // atas
    landmarks[381], // atas
    landmarks[380], // atas
    landmarks[374], // atas
    landmarks[373], // atas
    landmarks[390], // corner kanan
    landmarks[249], // bawah
    landmarks[263], // bawah
    landmarks[466], // bawah
    landmarks[388], // bawah
    landmarks[387], // bawah
    landmarks[386], // bawah
    landmarks[385], // bawah
    landmarks[384], // bawah
    landmarks[398], // bawah
    landmarks[362]  // kembali ke corner kiri
  ];

  // Area pupil yang harus dilindungi (tidak kena warna)
  const leftPupil = landmarks[468]; // Pupil kiri
  const rightPupil = landmarks[473]; // Pupil kanan

  // Area crease (lipatan mata) - mengikuti bentuk alami user
  const leftCreasePoints = [
    landmarks[33],   // corner luar
    landmarks[133],  // corner dalam
    landmarks[55],   // atas alis
    landmarks[65],   // atas alis
    landmarks[52],   // tengah alis
    landmarks[53],   // tengah alis
    landmarks[46],   // corner dalam alis
    landmarks[124],  // bridge
    landmarks[35],   // corner luar
    landmarks[33]    // kembali
  ];

  const rightCreasePoints = [
    landmarks[362],  // corner luar
    landmarks[263],  // corner dalam
    landmarks[285],  // atas alis
    landmarks[295],  // atas alis
    landmarks[282],  // tengah alis
    landmarks[283],  // tengah alis
    landmarks[276],  // corner dalam alis
    landmarks[353],  // bridge
    landmarks[371],  // corner luar
    landmarks[362]   // kembali
  ];

  // Fungsi untuk menggambar eyeshadow natural mengikuti bentuk user
  const drawNaturalEyeshadow = (eyePoints, creasePoints, pupil) => {
    // Simpan state canvas sebelum menggambar
    ctx.save();
    
    // 1. Buat clipping path untuk melindungi pupil
    ctx.beginPath();
    ctx.arc(pupil.x * ctxW, pupil.y * ctxH, ctxW * 0.02, 0, Math.PI * 2);
    ctx.clip(); // Area pupil tidak akan kena warna
    
    // 2. Eyeshadow dasar - mengikuti bentuk kelopak mata
    ctx.beginPath();
    ctx.moveTo(eyePoints[0].x * ctxW, eyePoints[0].y * ctxH);
    for (let i = 1; i < eyePoints.length; i++) {
      ctx.lineTo(eyePoints[i].x * ctxW, eyePoints[i].y * ctxH);
    }
    ctx.closePath();

    const eyeGradient = ctx.createLinearGradient(
      0, creasePoints[2].y * ctxH,
      0, eyePoints[1].y * ctxH
    );
    eyeGradient.addColorStop(0, eyeColor + "66"); // Transparan di atas
    eyeGradient.addColorStop(1, eyeColor + "AA"); // Lebih opaque di bawah

    ctx.fillStyle = eyeGradient;
    ctx.globalAlpha = 0.5;
    ctx.fill();

    // 3. Crease shadow - mengikuti lipatan mata user
    ctx.beginPath();
    ctx.moveTo(creasePoints[0].x * ctxW, creasePoints[0].y * ctxH);
    for (let i = 1; i < creasePoints.length; i++) {
      ctx.lineTo(creasePoints[i].x * ctxW, creasePoints[i].y * ctxH);
    }
    ctx.closePath();

    const creaseGradient = ctx.createLinearGradient(
      0, creasePoints[0].y * ctxH,
      0, creasePoints[4].y * ctxH
    );
    creaseGradient.addColorStop(0, eyeColor + "22"); // Sangat transparan
    creaseGradient.addColorStop(1, eyeColor + "44"); // Sedikit lebih gelap

    ctx.fillStyle = creaseGradient;
    ctx.globalAlpha = 0.3;
    ctx.fill();

    ctx.globalAlpha = 1.0;
    
    // Restore state canvas (hapus clipping)
    ctx.restore();
  };

  // Fungsi untuk efek halo/soft glow di sekitar mata
  const drawSoftGlow = (eyePoints, pupil) => {
    ctx.save();
    
    // Proteksi pupil
    ctx.beginPath();
    ctx.arc(pupil.x * ctxW, pupil.y * ctxH, ctxW * 0.025, 0, Math.PI * 2);
    ctx.clip();
    
    ctx.beginPath();
    ctx.moveTo(eyePoints[0].x * ctxW, eyePoints[0].y * ctxH);
    for (let i = 1; i < eyePoints.length; i++) {
      ctx.lineTo(eyePoints[i].x * ctxW, eyePoints[i].y * ctxH);
    }
    ctx.closePath();

    // Soft glow effect
    ctx.shadowColor = eyeColor + "33";
    ctx.shadowBlur = 15;
    ctx.fillStyle = eyeColor + "11";
    ctx.globalAlpha = 0.2;
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1.0;
    
    ctx.restore();
  };

  // 🔥 HAPUS SPARKLE FUNCTION SEPENUHNYA
  // (tidak ada lagi drawSparkle function)

  // Gambar efek untuk kedua mata dengan proteksi pupil
  drawSoftGlow(leftEyePoints, leftPupil);
  drawSoftGlow(rightEyePoints, rightPupil);
  
  drawNaturalEyeshadow(leftEyePoints, leftCreasePoints, leftPupil);
  drawNaturalEyeshadow(rightEyePoints, rightCreasePoints, rightPupil);

  // 🔥 HAPUS SPARKLE DI INNER CORNER
  // (tidak ada lagi drawSparkle calls)

  return null; // Komponen ini hanya untuk side effect drawing
};

export default Eyeshadow;