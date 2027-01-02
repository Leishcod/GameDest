"use client";

interface EnvironmentBackdropProps {
  cardId: string;
  /** Variante de carril (1, 2 o 3) para alternar tonos y flores en el pasto neutro */
  laneVariant?: number;
  /** Activa el temblor sísmico contenido dentro de la línea (Grieta Sísmica) */
  isShaking?: boolean;
}

/**
 * Escenarios visuales originales en SVG con animación de colocación de 1.5s
 * para los entornos del tablero 5×2 y el terreno base de pasto neutro.
 */
export function EnvironmentBackdrop({
  cardId,
  laneVariant = 1,
  isShaking = false,
}: EnvironmentBackdropProps) {
  switch (cardId) {
    case "neutral_grass": {
      const isAlt = laneVariant % 2 === 0;
      const baseFill = isAlt ? "#1b431d" : "#214f23";
      const patchFill = isAlt ? "#163818" : "#1b441d";
      const tufts =
        laneVariant === 1
          ? [
              [34, 48],
              [118, 92],
              [54, 152],
              [122, 214],
              [40, 276],
              [106, 312],
            ]
          : laneVariant === 2
            ? [
                [112, 42],
                [42, 108],
                [108, 166],
                [38, 224],
                [116, 282],
                [62, 318],
              ]
            : [
                [46, 56],
                [122, 118],
                [36, 184],
                [114, 240],
                [56, 294],
                [126, 314],
              ];
      const flowers =
        laneVariant === 1
          ? [
              { x: 124, y: 54, c: "#fef08a" },
              { x: 32, y: 196, c: "#f8fafc" },
              { x: 118, y: 296, c: "#fbcfe8" },
            ]
          : laneVariant === 2
            ? [
                { x: 36, y: 66, c: "#f8fafc" },
                { x: 126, y: 188, c: "#fef08a" },
                { x: 44, y: 288, c: "#bae6fd" },
              ]
            : [
                { x: 118, y: 74, c: "#fbcfe8" },
                { x: 42, y: 144, c: "#fef08a" },
                { x: 108, y: 274, c: "#f8fafc" },
              ];

      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg sm:rounded-xl"
          style={{ backgroundColor: baseFill }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Parches suaves de césped más oscuro para profundidad sin opacar tropas */}
            <ellipse cx="44" cy="84" rx="46" ry="30" fill={patchFill} opacity="0.55" />
            <ellipse cx="116" cy="248" rx="50" ry="34" fill={patchFill} opacity="0.55" />
            {/* Briznas de pasto */}
            {tufts.map(([x, y], idx) => (
              <path
                key={idx}
                d={`M${x - 7} ${y + 6} L${x - 2} ${y - 4} L${x + 1} ${y + 5} L${x + 6} ${y - 6} L${x + 9} ${y + 6}`}
                fill="none"
                stroke="#3a7d3c"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.72"
              />
            ))}
            {/* Pequeñas florecitas delicadas */}
            {flowers.map((f, idx) => (
              <g key={idx} opacity="0.78">
                <circle cx={f.x - 3} cy={f.y} r="2.2" fill={f.c} />
                <circle cx={f.x + 3} cy={f.y} r="2.2" fill={f.c} />
                <circle cx={f.x} cy={f.y - 3} r="2.2" fill={f.c} />
                <circle cx={f.x} cy={f.y + 3} r="2.2" fill={f.c} />
                <circle cx={f.x} cy={f.y} r="1.8" fill="#facc15" />
              </g>
            ))}
          </svg>
        </div>
      );
    }

    case "env_volcan":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg bg-[#24110c]/90 sm:rounded-xl"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Roca volcánica basáltica */}
            <rect width="160" height="340" fill="#2c1510" opacity="0.88" />
            <polygon points="0,0 52,0 34,95 0,130" fill="#1c0d0a" opacity="0.72" />
            <polygon points="160,0 108,0 128,110 160,150" fill="#1c0d0a" opacity="0.72" />
            <polygon points="0,230 38,270 18,340 0,340" fill="#1c0d0a" opacity="0.75" />
            <polygon points="160,210 120,265 144,340 160,340" fill="#1c0d0a" opacity="0.75" />

            {/* Grietas y ramificaciones de magma hacia ambos lados */}
            <path
              d="M72 48 L36 64 L16 54 M36 64 L22 88 M86 106 L126 92 L148 106 M126 92 L140 72 M66 168 L28 156 L10 172 M28 156 L18 134 M84 216 L124 230 L148 218 M124 230 L138 254 M76 278 L34 294 L14 282 M88 308 L128 318 L148 306"
              fill="none"
              stroke="#140806"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M72 48 L36 64 L16 54 M36 64 L22 88 M86 106 L126 92 L148 106 M126 92 L140 72 M66 168 L28 156 L10 172 M28 156 L18 134 M84 216 L124 230 L148 218 M124 230 L138 254 M76 278 L34 294 L14 282 M88 308 L128 318 L148 306"
              fill="none"
              stroke="#f97316"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
            <path
              d="M72 48 L36 64 M86 106 L126 92 M66 168 L28 156 M84 216 L124 230 M76 278 L34 294"
              fill="none"
              stroke="#fde047"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Ríos centrales de lava brillante */}
            <path
              d="M78 0 C64 55 98 110 72 170 C50 225 102 280 82 340"
              fill="none"
              stroke="#ea580c"
              strokeWidth="20"
              opacity="0.52"
            />
            <path
              d="M78 0 C64 55 98 110 72 170 C50 225 102 280 82 340"
              fill="none"
              stroke="#f97316"
              strokeWidth="10"
              opacity="0.88"
            />
            <path
              d="M78 0 C64 55 98 110 72 170 C50 225 102 280 82 340"
              fill="none"
              stroke="#fde047"
              strokeWidth="3.2"
              opacity="0.88"
            />
            {/* Cráteres / burbujas de magma */}
            <circle cx="42" cy="148" r="7" fill="#f97316" opacity="0.45" />
            <circle cx="118" cy="196" r="8" fill="#f97316" opacity="0.4" />
            <circle cx="74" cy="90" r="3.5" fill="#fef08a" opacity="0.9" />
            <circle cx="88" cy="242" r="4" fill="#fef08a" opacity="0.85" />
          </svg>
        </div>
      );

    case "env_lago_curativo":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#062836]/90"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Agua profunda cristalina */}
            <rect width="160" height="340" fill="#083344" opacity="0.85" />
            <ellipse cx="80" cy="88" rx="66" ry="52" fill="#06b6d4" opacity="0.32" />
            <ellipse cx="80" cy="252" rx="66" ry="52" fill="#06b6d4" opacity="0.34" />
            {/* Ondas luminosas de agua */}
            <ellipse cx="80" cy="88" rx="46" ry="26" fill="none" stroke="#67e8f9" strokeWidth="2.5" opacity="0.45" />
            <ellipse cx="80" cy="88" rx="26" ry="13" fill="#a5f3fc" opacity="0.28" />
            <ellipse cx="80" cy="252" rx="46" ry="26" fill="none" stroke="#67e8f9" strokeWidth="2.5" opacity="0.45" />
            <ellipse cx="80" cy="252" rx="26" ry="13" fill="#a5f3fc" opacity="0.28" />
            {/* Reflejos verticales de corriente suave */}
            <path
              d="M36 28 Q52 60 38 96 M124 44 Q108 82 122 120 M40 200 Q56 238 42 280 M120 214 Q104 252 118 296"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.4"
            />
            {/* Brillos de agua */}
            <circle cx="52" cy="140" r="3" fill="#cffafe" opacity="0.7" />
            <circle cx="108" cy="184" r="3.5" fill="#cffafe" opacity="0.65" />
            <circle cx="80" cy="170" r="2.5" fill="#67e8f9" opacity="0.8" />
          </svg>
        </div>
      );

    case "env_grieta_sismica":
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
          aria-hidden="true"
        >
          {/* Contenedor interno sísmico: se sacude dentro de la card sin salirse del borde */}
          <div className={`absolute -inset-1 ${isShaking ? "animate-quake-shake" : ""}`}>
            {/* Terreno marrón tierra opaca */}
            <div className="animate-crack-ground absolute inset-0 bg-[#4e3b2b]/92" />
            <svg
              viewBox="0 0 160 340"
              preserveAspectRatio="none"
              className="relative h-full w-full"
            >
              <g className="animate-crack-ground">
                <rect width="160" height="340" fill="#574130" opacity="0.72" />
                <ellipse cx="38" cy="70" rx="34" ry="20" fill="#3e2d20" opacity="0.5" />
                <ellipse cx="122" cy="242" rx="38" ry="26" fill="#3e2d20" opacity="0.5" />
                {/* Piedras y rocas fracturadas esparcidas por el terreno */}
                <polygon points="24,34 36,28 42,38 30,44" fill="#78716c" opacity="0.85" />
                <polygon points="26,34 35,30 38,36 30,40" fill="#a8a29e" opacity="0.55" />
                <polygon points="118,52 132,46 138,58 124,62" fill="#57534e" opacity="0.9" />
                <polygon points="120,52 130,48 134,54 124,57" fill="#78716c" opacity="0.6" />
                <polygon points="112,134 124,126 132,138 118,144" fill="#78716c" opacity="0.8" />
                <polygon points="22,214 36,206 44,218 28,224" fill="#57534e" opacity="0.88" />
                <polygon points="24,214 34,209 39,215 29,219" fill="#a8a29e" opacity="0.5" />
                <polygon points="114,284 128,278 136,292 120,296" fill="#78716c" opacity="0.85" />
                <polygon points="36,306 46,300 52,310 40,314" fill="#57534e" opacity="0.85" />
                {/* Piedritas pequeñas cerca de las grietas */}
                <circle cx="58" cy="84" r="3" fill="#78716c" opacity="0.8" />
                <circle cx="104" cy="182" r="3.4" fill="#57534e" opacity="0.85" />
                <circle cx="54" cy="240" r="2.8" fill="#a8a29e" opacity="0.7" />
                <circle cx="96" cy="296" r="3.2" fill="#78716c" opacity="0.8" />
              </g>
              {/* 1º: Grieta vertical central profunda (negra, sin magma) */}
              <path
                d="M80 0 L68 48 L90 94 L60 148 L96 196 L70 256 L84 340"
                fill="none"
                stroke="#291d14"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
                className="animate-crack-main"
              />
              <path
                d="M80 0 L68 48 L90 94 L60 148 L96 196 L70 256 L84 340"
                fill="none"
                stroke="#0c0a09"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-crack-main"
              />
              {/* 2º: Ramificaciones de grietas negras extendiéndose por la tierra */}
              <g className="animate-crack-branches">
                <path
                  d="M68 48 L22 72 M42 62 L30 82 M90 94 L140 112 M116 103 L128 92 M60 148 L14 176 M36 162 L24 152 M96 196 L144 222 M122 210 L132 232 M70 256 L20 288 M44 272 L34 294 M86 168 L134 156"
                  fill="none"
                  stroke="#0c0a09"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M68 48 L22 72 M90 94 L140 112 M60 148 L14 176 M96 196 L144 222 M70 256 L20 288"
                  fill="none"
                  stroke="#292524"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>
            </svg>
          </div>
        </div>
      );

    case "env_niebla":
      return (
        <div
          className="animate-env-fog-in pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#334155]/75"
          aria-hidden="true"
        >
          {/* Capas de niebla definidas y visibles (menos difuminación, estilo estático y pasivo) */}
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <g opacity="0.65">
              <ellipse cx="42" cy="44" rx="58" ry="26" fill="#64748b" />
              <ellipse cx="122" cy="64" rx="54" ry="24" fill="#94a3b8" />
              <ellipse cx="76" cy="116" rx="68" ry="28" fill="#cbd5e1" opacity="0.55" />
              <ellipse cx="32" cy="176" rx="56" ry="26" fill="#94a3b8" />
              <ellipse cx="126" cy="202" rx="62" ry="28" fill="#64748b" />
              <ellipse cx="82" cy="258" rx="68" ry="28" fill="#cbd5e1" opacity="0.55" />
              <ellipse cx="40" cy="308" rx="58" ry="24" fill="#94a3b8" />
              <ellipse cx="124" cy="316" rx="52" ry="22" fill="#64748b" />
            </g>
            {/* Bancos de neblina horizontales nítidos */}
            <path
              d="M-10 86 Q40 72 86 86 T170 82 L170 106 Q120 116 74 104 T-10 108 Z"
              fill="#e2e8f0"
              opacity="0.34"
            />
            <path
              d="M-10 226 Q48 212 94 226 T170 220 L170 246 Q118 256 70 244 T-10 248 Z"
              fill="#e2e8f0"
              opacity="0.34"
            />
          </svg>
        </div>
      );

    case "env_nucleo_carga":
      return (
        <div
          className="animate-env-bg-fade pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#0f172a]/82"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Tubo 1 (izquierdo) — viene desde ARRIBA hacia abajo */}
            <g className="animate-tube-from-top">
              <rect x="17" y="0" width="22" height="340" fill="#334155" opacity="0.78" />
              <rect x="24" y="0" width="8" height="340" fill="#94a3b8" opacity="0.35" />
              {[55, 130, 210, 285].map((y) => (
                <rect key={y} x="15" y={y} width="26" height="7" rx="3" fill="#fbbf24" opacity="0.8" />
              ))}
            </g>

            {/* Tubo 2 (centro) — viene desde ABAJO hacia arriba */}
            <g className="animate-tube-from-bottom">
              <rect x="69" y="0" width="22" height="340" fill="#334155" opacity="0.78" />
              <rect x="76" y="0" width="8" height="340" fill="#94a3b8" opacity="0.35" />
              {[55, 130, 210, 285].map((y) => (
                <rect key={y} x="67" y={y} width="26" height="7" rx="3" fill="#fbbf24" opacity="0.8" />
              ))}
            </g>

            {/* Tubo 3 (derecho) — viene desde ARRIBA hacia abajo */}
            <g className="animate-tube-from-top">
              <rect x="121" y="0" width="22" height="340" fill="#334155" opacity="0.78" />
              <rect x="128" y="0" width="8" height="340" fill="#94a3b8" opacity="0.35" />
              {[55, 130, 210, 285].map((y) => (
                <rect key={y} x="119" y={y} width="26" height="7" rx="3" fill="#fbbf24" opacity="0.8" />
              ))}
            </g>

            {/* Arcos eléctricos entre tubos al consolidarse */}
            <g className="animate-tube-arcs-in">
              <path
                d="M36 90 L58 82 L68 96 L80 86 L102 98 L124 88"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.8"
              />
              <path
                d="M36 248 L60 256 L74 240 L94 254 L124 244"
                fill="none"
                stroke="#fde047"
                strokeWidth="2.8"
              />
            </g>
          </svg>
        </div>
      );

    case "env_espinas":
      return (
        <div
          className="animate-env-bg-fade pointer-events-none absolute inset-0 overflow-hidden rounded-xl bg-[#1a1314]/80"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 340"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Raíces y espinas creciendo desde el LADO IZQUIERDO */}
            <g className="animate-roots-left">
              <path
                d="M0 24 Q36 32 68 18 M0 82 Q44 96 86 76 M0 156 Q48 142 96 168 M0 226 Q42 240 84 218 M0 296 Q44 282 78 308"
                fill="none"
                stroke="#4d7c0f"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path
                d="M8 0 C28 70 6 135 26 205 C40 258 14 300 24 340"
                fill="none"
                stroke="#3f6212"
                strokeWidth="6.5"
              />
              {/* Muchas espinas afiladas del lado izquierdo */}
              {[
                "16,22 30,10 24,28",
                "42,26 54,14 50,30",
                "18,52 36,58 16,66",
                "24,84 36,70 32,88",
                "52,88 64,74 60,92",
                "14,116 32,122 14,132",
                "26,154 38,138 36,158",
                "58,154 70,138 68,158",
                "24,186 42,194 22,202",
                "22,228 36,214 32,232",
                "52,232 64,218 60,236",
                "18,264 36,272 18,280",
                "28,294 40,280 38,298",
                "54,296 66,282 62,300",
                "22,320 38,326 20,334",
              ].map((pts, idx) => (
                <polygon
                  key={`l_${idx}`}
                  points={pts}
                  fill="#be123c"
                  stroke="#0b0916"
                  strokeWidth="1.4"
                />
              ))}
            </g>

            {/* Raíces y espinas creciendo desde el LADO DERECHO */}
            <g className="animate-roots-right">
              <path
                d="M160 44 Q122 54 84 36 M160 116 Q116 104 72 124 M160 184 Q114 198 66 174 M160 256 Q118 244 76 264 M160 318 Q120 306 84 324"
                fill="none"
                stroke="#4d7c0f"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path
                d="M152 0 C126 68 154 140 132 210 C118 260 146 305 136 340"
                fill="none"
                stroke="#3f6212"
                strokeWidth="6.5"
              />
              {/* Muchas espinas afiladas del lado derecho */}
              {[
                "142,42 128,30 134,48",
                "112,48 100,34 104,52",
                "140,74 122,80 142,90",
                "136,112 122,98 128,116",
                "106,114 94,100 98,118",
                "144,146 126,152 144,162",
                "132,184 118,170 124,188",
                "102,186 90,172 94,190",
                "134,218 116,224 134,234",
                "136,254 122,240 128,258",
                "108,254 96,240 100,258",
                "140,286 122,292 140,302",
                "132,316 118,302 124,320",
                "104,318 92,304 96,322",
              ].map((pts, idx) => (
                <polygon
                  key={`r_${idx}`}
                  points={pts}
                  fill="#be123c"
                  stroke="#0b0916"
                  strokeWidth="1.4"
                />
              ))}
            </g>
          </svg>
        </div>
      );

    default:
      return null;
  }
}
