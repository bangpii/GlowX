import React from "react";
import { Palette } from "phosphor-react";

const WarnaKulit = ({ onSelectColor }) => {
  const warna = [
    { color: "#E0AC89", name: "Natural Beige" },
    { color: "#D29482", name: "Medium Beige" },
    { color: "#BF8068", name: "Olive Medium" },
  ];

  return (
    <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl p-3 shadow-lg bg-gradient-to-b from-purple-500 to-pink-500">
      {warna.map((shade, index) => (
        <div
          key={index}
          onClick={() => onSelectColor(shade.color)}
          className="w-12 h-12 flex items-center justify-center rounded-2xl border-2 border-white/50
                     transition-all duration-300 hover:scale-110 cursor-pointer hover:border-white hover:bg-white/20 backdrop-blur-sm"
          style={{ backgroundColor: shade.color }}
          title={shade.name}
        >
          <Palette
            size={20}
            color={
              parseInt(shade.color.replace("#", ""), 16) > 0x888888
                ? "white"
                : "black"
            }
          />
        </div>
      ))}

      {/* Clear skin tone button - sekarang hanya untuk warna, bukan intensity */}
      <div
        onClick={() => onSelectColor(null)}
        className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gray-500 border-2 border-white/50
                   transition-all duration-300 hover:scale-110 cursor-pointer hover:border-white hover:bg-gray-600 backdrop-blur-sm"
        title="Hapus Warna Kulit"
      >
        <span className="text-white font-bold">×</span>
      </div>
    </div>
  );
};

export default WarnaKulit;