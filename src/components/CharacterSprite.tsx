"use client";

import React from "react";

export type SpriteAnimState = "idle" | "deploy" | "attacking" | "conjure" | "dead";

interface CharacterSpriteProps {
  cardId: string;
  animState?: SpriteAnimState;
  className?: string;
}

function DeadEyes({
  lx,
  rx,
  y,
  size = 4.2,
  color = "#1e293b",
}: {
  lx: number;
  rx: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g stroke={color} strokeWidth="2.8" strokeLinecap="round">
      <line x1={lx - size} y1={y - size} x2={lx + size} y2={y + size} />
      <line x1={lx + size} y1={y - size} x2={lx - size} y2={y + size} />
      <line x1={rx - size} y1={y - size} x2={rx + size} y2={y + size} />
      <line x1={rx + size} y1={y - size} x2={rx - size} y2={y + size} />
    </g>
  );
}

/**
 * Sprites vectoriales estilo suave sin contornos negros agresivos
 * (capas de color, volumen armónico y brillos limpios tipo copo de nieve)
 * con todos sus estados: idle, deploy, attacking, conjure y dead.
 */
export function CharacterSprite({
  cardId,
  animState = "idle",
  className = "h-full w-full",
}: CharacterSpriteProps) {
  const isDeploy = animState === "deploy";
  const isAtk = animState === "attacking";
  const isConjure = animState === "conjure";
  const isDead = animState === "dead";
  const isExcited = isDeploy || isAtk;

  const renderCharacter = (): React.ReactNode => {
    switch (cardId) {
      // 1. POLLO
      case "pollo":
        return (
          <g>
            {/* Patas suaves */}
            <path d="M48 102 L44 114 M48 110 L40 114 M48 110 L52 115" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M72 102 L76 114 M72 110 L68 115 M72 110 L80 114" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />
            {/* Cresta roja en 2 capas */}
            <path d="M52 34 C48 20 58 18 60 28 C64 16 74 20 70 32 C76 26 82 34 73 40 Z" fill="#e11d48" />
            <path d="M54 33 C52 24 58 22 60 29 C64 21 71 23 68 32 C72 28 76 33 70 38 Z" fill="#fb7185" opacity="0.7" />
            {/* Alas con volumen suave */}
            <ellipse
              cx={isExcited ? 22 : 30}
              cy={isExcited ? 60 : 74}
              rx="11.5"
              ry="15.5"
              transform={`rotate(${isExcited ? -48 : -18} ${isExcited ? 22 : 30} ${isExcited ? 60 : 74})`}
              fill="#cbd5e1"
            />
            <ellipse
              cx={isExcited ? 22 : 30}
              cy={isExcited ? 59 : 73}
              rx="8.5"
              ry="12"
              transform={`rotate(${isExcited ? -48 : -18} ${isExcited ? 22 : 30} ${isExcited ? 59 : 73})`}
              fill="#f1f5f9"
            />
            <ellipse
              cx={isExcited ? 98 : 90}
              cy={isExcited ? 60 : 74}
              rx="11.5"
              ry="15.5"
              transform={`rotate(${isExcited ? 48 : 18} ${isExcited ? 98 : 90} ${isExcited ? 60 : 74})`}
              fill="#cbd5e1"
            />
            <ellipse
              cx={isExcited ? 98 : 90}
              cy={isExcited ? 59 : 73}
              rx="8.5"
              ry="12"
              transform={`rotate(${isExcited ? 48 : 18} ${isExcited ? 98 : 90} ${isExcited ? 59 : 73})`}
              fill="#f1f5f9"
            />
            {/* Cuerpo blanco suave con sombra inferior */}
            <ellipse cx="60" cy="73" rx="31.5" ry="33.5" fill="#cbd5e1" />
            <ellipse cx="59" cy="71" rx="30" ry="31.5" fill="#f8fafc" />
            <ellipse cx="51" cy="61" rx="14" ry="16" fill="#ffffff" opacity="0.85" />
            {/* Visor celeste con brillo */}
            <rect x="36" y="46" width="48" height="17" rx="8.5" fill="#0284c7" />
            <rect x="38" y="47.5" width="44" height="14" rx="7" fill="#38bdf8" />
            <rect x="42" y="49.5" width="24" height="4.5" rx="2.2" fill="#e0f2fe" opacity="0.85" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={55} size={4} color="#0c4a6e" />
            ) : (
              <>
                <circle cx="50" cy="55" r="3.6" fill="#0f172a" />
                <circle cx="70" cy="55" r="3.6" fill="#0f172a" />
                <circle cx="51.2" cy="53.8" r="1.3" fill="#ffffff" />
                <circle cx="71.2" cy="53.8" r="1.3" fill="#ffffff" />
              </>
            )}
            {/* Pico suave */}
            {isExcited ? (
              <>
                <path d="M51 64 L69 64 L60 81 Z" fill="#ea580c" />
                <path d="M53 65 L67 65 L60 77 Z" fill="#fb923c" />
                <circle cx="60" cy="70" r="3.8" fill={isAtk ? "#38bdf8" : "#991b1b"} />
              </>
            ) : (
              <>
                <path d="M52 65 L68 65 L60 78 Z" fill="#ea580c" />
                <path d="M54 66 L66 66 L60 75 Z" fill="#fb923c" />
              </>
            )}
            {/* Cinturón táctico índigo */}
            <path d="M34 84 Q60 92 86 84 L83 94 Q60 101 37 94 Z" fill="#4f46e5" />
            <path d="M37 86 Q60 93 83 86 L81 90 Q60 96 39 90 Z" fill="#818cf8" opacity="0.65" />
            <rect x="55" y="88" width="10" height="6" rx="2.5" fill="#fde047" />
          </g>
        );

      // 2. CORZEO (Zorro)
      case "corzeo":
        return (
          <g>
            {/* Cola esponjosa en capas */}
            <path d="M84 92 C108 86 112 62 96 58 C88 56 84 68 80 78 Z" fill="#6366f1" />
            <path d="M86 89 C105 84 108 65 96 61 C90 60 86 69 83 77 Z" fill="#818cf8" />
            <path d="M96 58 C105 58 106 67 100 72 L91 66 Z" fill="#e0e7ff" />
            {/* Orejas puntiagudas suaves */}
            <path d="M36 52 L24 18 L54 38 Z" fill="#4f46e5" />
            <path d="M37 48 L28 24 L50 39 Z" fill="#6366f1" />
            <path d="M37 46 L31 28 L47 39 Z" fill="#38bdf8" />
            <path d="M84 52 L96 18 L66 38 Z" fill="#4f46e5" />
            <path d="M83 48 L92 24 L70 39 Z" fill="#6366f1" />
            <path d="M83 46 L89 28 L73 39 Z" fill="#38bdf8" />
            {/* Cuerpo/chaleco */}
            <path d="M40 78 L80 78 L86 112 L34 112 Z" fill="#312e81" />
            <path d="M44 79 L76 79 L80 110 L40 110 Z" fill="#3730a3" />
            <path d="M52 78 L68 78 L64 110 L56 110 Z" fill="#38bdf8" opacity="0.82" />
            <path d="M56 80 L64 80 L62 106 L58 106 Z" fill="#bae6fd" opacity="0.6" />
            {isDeploy && (
              <>
                <path d="M38 86 L18 70" stroke="#818cf8" strokeWidth="8.5" strokeLinecap="round" />
                <path d="M82 86 L102 70" stroke="#818cf8" strokeWidth="8.5" strokeLinecap="round" />
              </>
            )}
            {/* Cabeza de zorro con volumen */}
            <path d="M30 56 C30 35 90 35 90 56 C90 77 74 85 60 85 C46 85 30 77 30 56 Z" fill="#6366f1" />
            <path d="M32 55 C32 37 88 37 88 55 C88 74 73 82 60 82 C47 82 32 74 32 55 Z" fill="#818cf8" />
            <path d="M44 68 Q60 62 76 68 Q68 82 60 82 Q52 82 44 68 Z" fill="#f1f5f9" />
            {/* Gafas turquesa con brillo */}
            <circle cx="48" cy="45" r="8.5" fill="#0891b2" />
            <circle cx="48" cy="44.5" r="6.8" fill="#22d3ee" />
            <circle cx="45.5" cy="42.5" r="2.2" fill="#cffafe" opacity="0.9" />
            <circle cx="72" cy="45" r="8.5" fill="#0891b2" />
            <circle cx="72" cy="44.5" r="6.8" fill="#22d3ee" />
            <circle cx="69.5" cy="42.5" r="2.2" fill="#cffafe" opacity="0.9" />
            <rect x="55" y="43.5" width="10" height="3" rx="1.5" fill="#0e7490" />
            {isDead ? (
              <DeadEyes lx={48} rx={72} y={61} size={4.2} color="#1e1b4b" />
            ) : (
              <>
                <ellipse cx="48" cy="61" rx="4" ry="5" fill="#1e1b4b" />
                <ellipse cx="72" cy="61" rx="4" ry="5" fill="#1e1b4b" />
                <circle cx="49.5" cy="59" r="1.5" fill="#ffffff" />
                <circle cx="73.5" cy="59" r="1.5" fill="#ffffff" />
              </>
            )}
            <polygon points="56,69 64,69 60,74" fill="#312e81" />
            {isAtk && (
              <g>
                <path d="M78 86 L102 72" stroke="#818cf8" strokeWidth="8.5" strokeLinecap="round" />
                <circle cx="105" cy="70" r="8" fill="#38bdf8" opacity="0.45" />
                <circle cx="105" cy="70" r="5.5" fill="#7dd3fc" />
                <circle cx="105" cy="70" r="2.8" fill="#ffffff" />
              </g>
            )}
          </g>
        );

      // 3. PLANEADOR (Pájaro rojo armado con tecnología)
      case "flyer":
        return (
          <g>
            {/* Propulsores traseros */}
            <rect x="38" y="88" width="11" height="14" rx="4.5" fill="#334155" />
            <rect x="40" y="90" width="4" height="10" rx="2" fill="#64748b" opacity="0.7" />
            <rect x="71" y="88" width="11" height="14" rx="4.5" fill="#334155" />
            <rect x="73" y="90" width="4" height="10" rx="2" fill="#64748b" opacity="0.7" />
            {!isDead && (
              <>
                <path d={isExcited ? "M40 102 L43.5 122 L47 102 Z" : "M40.5 102 L43.5 115 L46.5 102 Z"} fill="#38bdf8" />
                <path d={isExcited ? "M73 102 L76.5 122 L80 102 Z" : "M73.5 102 L76.5 115 L79.5 102 Z"} fill="#38bdf8" />
                <path d="M42 102 L43.5 110 L45 102 Z" fill="#fef08a" />
                <path d="M75 102 L76.5 110 L78 102 Z" fill="#fef08a" />
              </>
            )}

            {/* Alas tecnológicas rojas sin bordes negros */}
            <g>
              <path
                d={isExcited ? "M42 62 L5 26 L16 62 L10 78 L44 76 Z" : "M42 66 L10 42 L18 68 L13 82 L44 78 Z"}
                fill="#b91c1c"
              />
              <path
                d={isExcited ? "M42 62 L9 32 L18 61 L13 75 L43 74 Z" : "M42 66 L14 47 L20 67 L16 79 L43 76 Z"}
                fill="#dc2626"
              />
              <path
                d={isExcited ? "M38 64 L13 40 L20 63 L38 71 Z" : "M38 68 L17 52 L22 68 L38 74 Z"}
                fill="#334155"
              />
              <line
                x1={isExcited ? 16 : 20}
                y1={isExcited ? 46 : 56}
                x2={isExcited ? 34 : 35}
                y2={isExcited ? 64 : 68}
                stroke="#38bdf8"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <rect x={isExcited ? 12 : 14} y={isExcited ? 52 : 66} width="14" height="7" rx="3.2" fill="#475569" />
              <rect x={isExcited ? 14 : 16} y={isExcited ? 53.5 : 67.5} width="10" height="2.2" rx="1" fill="#94a3b8" />
              {isAtk && (
                <>
                  <circle cx="10" cy="55.5" r="6.5" fill="#38bdf8" opacity="0.85" />
                  <circle cx="10" cy="55.5" r="3" fill="#ffffff" />
                </>
              )}
            </g>

            <g>
              <path
                d={isExcited ? "M78 62 L115 26 L104 62 L110 78 L76 76 Z" : "M78 66 L110 42 L102 68 L107 82 L76 78 Z"}
                fill="#b91c1c"
              />
              <path
                d={isExcited ? "M78 62 L111 32 L102 61 L107 75 L77 74 Z" : "M78 66 L106 47 L100 67 L104 79 L77 76 Z"}
                fill="#dc2626"
              />
              <path
                d={isExcited ? "M82 64 L107 40 L100 63 L82 71 Z" : "M82 68 L103 52 L98 68 L82 74 Z"}
                fill="#334155"
              />
              <line
                x1={isExcited ? 104 : 100}
                y1={isExcited ? 46 : 56}
                x2={isExcited ? 86 : 85}
                y2={isExcited ? 64 : 68}
                stroke="#38bdf8"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <rect x={isExcited ? 94 : 92} y={isExcited ? 52 : 66} width="14" height="7" rx="3.2" fill="#475569" />
              <rect x={isExcited ? 96 : 94} y={isExcited ? 53.5 : 67.5} width="10" height="2.2" rx="1" fill="#94a3b8" />
              {isAtk && (
                <>
                  <circle cx="110" cy="55.5" r="6.5" fill="#38bdf8" opacity="0.85" />
                  <circle cx="110" cy="55.5" r="3" fill="#ffffff" />
                </>
              )}
            </g>

            {/* Garras doradas */}
            <path d="M51 99 L47 111 M51 107 L44 111 M51 107 L55 112" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M69 99 L73 111 M69 107 L65 112 M69 107 L76 111" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />

            {/* Cresta roja + antena */}
            <path d="M50 28 C48 13 60 12 61 24 C66 11 77 16 71 29 Z" fill="#dc2626" />
            <path d="M52 27 C51 17 59 16 61 25 C65 16 72 19 69 28 Z" fill="#f87171" opacity="0.7" />
            <line x1="80" y1="36" x2="88" y2="21" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="88" cy="20" r="3.8" fill="#38bdf8" />
            <circle cx="87" cy="19" r="1.4" fill="#e0f2fe" />

            {/* Cuerpo rojo blindado suave */}
            <ellipse cx="60" cy="78" rx="23.5" ry="25.5" fill="#dc2626" />
            <ellipse cx="59" cy="76.5" rx="21.5" ry="23.5" fill="#ef4444" />
            <ellipse cx="53" cy="72" rx="10" ry="13" fill="#f87171" opacity="0.5" />

            {/* Pechera tecnológica */}
            <path d="M40 72 Q60 80 80 72 L76 92 Q60 98 44 92 Z" fill="#1e293b" />
            <path d="M42 73 Q60 80 78 73 L75 89 Q60 94 45 89 Z" fill="#334155" />
            <circle cx="60" cy="84" r="6.5" fill="#0f172a" />
            <circle cx="60" cy="84" r="4.5" fill="#0284c7" />
            <circle cx="60" cy="84" r="2.8" fill={isExcited ? "#fef08a" : "#7dd3fc"} />

            {/* Cabeza de pájaro */}
            <circle cx="60" cy="48" r="22.5" fill="#dc2626" />
            <circle cx="59" cy="46.5" r="20.5" fill="#ef4444" />
            <ellipse cx="53" cy="39" rx="9" ry="6" fill="#f87171" opacity="0.55" />

            {/* Visor cibernético */}
            <rect x="36.5" y="37.5" width="47" height="16" rx="8" fill="#64748b" />
            <rect x="38" y="39" width="44" height="13" rx="6.5" fill="#0f172a" />
            <rect x="41" y="41" width="38" height="9" rx="4.5" fill="#0284c7" opacity="0.4" />
            {isDead ? (
              <DeadEyes lx={49} rx={71} y={45.5} size={3.8} color="#f87171" />
            ) : (
              <>
                <rect x="44" y="43" width="10" height="5" rx="2.5" fill={isExcited ? "#fef08a" : "#38bdf8"} />
                <rect x="66" y="43" width="10" height="5" rx="2.5" fill={isExcited ? "#fef08a" : "#38bdf8"} />
                <circle cx="51" cy="45.5" r="1.4" fill="#ffffff" />
                <circle cx="73" cy="45.5" r="1.4" fill="#ffffff" />
              </>
            )}

            {/* Pico afilado */}
            {isExcited ? (
              <>
                <path d="M51 54 L69 54 L60 70 Z" fill="#f59e0b" />
                <path d="M53 54.5 L67 54.5 L60 67 Z" fill="#fde047" />
                <path d="M55 57 L65 57 L60 65 Z" fill={isAtk ? "#38bdf8" : "#991b1b"} />
              </>
            ) : (
              <>
                <path d="M52 54 L68 54 L60 67 Z" fill="#f59e0b" />
                <path d="M54 54.5 L66 54.5 L60 64 Z" fill="#fde047" />
              </>
            )}
          </g>
        );

      // 4. FORJADOR (Forge) — AnimLanzar con martillo
      case "forjador":
        return (
          <g>
            {!isAtk && (
              <g transform={isDeploy ? "translate(0 -8)" : undefined}>
                <line x1="94" y1="34" x2="94" y2="96" stroke="#92400e" strokeWidth="6.5" strokeLinecap="round" />
                <line x1="93" y1="36" x2="93" y2="94" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
                <rect x="78" y="24" width="30" height="20" rx="6" fill="#ea580c" />
                <rect x="79" y="24" width="28" height="16" rx="5" fill="#f97316" />
                <rect x="83" y="27.5" width="20" height="5" rx="2.5" fill="#fef08a" />
              </g>
            )}
            {/* Armadura corporal */}
            <rect x="30" y="56" width="52" height="52" rx="15" fill="#78350f" />
            <rect x="31" y="56" width="50" height="48" rx="14" fill="#92400e" />
            <rect x="38" y="64" width="36" height="36" rx="9" fill="#451a03" />
            <rect x="42" y="68" width="28" height="6" rx="3" fill="#b45309" opacity="0.6" />
            {/* Yelmo de forja */}
            <path d="M32 54 C32 23 80 23 80 54 Z" fill="#b45309" />
            <path d="M34 52 C34 25 78 25 78 52 Z" fill="#d97706" />
            <path d="M42 32 Q56 26 70 32" fill="none" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
            {/* Visor dorado */}
            <rect x="37.5" y="41.5" width="37" height="13" rx="6" fill="#92400e" />
            <rect x="39" y="43" width="34" height="10" rx="5" fill="#fef08a" />
            {isDead ? (
              <DeadEyes lx={48} rx={64} y={48} size={3.8} color="#78350f" />
            ) : (
              <>
                <circle cx="48" cy="48" r="3" fill="#451a03" />
                <circle cx="64" cy="48" r="3" fill="#451a03" />
                <circle cx="49" cy="47" r="1" fill="#ffffff" />
                <circle cx="65" cy="47" r="1" fill="#ffffff" />
              </>
            )}
            {/* Escudo dorado suave */}
            <path d="M15 66 L43 66 L43 88 C43 101 29 109 29 109 C29 109 15 101 15 88 Z" fill="#d97706" />
            <path d="M17 67 L41 67 L41 87 C41 98 29 106 29 106 C29 106 17 98 17 87 Z" fill="#fbbf24" />
            <path d="M23 73 L35 73 L35 87 C35 93 29 98 29 98 C29 98 23 93 23 87 Z" fill="#fef3c7" />
          </g>
        );

      // 5. COMANDO (sin ojos X en muerte)
      case "comando":
        return (
          <g>
            {/* Torso blindado esmeralda */}
            <rect x="24" y="60" width="72" height="48" rx="17" fill="#047857" />
            <rect x="25" y="60" width="70" height="44" rx="16" fill="#059669" />
            <rect x="38" y="68" width="44" height="30" rx="9" fill="#064e3b" />
            <rect x="44" y="72" width="32" height="5" rx="2.5" fill="#10b981" opacity="0.45" />
            {/* Casco esmeralda suave */}
            <path d="M32 52 C32 23 88 23 88 52 L84 64 L36 64 Z" fill="#059669" />
            <path d="M34 50 C34 26 86 26 86 50 L82 61 L38 61 Z" fill="#10b981" />
            <path d="M46 31 Q60 26 74 31" fill="none" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
            {/* Visor táctico */}
            <path d="M40 42 L80 42 L76 54 L44 54 Z" fill={isDead ? "#064e3b" : "#34d399"} />
            {!isDead && (
              <line x1="46" y1="46" x2="70" y2="46" stroke="#ecfdf5" strokeWidth="3.2" strokeLinecap="round" />
            )}
            {/* Rifle de pulso */}
            <g transform={isAtk ? "translate(4 -6)" : isDeploy ? "translate(0 -5)" : undefined}>
              <rect x="16" y="78" width="84" height="15" rx="6" fill="#1e293b" />
              <rect x="17" y="79" width="82" height="10" rx="4.5" fill="#334155" />
              <rect x="24" y="80.5" width="52" height="3" rx="1.5" fill="#64748b" opacity="0.7" />
              <rect x="84" y="81" width="14" height="8" rx="3.5" fill="#34d399" />
              <rect x="86" y="82.5" width="10" height="3" rx="1.5" fill="#d1fae5" opacity="0.85" />
              <circle cx="34" cy="85" r="4.8" fill="#0f172a" />
              {isAtk && (
                <polygon points="100,85 115,74 111,85 115,96" fill="#6ee7b7" />
              )}
            </g>
          </g>
        );

      // 6. TAXER (sin ojos X en muerte; sin boca salvo "O" amarilla al conjurar; manga ancha al lanzar)
      case "taxer":
        return (
          <g>
            {/* Túnica violeta en capas */}
            <path d="M30 58 L90 58 L100 112 L20 112 Z" fill="#4c1d95" />
            <path d="M33 58 L87 58 L95 110 L25 110 Z" fill="#5b21b6" />
            <path d="M48 58 L72 58 L68 112 L52 112 Z" fill="#c084fc" opacity="0.45" />
            <path d="M55 60 L65 60 L63 110 L57 110 Z" fill="#e9d5ff" opacity="0.35" />
            {/* Manga ancha de túnica al lanzar carta */}
            {isAtk && (
              <g>
                <path d="M78 62 L108 46 L114 68 L84 84 Z" fill="#4c1d95" />
                <path d="M80 63 L106 49 L111 66 L85 80 Z" fill="#6d28d9" />
              </g>
            )}
            {/* Capucha violeta */}
            <circle cx="60" cy="46" r="24.5" fill="#6d28d9" />
            <circle cx="59" cy="44.5" r="22.5" fill="#7c3aed" />
            <ellipse cx="53" cy="31" rx="10" ry="5" fill="#a78bfa" opacity="0.45" />
            <circle cx="60" cy="50" r="17" fill="#1e1b4b" />
            {/* Lentes dorados brillantes */}
            <circle cx="51" cy="48" r="7.5" fill={isDead ? "#64748b" : "#f59e0b"} />
            <circle cx="51" cy="47.5" r="5.8" fill={isDead ? "#94a3b8" : "#fde047"} />
            {!isDead && <circle cx="49" cy="45.5" r="2" fill="#ffffff" opacity="0.85" />}
            <circle cx="69" cy="48" r="7.5" fill={isDead ? "#64748b" : "#f59e0b"} />
            <circle cx="69" cy="47.5" r="5.8" fill={isDead ? "#94a3b8" : "#fde047"} />
            {!isDead && <circle cx="67" cy="45.5" r="2" fill="#ffffff" opacity="0.85" />}
            <rect x="58" y="46.5" width="4" height="3" rx="1" fill="#d97706" />
            {/* Boca en "O" pequeña toda amarilla + ondas al cielo SOLO al conjurar */}
            {isConjure && (
              <g>
                <ellipse cx="60" cy="60.5" rx="3.1" ry="3.9" fill="#fde047" />
                <path d="M48 16 Q60 9 72 16" fill="none" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
                <path d="M42 10 Q60 1 78 10" fill="none" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              </g>
            )}
            {/* Carta dorada en mano */}
            {!isAtk && (
              <g transform={isConjure ? "translate(2 -14)" : isDeploy ? "translate(0 -10)" : undefined}>
                <rect x="84" y="68" width="22" height="28" rx="5" transform="rotate(10 95 82)" fill="#f59e0b" />
                <rect x="85.5" y="69.5" width="19" height="25" rx="4" transform="rotate(10 95 82)" fill="#fbbf24" />
                <circle cx="95" cy="82" r="5" fill="#fef08a" />
              </g>
            )}
          </g>
        );

      // 7. ESTRATEGA — Torso tipo Comando, rostro humano con banda verde, expresión de FF y bandera
      case "estratega":
        return (
          <g>
            {/* Torso estilo Comando */}
            <rect x="20" y="60" width="66" height="48" rx="16" fill="#047857" />
            <rect x="21" y="60" width="64" height="44" rx="15" fill="#059669" />
            <rect x="32" y="68" width="42" height="30" rx="9" fill="#064e3b" />
            <rect x="37" y="72" width="32" height="4.5" rx="2" fill="#10b981" opacity="0.45" />
            {/* Cabeza humana color piel con sombreado cálido */}
            <circle cx="53" cy="42" r="20.5" fill="#e5a87c" />
            <circle cx="52.5" cy="41" r="19" fill="#f7c8a0" />
            <ellipse cx="47" cy="36" rx="8" ry="5" fill="#fde3cb" opacity="0.55" />
            {/* Banda verde en la frente */}
            <path d="M31 33 L19 39 L23 45 L33 38 Z" fill="#15803d" />
            <rect x="31" y="29" width="44" height="10" rx="4.5" fill="#15803d" />
            <rect x="32" y="29.5" width="42" height="7" rx="3.5" fill="#22c55e" />
            {/* Expresión seria de FF */}
            {isDead ? (
              <DeadEyes lx={45} rx={61} y={48} size={3.8} color="#3f2718" />
            ) : (
              <>
                <path d="M39 42 L49 45 M67 42 L57 45" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
                <circle cx="45" cy="48" r="2.8" fill="#1e293b" />
                <circle cx="61" cy="48" r="2.8" fill="#1e293b" />
                <circle cx="46" cy="47" r="1" fill="#ffffff" />
                <circle cx="62" cy="47" r="1" fill="#ffffff" />
              </>
            )}
            <path
              d={isConjure || isDeploy ? "M44 53 Q53 62 62 53 Z" : "M46 55 L60 55"}
              fill={isConjure || isDeploy ? "#991b1b" : "none"}
              stroke="#7c2d12"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {isConjure && (
              <g>
                <path d="M41 13 Q53 6 65 13" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
                <path d="M35 7 Q53 -2 71 7" fill="none" stroke="#a7f3d0" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
              </g>
            )}
            {/* Bandera (mástil marrón + pabellón verde oscuro) */}
            {!isAtk && (
              <g
                className={isConjure ? "animate-flag-wave" : undefined}
                style={isConjure ? { transformOrigin: "88px 98px" } : undefined}
                transform={isDeploy && !isConjure ? "translate(0 -8)" : undefined}
              >
                <line x1="88" y1="22" x2="88" y2="106" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="87" y1="24" x2="87" y2="104" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
                <circle cx="88" cy="21" r="4" fill="#fbbf24" />
                <circle cx="87" cy="20" r="1.5" fill="#fef9c3" />
                <rect x="91" y="25" width="25" height="20" rx="3" fill="#14532d" />
                <rect x="92" y="26" width="23" height="16" rx="2.5" fill="#166534" />
                <rect x="94" y="33.5" width="19" height="3" rx="1.5" fill="#4ade80" opacity="0.8" />
              </g>
            )}
          </g>
        );

      // 8. FF (marseo)
      case "marseo":
        return (
          <g>
            {/* Torso carmesí */}
            <path d="M30 56 L90 56 L84 110 L36 110 Z" fill="#9f1239" />
            <path d="M32 57 L88 57 L82 108 L38 108 Z" fill="#be123c" />
            <path d="M44 64 L76 64 L72 96 L48 96 Z" fill="#881337" />
            {/* Cabeza */}
            <circle cx="60" cy="42" r="20.5" fill="#fb7185" />
            <circle cx="59.5" cy="41" r="19" fill="#fda4af" />
            <ellipse cx="54" cy="36" rx="8" ry="5" fill="#ffe4e6" opacity="0.55" />
            <rect x="38" y="29.5" width="44" height="10" rx="4.5" fill="#e11d48" />
            <rect x="40" y="30.5" width="40" height="4" rx="2" fill="#fb7185" opacity="0.65" />
            {isDead ? (
              <DeadEyes lx={52} rx={68} y={48} size={4} color="#4c0519" />
            ) : (
              <>
                <path d="M46 42 L56 45 M74 42 L64 45" stroke="#4c0519" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="52" cy="48" r="3" fill="#1e293b" />
                <circle cx="68" cy="48" r="3" fill="#1e293b" />
                <circle cx="53" cy="47" r="1" fill="#ffffff" />
                <circle cx="69" cy="47" r="1" fill="#ffffff" />
              </>
            )}
            <path
              d={isDeploy ? "M50 53 Q60 61 70 53 Z" : "M52 55 L68 55"}
              fill={isDeploy ? "#881337" : "none"}
              stroke="#881337"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Puños esculpidos sin contornos negros */}
            <g>
              <rect x={isExcited ? 6 : 10} y={isDeploy ? 44 : isAtk ? 46 : 64} width="28" height="32" rx="11" fill="#e11d48" />
              <rect x={isExcited ? 8 : 12} y={isDeploy ? 45 : isAtk ? 47 : 65} width="24" height="27" rx="9.5" fill="#fb7185" />
              <rect x={isExcited ? 11 : 15} y={isDeploy ? 48 : isAtk ? 50 : 68} width="6" height="16" rx="3" fill="#fecdd3" opacity="0.65" />
            </g>
            <g>
              <rect x={isExcited ? 86 : 82} y={isDeploy ? 44 : isAtk ? 38 : 64} width="28" height="32" rx="11" fill="#be123c" />
              <rect x={isExcited ? 88 : 84} y={isDeploy ? 45 : isAtk ? 39 : 65} width="24" height="27" rx="9.5" fill="#f43f5e" />
              <rect x={isExcited ? 91 : 87} y={isDeploy ? 48 : isAtk ? 42 : 68} width="6" height="16" rx="3" fill="#fda4af" opacity="0.65" />
            </g>
          </g>
        );

      // 9. MÉDICO CALMANTE
      case "medico_calmante":
        return (
          <g>
            {/* Cuerpo blanco-celeste suave */}
            <ellipse cx="60" cy="78" rx="32.5" ry="34.5" fill="#bae6fd" />
            <ellipse cx="59" cy="76.5" rx="30.5" ry="32.5" fill="#e0f2fe" />
            <path d="M32 82 Q60 96 88 82 L84 106 Q60 114 36 106 Z" fill="#0891b2" />
            <path d="M35 84 Q60 96 85 84 L82 103 Q60 110 38 103 Z" fill="#06b6d4" />
            {/* Cruz curativa luminosa */}
            <rect x="55" y="72" width="10" height="24" rx="3.5" fill="#67e8f9" />
            <rect x="48" y="79" width="24" height="10" rx="3.5" fill="#67e8f9" />
            <rect x="57" y="74" width="6" height="20" rx="2" fill="#ecfeff" opacity="0.7" />
            {/* Cabeza y visor */}
            <circle cx="60" cy="42" r="22.5" fill="#cbd5e1" />
            <circle cx="59" cy="40.5" r="21" fill="#f8fafc" />
            <rect x="42" y="34" width="36" height="18" rx="9" fill="#0e7490" />
            <rect x="44" y="35.5" width="32" height="15" rx="7.5" fill="#155e75" />
            {isDead ? (
              <DeadEyes lx={52} rx={68} y={43} size={3.8} color="#67e8f9" />
            ) : (
              <>
                <path d="M48 44 Q52 39 56 44" fill="none" stroke="#67e8f9" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M64 44 Q68 39 72 44" fill="none" stroke="#67e8f9" strokeWidth="3.2" strokeLinecap="round" />
              </>
            )}
            {/* Esfera curativa flotante */}
            {!isAtk && (
              <g>
                {isDeploy && (
                  <circle cx="96" cy="34" r="21" fill="#34d399" opacity="0.25" />
                )}
                <circle cx="96" cy={isDeploy ? 34 : 54} r={isDeploy ? 13.5 : 11.5} fill="#10b981" />
                <circle cx="95" cy={isDeploy ? 33 : 53} r={isDeploy ? 11 : 9.2} fill="#34d399" />
                <circle cx="92" cy={isDeploy ? 30 : 50} r="4" fill="#d1fae5" />
              </g>
            )}
          </g>
        );

      // 10. ASESIN
      case "asesin":
        return (
          <g>
            {/* Dagas carmesí con filo brillante */}
            <g transform={isExcited ? "translate(-4 -10) rotate(-18 30 68)" : undefined}>
              <path d="M12 52 L42 74 L34 82 Z" fill="#e11d48" />
              <path d="M15 55 L40 73 L36 77 Z" fill="#fda4af" opacity="0.7" />
            </g>
            <g transform={isExcited ? "translate(4 -10) rotate(18 90 68)" : undefined}>
              <path d="M108 52 L78 74 L86 82 Z" fill="#e11d48" />
              <path d="M105 55 L80 73 L84 77 Z" fill="#fda4af" opacity="0.7" />
            </g>
            {/* Cuerpo sombra */}
            <path d="M38 62 L82 62 L76 112 L44 112 Z" fill="#1e1b4b" />
            <path d="M44 65 L76 65 L72 109 L48 109 Z" fill="#312e81" opacity="0.65" />
            {/* Bufanda carmesí */}
            <path d="M34 62 Q60 72 86 62 L98 78 L80 78 Q60 80 34 72 Z" fill="#be123c" />
            <path d="M36 63 Q60 72 84 63 L93 74 L78 74 Q60 77 36 70 Z" fill="#f43f5e" />
            {/* Capucha ninja */}
            <path d="M34 56 C34 26 60 15 60 15 C60 15 86 26 86 56 Z" fill="#312e81" />
            <path d="M38 54 C38 29 60 19 60 19 C60 19 82 29 82 54 Z" fill="#4338ca" opacity="0.6" />
            <rect x="42" y="40" width="36" height="14" rx="5.5" fill="#090814" />
            {isDead ? (
              <DeadEyes lx={51} rx={69} y={47} size={3.6} color="#fb7185" />
            ) : (
              <>
                <polygon points="46,45 57,47 47,51" fill="#fb7185" />
                <polygon points="74,45 63,47 73,51" fill="#fb7185" />
                <circle cx="50" cy="47.5" r="1.2" fill="#ffe4e6" />
                <circle cx="70" cy="47.5" r="1.2" fill="#ffe4e6" />
              </>
            )}
          </g>
        );

      // 11. BASTIÓN ORBITAL (sin ojos X en muerte)
      case "bastion_orbital":
        return (
          <g>
            <ellipse cx="60" cy="68" rx="50" ry="18" fill="none" stroke="#34d399" strokeWidth="2.8" strokeDasharray="8 6" opacity="0.85" />
            {/* Satélites orbitales */}
            <circle cx={isExcited ? 18 : 14} cy={isExcited ? 48 : 66} r="8.5" fill="#059669" />
            <circle cx={isExcited ? 17 : 13} cy={isExcited ? 47 : 65} r="6" fill="#34d399" />
            <circle cx={isExcited ? 102 : 106} cy={isExcited ? 48 : 70} r="8.5" fill="#059669" />
            <circle cx={isExcited ? 101 : 105} cy={isExcited ? 47 : 69} r="6" fill="#34d399" />
            {/* Fortaleza hexagonal en capas */}
            <polygon points="60,23 93,42 93,90 60,111 27,90 27,42" fill="#065f46" />
            <polygon points="60,26 90,43 90,89 60,108 30,89 30,43" fill="#047857" />
            <polygon points="60,34 82,46 82,84 60,98 38,84 38,46" fill="#10b981" />
            <polygon points="60,34 82,46 60,58 38,46" fill="#6ee7b7" opacity="0.45" />
            {/* Núcleo central luminoso */}
            <circle cx="60" cy="66" r={isExcited ? 20 : 17} fill={isDead ? "#475569" : "#d1fae5"} />
            <circle cx="60" cy="66" r={isExcited ? 13 : 10} fill={isDead ? "#1e293b" : "#34d399"} />
            {!isDead && <circle cx="57" cy="63" r="4" fill="#ffffff" opacity="0.9" />}
          </g>
        );

      // 12. COLOSO DE MAGMA — Piedra flameante de magma en brazo derecho
      case "coloso_magma":
        return (
          <g>
            {/* Hombros/puños volcánicos */}
            <circle cx={isExcited ? 18 : 22} cy={isExcited ? 58 : 82} r="15.5" fill="#451a03" />
            <circle cx={isExcited ? 18 : 22} cy={isExcited ? 58 : 82} r={isExcited ? 10.5 : 9} fill="#f97316" />
            <circle cx={isExcited ? 17 : 21} cy={isExcited ? 56 : 80} r="4" fill="#fde047" opacity="0.8" />
            <circle cx={isExcited ? 100 : 96} cy={isExcited ? 58 : 82} r="15.5" fill="#451a03" />
            <circle cx={isExcited ? 100 : 96} cy={isExcited ? 58 : 82} r={isExcited ? 10.5 : 9} fill="#f97316" />
            <circle cx={isExcited ? 99 : 95} cy={isExcited ? 56 : 80} r="4" fill="#fde047" opacity="0.8" />
            {/* Cuerpo de basalto facetado */}
            <path d="M30 40 L48 24 L72 24 L90 40 L94 106 L26 106 Z" fill="#292524" />
            <path d="M33 41 L49 27 L71 27 L87 41 L88 96 L32 96 Z" fill="#44403c" opacity="0.65" />
            <path d="M44 36 L54 58 L46 82 M76 36 L66 60 L74 86" fill="none" stroke="#f97316" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M44 36 L54 58 L46 82 M76 36 L66 60 L74 86" fill="none" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
            {/* Cristal de magma central */}
            <polygon points="60,62 76,78 60,96 44,78" fill="#ea580c" />
            <polygon points="60,65 72,78 60,92 48,78" fill={isExcited ? "#fef08a" : "#fbbf24"} />
            <polygon points="60,69 66,78 60,86 54,78" fill="#ffffff" opacity="0.65" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={48} size={4.5} color="#fde047" />
            ) : (
              <>
                <polygon points="44,44 56,48 46,54" fill="#fde047" />
                <polygon points="76,44 64,48 74,54" fill="#fde047" />
              </>
            )}
            {/* Piedra flameante de magma en brazo derecho */}
            {!isAtk && (
              <g transform={isDeploy ? "translate(0 -14)" : undefined}>
                <path
                  d="M100 49 C108 54 114 62 113 72 C112 80 105 86 98 86 C90 86 84 79 84 71 C84 61 91 54 100 49 Z"
                  fill="#f97316"
                  opacity="0.82"
                />
                <polygon points="93,57 106,56 111,67 107,79 95,81 87,73 88,63" fill="#292524" />
                <polygon points="94,59 104,58 108,67 105,76 96,78 90,71 91,64" fill="#44403c" opacity="0.6" />
                <path d="M93 63 L99 69 L95 76 M99 69 L106 66" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="99" cy="69" r="2.6" fill="#fef08a" />
              </g>
            )}
          </g>
        );

      // 13. YETI — Ojos "> <" al desplegarse o atacar
      case "yeti":
        return (
          <g>
            {/* Cuernos de hielo cristalinos */}
            <path d="M36 38 L22 18 L46 28 Z" fill="#0284c7" />
            <path d="M35 35 L25 21 L44 29 Z" fill="#7dd3fc" />
            <path d="M84 38 L98 18 L74 28 Z" fill="#0284c7" />
            <path d="M85 35 L95 21 L76 29 Z" fill="#7dd3fc" />
            {/* Pelaje blanco-celeste suave */}
            <path d="M24 58 C20 29 100 29 96 58 L104 108 L16 108 Z" fill="#bae6fd" />
            <path d="M26 57 C23 32 97 32 94 57 L101 106 L19 106 Z" fill="#e0f2fe" />
            <ellipse cx="60" cy="86" rx="24" ry="20" fill="#bae6fd" opacity="0.85" />
            <ellipse cx="60" cy="83" rx="16" ry="13" fill="#f0f9ff" opacity="0.65" />
            {/* Rostro azul hielo */}
            <rect x="38" y="38" width="44" height="28" rx="13" fill="#0369a1" />
            <rect x="40" y="39.5" width="40" height="25" rx="11.5" fill="#0284c7" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={49} size={4.2} color="#e0f2fe" />
            ) : isExcited ? (
              <g stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path d="M45 45 L53 49 L45 53" />
                <path d="M75 45 L67 49 L75 53" />
              </g>
            ) : (
              <>
                <circle cx="50" cy="49" r="4.6" fill="#e0f2fe" />
                <circle cx="70" cy="49" r="4.6" fill="#e0f2fe" />
                <circle cx="51" cy="48" r="1.8" fill="#ffffff" />
                <circle cx="71" cy="48" r="1.8" fill="#ffffff" />
              </>
            )}
            {isExcited ? (
              <ellipse cx="60" cy="59" rx="9" ry="5.5" fill="#0f172a" />
            ) : (
              <path d="M48 60 L53 54 L58 60 L62 60 L67 54 L72 60" fill="#ffffff" />
            )}
            {isExcited && (
              <>
                <circle cx="14" cy="54" r="10.5" fill="#bae6fd" />
                <circle cx="13.5" cy="53" r="8.5" fill="#f0f9ff" />
                <circle cx="106" cy="54" r="10.5" fill="#bae6fd" />
                <circle cx="105.5" cy="53" r="8.5" fill="#f0f9ff" />
              </>
            )}
          </g>
        );

      // 14. TITANIUM (sin ojos X en muerte; escudo IZQ, espada DER)
      case "titanium":
        return (
          <g>
            <polygon points="60,8 106,34 106,92 60,118 14,92 14,34" fill="none" stroke="#fbbf24" strokeWidth={isDeploy ? 4 : 2.5} opacity={isDeploy ? 0.95 : 0.55} />
            {/* Capa azul real */}
            <path d="M32 54 L88 54 L98 112 L22 112 Z" fill="#1e3a8a" />
            {/* Armadura plateada en capas */}
            <path d="M34 52 L86 52 L80 106 L40 106 Z" fill="#94a3b8" />
            <path d="M36 53 L84 53 L79 103 L41 103 Z" fill="#cbd5e1" />
            <path d="M52 52 L68 52 L64 104 L56 104 Z" fill="#f8fafc" />
            {/* Cresta dorada */}
            <path d="M60 13 L69 32 L51 32 Z" fill="#f59e0b" />
            <path d="M60 16 L66 31 L54 31 Z" fill="#fde047" />
            {/* Yelmo plateado */}
            <path d="M36 48 C36 23 84 23 84 48 L78 60 L42 60 Z" fill="#cbd5e1" />
            <path d="M38 47 C38 26 82 26 82 47 L77 58 L43 58 Z" fill="#e2e8f0" />
            <path d="M48 30 Q60 26 72 30" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.75" />
            {/* Visor en T */}
            <path
              d="M44 42 L76 42 L74 49 L64 49 L64 56 L56 56 L56 49 L46 49 Z"
              fill={isDead ? "#334155" : "#38bdf8"}
            />
            {!isDead && <rect x="48" y="43.5" width="24" height="2.4" rx="1.2" fill="#e0f2fe" opacity="0.85" />}
            {/* Escudo a la IZQUIERDA */}
            <path d="M14 62 L46 62 L46 90 C46 104 30 112 30 112 C30 112 14 104 14 90 Z" fill="#d97706" />
            <path d="M16 63 L44 63 L44 89 C44 101 30 109 30 109 C30 109 16 101 16 89 Z" fill="#fbbf24" />
            <path d="M22 70 L38 70 L38 88 C38 96 30 102 30 102 C30 102 22 96 22 88 Z" fill="#38bdf8" />
            <path d="M25 73 L33 73 L33 87 C33 92 30 96 30 96 C27 94 25 90 25 87 Z" fill="#bae6fd" opacity="0.65" />
            {/* Espada a la DERECHA */}
            {!isAtk && (
              <g transform={isDeploy ? "translate(-36 16) rotate(-52 96 76)" : undefined}>
                <polygon points="96,23 102.5,34 100.5,76 91.5,76 89.5,34" fill="#0284c7" />
                <polygon points="96,25 101,34 99,75 93,75 91,34" fill="#38bdf8" />
                <polygon points="96,27 98.5,34 97.5,74 94.5,74 93.5,34" fill="#e0f2fe" opacity="0.8" />
                <rect x="84" y="74" width="24" height="6" rx="3" fill="#fbbf24" />
                <rect x="86" y="75" width="20" height="2" rx="1" fill="#fef08a" opacity="0.85" />
                <rect x="93" y="80" width="6" height="14" rx="2.5" fill="#1e3a8a" />
              </g>
            )}
            {isDeploy && (
              <g>
                <circle cx="44" cy="76" r="11" fill="#fef08a" opacity="0.85" />
                <path d="M44 60 L44 68 M44 84 L44 92 M28 76 L36 76 M52 76 L60 76" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
              </g>
            )}
          </g>
        );

      // 15. DRON (sin ojos X en muerte)
      case "drone_token":
      default:
        return (
          <g>
            <ellipse cx="22" cy={isExcited ? 56 : 64} rx="12" ry="6" fill="#0284c7" />
            <ellipse cx="22" cy={isExcited ? 55 : 63} rx="9.5" ry="4" fill="#38bdf8" />
            <ellipse cx="98" cy={isExcited ? 56 : 64} rx="12" ry="6" fill="#0284c7" />
            <ellipse cx="98" cy={isExcited ? 55 : 63} rx="9.5" ry="4" fill="#38bdf8" />
            <rect x="58.5" y="24" width="3" height="14" rx="1.5" fill="#94a3b8" />
            <circle cx="60" cy="20" r="6" fill="#06b6d4" />
            <circle cx="58.5" cy="18.5" r="2.5" fill="#cffafe" />
            <circle cx="60" cy="66" r="28.5" fill="#cbd5e1" />
            <circle cx="59" cy="64.5" r="26.5" fill="#f8fafc" />
            <path d="M36 58 Q60 48 84 58" fill="none" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="60" cy="68" r="14.5" fill="#0f172a" />
            {isDead ? (
              <circle cx="60" cy="68" r="8" fill="#334155" />
            ) : (
              <>
                <circle cx="60" cy="68" r={isAtk ? 11 : 8.5} fill={isAtk ? "#f43f5e" : "#38bdf8"} />
                <circle cx="63" cy="65" r="3" fill="#e0f2fe" />
              </>
            )}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 126"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {renderCharacter()}
    </svg>
  );
}
