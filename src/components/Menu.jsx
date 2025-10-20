import React from "react";
import { Eye, PaintBrush, Palette } from "phosphor-react";
import { GiLips } from "react-icons/gi";
import "boxicons/css/boxicons.min.css";

const Menu = ({ onSelect }) => {
  const icons = [
    { component: <Eye size={24} color="white" />, label: "Eyeshadow" },
    { component: <PaintBrush size={24} color="white" />, label: "Blush" },
    { component: <GiLips size={24} color="white" />, label: "Lipstick" },
    { component: <Palette size={24} color="white" />, label: "SkinTone" }, 
  ];

  return (
    <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl p-3 shadow-lg bg-gradient-to-b from-purple-500 to-pink-500">
      {icons.map((item, index) => (
        <div
          key={index}
          onClick={() => onSelect(item.label)}
          className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black/30 border-2 border-white/50 
                     transition-all duration-300 hover:scale-110 cursor-pointer hover:border-white hover:bg-white/20 backdrop-blur-sm"
          title={item.label}
        >
          <div className="text-white hover:text-purple-200 transition-colors duration-300">
            {item.component}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Menu;