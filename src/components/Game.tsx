import React from "react";
import { Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";

const Recommendations: React.FC = () => {
  const gameRecommendations = [
    {
      id: 1,
      title: "Drive Mad",
      image: "/drive-mad/preview.png",
      url: "/game/drive-mad",
      icon: Gamepad2,
    },
    {
      id: 2,
      title: "The Cube",
      url: "/game/the-cube",
      image: "/the-cube/preview.jpg",
      icon: Gamepad2,
    },
    {
      id: 3,
      title: "Coloron",
      url: "/game/coloron-game",
      icon: Gamepad2,
      image:
        "/coloron-game/preview.webp",
    },
    {
      id: 4,
      title: "Stick Hero",
      url: "/game/stick-hero",
      image: "/stick-hero/preview.jpg",
      icon: Gamepad2,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
          Game
        </h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {gameRecommendations.map((game) => (
          <Link
            to={game.url || "#"}
            key={game.id}
            target={game.url ? "_blank" : "_self"}
            rel="noopener noreferrer"
            className="block"
          >
            <div
              key={game.id}
              className="relative rounded-2xl overflow-hidden cursor-pointer group hover:scale-105 transition-transform duration-200 h-24"
            >
              {game.image && (
                <img
                  src={game.image}
                  alt={game.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="text-center text-white">
                  {game.icon && <game.icon className="w-6 h-6 mx-auto mb-1" />}
                  <span className="text-sm font-medium block">
                    {game.title}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
