"use client";

interface EnvironmentBackdropProps {
  cardId: string;
}

/**
 * Escenarios visuales originales en SVG para los 5 entornos colocables en Col. 2, 3 y 4:
 * - Grieta Sísmica: terreno marrón tierra opaca con grietas profundas
 * - Santuario: piso de mármol blanco + estanque de agua a los pies de las cartas
 * - Niebla: capas densas de niebla color plomo flotando
 * - Núcleo de carga: 3 tubos de metal con bobinas y arcos eléctricos
 * - Espinas: ramas y tallos con espinas cruzando toda la línea
 */
export function EnvironmentBackdrop({ cardId }: EnvironmentBackdropProps) {
  switch (cardId) {
    case "env_grieta_sismica":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#4a3525]/85"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Textura de tierra opaca */}
            <rect width="160" height="340" fill="#523b2a" opacity="0.7" />
            <ellipse cx="40" cy="70" rx="34" ry="20" fill="#3d2a1d" opacity="0.45" />
            <ellipse cx="122" cy="240" rx="38" ry="26" fill="#3d2a1d" opacity="0.45" />
            {/* Grietas profundas */}
            <path
              d="M78 0 L66 48 L88 94 L58 148 L96 196 L70 256 L86 340"
              fill="none"
              stroke="#1f140d"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M78 0 L66 48 L88 94 L58 148 L96 196 L70 256 L86 340"
              fill="none"
              stroke="#b45309"
              strokeWidth="1.6"
              opacity="0.55"
            />
            <path
              d="M66 48 L24 72 M88 94 L138 112 M58 148 L16 176 M96 196 L142 222 M70 256 L22 288"
              fill="none"
              stroke="#1f140d"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case "env_santuario":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-gradient-to-b from-[#e2e8f0]/25 via-[#cbd5e1]/20 to-[#e2e8f0]/25"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Baldosas de mármol blanco */}
            <rect width="160" height="340" fill="#cbd5e1" opacity="0.18" />
            <path
              d="M0 85 H160 M0 170 H160 M0 255 H160 M80 0 V340"
              stroke="#f8fafc"
              strokeWidth="1.5"
              opacity="0.28"
            />
            {/* Vetas suaves de mármol */}
            <path
              d="M12 20 Q48 54 32 95 M112 110 Q145 145 120 190 M22 210 Q64 250 40 315"
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="2"
              opacity="0.22"
            />
            {/* Estanque de agua superior (a los pies de la carta IA) */}
            <ellipse cx="80" cy="140" rx="58" ry="18" fill="#38bdf8" opacity="0.34" />
            <ellipse cx="80" cy="140" rx="40" ry="10" fill="#bae6fd" opacity="0.32" />
            {/* Estanque de agua inferior (a los pies de tu carta) */}
            <ellipse cx="80" cy="306" rx="58" ry="18" fill="#38bdf8" opacity="0.38" />
            <ellipse cx="80" cy="306" rx="40" ry="10" fill="#bae6fd" opacity="0.34" />
          </svg>
        </div>
      );

    case "env_niebla":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#475569]/45"
          aria-hidden="true"
        >
          <div className="animate-fog-drift absolute -left-8 top-6 h-24 w-48 rounded-full bg-[#94a3b8]/45 blur-xl" />
          <div
            style={{ animationDelay: "1.4s" }}
            className="animate-fog-drift absolute -right-8 top-28 h-28 w-52 rounded-full bg-[#cbd5e1]/35 blur-2xl"
          />
          <div
            style={{ animationDelay: "0.7s" }}
            className="animate-fog-drift absolute -left-6 bottom-20 h-28 w-52 rounded-full bg-[#64748b]/50 blur-xl"
          />
          <div
            style={{ animationDelay: "2.1s" }}
            className="animate-fog-drift absolute -right-6 bottom-4 h-24 w-48 rounded-full bg-[#94a3b8]/45 blur-xl"
          />
        </div>
      );

    case "env_nucleo_carga":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#111827]/75"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* 3 tubos metálicos verticales */}
            {[28, 80, 132].map((cx) => (
              <g key={cx}>
                <rect
                  x={cx - 11}
                  y="0"
                  width="22"
                  height="340"
                  fill="#334155"
                  opacity="0.72"
                />
                <rect
                  x={cx - 4}
                  y="0"
                  width="8"
                  height="340"
                  fill="#94a3b8"
                  opacity="0.32"
                />
                {/* Anillos eléctricos */}
                {[55, 130, 210, 285].map((y) => (
                  <rect
                    key={y}
                    x={cx - 13}
                    y={y}
                    width="26"
                    height="7"
                    rx="3"
                    fill="#fbbf24"
                    opacity="0.75"
                  />
                ))}
              </g>
            ))}
            {/* Rayos eléctricos entre tubos */}
            <path
              d="M36 90 L58 82 L68 96 L80 86 L102 98 L124 88"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              opacity="0.8"
            />
            <path
              d="M36 248 L60 256 L74 240 L94 254 L124 244"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.5"
              opacity="0.8"
            />
          </svg>
        </div>
      );

    case "env_espinas":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#1a1314]/75"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Ramas / tallos oscuros cruzando toda la línea */}
            <path
              d="M12 0 C32 70 8 130 28 200 C42 255 16 300 26 340"
              fill="none"
              stroke="#3f6212"
              strokeWidth="6"
            />
            <path
              d="M148 0 C122 68 152 140 128 210 C114 260 144 305 134 340"
              fill="none"
              stroke="#3f6212"
              strokeWidth="6"
            />
            <path
              d="M0 170 Q80 145 160 175"
              fill="none"
              stroke="#4d7c0f"
              strokeWidth="5"
            />
            {/* Espinas afiladas rojas/oscuras */}
            {[
              "22,38 38,44 20,52",
              "18,108 36,114 18,122",
              "28,188 46,194 26,204",
              "24,274 42,280 22,290",
              "136,52 118,58 138,66",
              "140,128 122,134 140,142",
              "128,212 110,218 130,228",
              "136,288 118,294 138,302",
              "62,162 70,144 76,162",
              "98,164 106,182 112,164",
            ].map((pts, idx) => (
              <polygon
                key={idx}
                points={pts}
                fill="#be123c"
                stroke="#0b0916"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>
      );

    default:
      return null;
  }
}
