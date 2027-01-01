"use client";

import React from "react";

export type SpriteAnimState = "idle" | "deploy" | "attacking" | "dead";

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
  color = "#0b0916",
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
 * Sprites vectoriales originales con 4 estados limpios dentro de viewBox 120×126:
 * - idle: postura base
 * - deploy: entrada triunfal (alas/brazos abiertos, grito de guerra)
 * - attacking: gesto claro de ataque sin desalineaciones
 * - dead: ojos con X de K.O.
 */
export function CharacterSprite({
  cardId,
  animState = "idle",
  className = "h-full w-full",
}: CharacterSpriteProps) {
  const ink = "#0b0916";
  const isDeploy = animState === "deploy";
  const isAtk = animState === "attacking";
  const isDead = animState === "dead";
  const isExcited = isDeploy || isAtk;

  const renderCharacter = (): React.ReactNode => {
    switch (cardId) {
      // 1. POLLO
      case "pollo":
        return (
          <g>
            <path d="M48 102 L44 114 M48 110 L40 114 M48 110 L52 115" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M72 102 L76 114 M72 110 L68 115 M72 110 L80 114" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M52 34 C48 20 58 18 60 28 C64 16 74 20 70 32 C76 26 82 34 73 40 Z" fill="#f43f5e" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <ellipse
              cx={isExcited ? 22 : 30}
              cy={isExcited ? 60 : 74}
              rx="11"
              ry="15"
              transform={`rotate(${isExcited ? -48 : -18} ${isExcited ? 22 : 30} ${isExcited ? 60 : 74})`}
              fill="#e2e8f0"
              stroke={ink}
              strokeWidth="3.2"
            />
            <ellipse
              cx={isExcited ? 98 : 90}
              cy={isExcited ? 60 : 74}
              rx="11"
              ry="15"
              transform={`rotate(${isExcited ? 48 : 18} ${isExcited ? 98 : 90} ${isExcited ? 60 : 74})`}
              fill="#e2e8f0"
              stroke={ink}
              strokeWidth="3.2"
            />
            <ellipse cx="60" cy="72" rx="31" ry="33" fill="#f8fafc" stroke={ink} strokeWidth="3.5" />
            <ellipse cx="52" cy="64" rx="14" ry="16" fill="#ffffff" opacity="0.65" />
            <rect x="37" y="47" width="46" height="16" rx="8" fill="#0ea5e9" stroke={ink} strokeWidth="3" />
            <rect x="42" y="50" width="22" height="5" rx="2.5" fill="#bae6fd" opacity="0.85" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={55} size={4} />
            ) : (
              <>
                <circle cx="50" cy="55" r="3.5" fill={ink} />
                <circle cx="70" cy="55" r="3.5" fill={ink} />
                <circle cx="51" cy="54" r="1.2" fill="#ffffff" />
                <circle cx="71" cy="54" r="1.2" fill="#ffffff" />
              </>
            )}
            {isExcited ? (
              <>
                <path d="M51 64 L69 64 L60 80 Z" fill="#fb923c" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
                <circle cx="60" cy="70" r="3.8" fill={isAtk ? "#38bdf8" : "#991b1b"} />
              </>
            ) : (
              <path d="M53 66 L67 66 L60 77 Z" fill="#fb923c" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            )}
            <path d="M35 84 Q60 92 85 84 L82 93 Q60 100 38 93 Z" fill="#6366f1" stroke={ink} strokeWidth="2.8" />
          </g>
        );

      // 2. CORZEO
      case "corzeo":
        return (
          <g>
            <path d="M84 92 C108 86 112 62 96 58 C88 56 84 68 80 78 Z" fill="#818cf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M96 58 C105 58 106 67 100 72 L91 66 Z" fill="#e0e7ff" />
            <path d="M36 52 L24 18 L54 38 Z" fill="#6366f1" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M37 46 L31 28 L47 39 Z" fill="#38bdf8" />
            <path d="M84 52 L96 18 L66 38 Z" fill="#6366f1" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M83 46 L89 28 L73 39 Z" fill="#38bdf8" />
            <path d="M40 78 L80 78 L86 112 L34 112 Z" fill="#312e81" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M52 78 L68 78 L64 110 L56 110 Z" fill="#38bdf8" opacity="0.7" />
            {/* Brazos abiertos en deploy o apuntando en ataque */}
            {isDeploy && (
              <>
                <path d="M38 86 L18 70" stroke="#818cf8" strokeWidth="8" strokeLinecap="round" />
                <path d="M82 86 L102 70" stroke="#818cf8" strokeWidth="8" strokeLinecap="round" />
              </>
            )}
            <path d="M30 56 C30 36 90 36 90 56 C90 76 74 84 60 84 C46 84 30 76 30 56 Z" fill="#818cf8" stroke={ink} strokeWidth="3.4" />
            <path d="M44 68 Q60 62 76 68 Q68 82 60 82 Q52 82 44 68 Z" fill="#f1f5f9" />
            <circle cx="48" cy="45" r="8" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            <circle cx="72" cy="45" r="8" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            <line x1="56" y1="45" x2="64" y2="45" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={48} rx={72} y={61} size={4.2} />
            ) : (
              <>
                <ellipse cx="48" cy="61" rx="4" ry="5" fill={ink} />
                <ellipse cx="72" cy="61" rx="4" ry="5" fill={ink} />
                <circle cx="49.5" cy="59" r="1.5" fill="#fff" />
                <circle cx="73.5" cy="59" r="1.5" fill="#fff" />
              </>
            )}
            <polygon points="56,69 64,69 60,74" fill={ink} />
            {isAtk && (
              <g>
                <path d="M78 86 L102 72" stroke="#818cf8" strokeWidth="8" strokeLinecap="round" />
                <circle cx="105" cy="70" r="7" fill="#38bdf8" stroke={ink} strokeWidth="2.5" />
                <circle cx="105" cy="70" r="3.5" fill="#ffffff" />
              </g>
            )}
          </g>
        );

      // 3. FLYER
      case "flyer":
        return (
          <g>
            <path
              d={isExcited ? "M42 58 L6 26 L16 64 L10 80 L44 74 Z" : "M42 64 L10 40 L18 68 L12 80 L44 76 Z"}
              fill="#38bdf8"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d={isExcited ? "M78 58 L114 26 L104 64 L110 80 L76 74 Z" : "M78 64 L110 40 L102 68 L108 80 L76 76 Z"}
              fill="#38bdf8"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M48 98 L42 118 L54 108 Z" fill="#fbbf24" />
            <path d="M72 98 L78 118 L66 108 Z" fill="#fbbf24" />
            <ellipse cx="60" cy="78" rx="22" ry="26" fill="#0284c7" stroke={ink} strokeWidth="3.4" />
            <ellipse cx="60" cy="78" rx="12" ry="16" fill="#e0f2fe" />
            <circle cx="60" cy="48" r="22" fill="#f8fafc" stroke={ink} strokeWidth="3.4" />
            <rect x="38" y="38" width="20" height="16" rx="7" fill="#fbbf24" stroke={ink} strokeWidth="3" />
            <rect x="62" y="38" width="20" height="16" rx="7" fill="#fbbf24" stroke={ink} strokeWidth="3" />
            <line x1="58" y1="46" x2="62" y2="46" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={48} rx={72} y={46} size={4} />
            ) : (
              <>
                <circle cx="48" cy="46" r="3" fill={ink} />
                <circle cx="72" cy="46" r="3" fill={ink} />
              </>
            )}
            <path d={isDead ? "M53 63 Q60 58 67 63" : "M52 60 Q60 66 68 60"} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      // 4. FORJADOR — Martillo bien centrado dentro del viewBox
      case "forjador":
        return (
          <g>
            <g transform={isAtk ? "rotate(-28 84 80)" : isDeploy ? "translate(0 -8)" : undefined}>
              <line x1="94" y1="34" x2="94" y2="96" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
              <rect x="78" y="24" width="30" height="20" rx="5" fill="#f97316" stroke={ink} strokeWidth="3.2" />
              <rect x="83" y="29" width="20" height="5" rx="2" fill="#fde047" />
              {isAtk && <circle cx="93" cy="24" r="8" fill="#fde047" opacity="0.7" />}
            </g>
            <rect x="30" y="56" width="52" height="52" rx="14" fill="#92400e" stroke={ink} strokeWidth="3.5" />
            <rect x="38" y="64" width="36" height="36" rx="8" fill="#451a03" />
            <path d="M32 54 C32 24 80 24 80 54 Z" fill="#d97706" stroke={ink} strokeWidth="3.4" />
            <rect x="38" y="42" width="36" height="12" rx="5" fill="#fef08a" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={48} rx={64} y={48} size={3.8} />
            ) : (
              <>
                <circle cx="48" cy="48" r="3" fill={ink} />
                <circle cx="64" cy="48" r="3" fill={ink} />
              </>
            )}
            <path d="M16 66 L42 66 L42 88 C42 100 29 108 29 108 C29 108 16 100 16 88 Z" fill="#fbbf24" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M23 73 L35 73 L35 87 C35 93 29 98 29 98 C29 98 23 93 23 87 Z" fill="#fef3c7" />
          </g>
        );

      // 5. COMANDO
      case "comando":
        return (
          <g>
            <rect x="24" y="60" width="72" height="48" rx="16" fill="#059669" stroke={ink} strokeWidth="3.5" />
            <rect x="38" y="68" width="44" height="30" rx="8" fill="#064e3b" />
            <path d="M32 52 C32 24 88 24 88 52 L84 64 L36 64 Z" fill="#10b981" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M40 42 L80 42 L76 54 L44 54 Z" fill="#34d399" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={48} size={4} />
            ) : (
              <line x1="46" y1="46" x2="70" y2="46" stroke="#ecfdf5" strokeWidth="3" strokeLinecap="round" />
            )}
            <g transform={isAtk ? "translate(4 -6)" : isDeploy ? "translate(0 -5)" : undefined}>
              <rect x="16" y="78" width="84" height="14" rx="5" fill="#334155" stroke={ink} strokeWidth="3.2" />
              <rect x="84" y="81" width="14" height="8" rx="3" fill="#34d399" />
              <circle cx="34" cy="85" r="5" fill="#0f172a" />
              {isAtk && (
                <polygon points="100,85 114,75 110,85 114,95" fill="#6ee7b7" />
              )}
            </g>
          </g>
        );

      // 6. TAXER
      case "taxer":
        return (
          <g>
            <path d="M30 58 L90 58 L100 112 L20 112 Z" fill="#5b21b6" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M48 58 L72 58 L68 112 L52 112 Z" fill="#c084fc" opacity="0.45" />
            <circle cx="60" cy="46" r="24" fill="#7c3aed" stroke={ink} strokeWidth="3.5" />
            <circle cx="60" cy="50" r="17" fill="#1e1b4b" />
            <circle cx="51" cy="48" r="7.5" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <circle cx="69" cy="48" r="7.5" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <line x1="58.5" y1="48" x2="61.5" y2="48" stroke={ink} strokeWidth="2.8" />
            {isDead && <DeadEyes lx={51} rx={69} y={48} size={3.6} />}
            <path d={isDead ? "M52 63 Q60 58 68 63" : "M51 60 Q60 65 69 59"} fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
            <g transform={isAtk ? "translate(4 -16)" : isDeploy ? "translate(0 -10)" : undefined}>
              <rect x="84" y="68" width="22" height="28" rx="4" transform="rotate(10 95 82)" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
              <circle cx="95" cy="82" r="5" fill="#fef08a" />
            </g>
          </g>
        );

      // 7. ESTRATEGA — Holograma sin scale desfasado
      case "estratega":
        return (
          <g>
            <path d="M34 62 L86 62 L94 112 L26 112 Z" fill="#4c1d95" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M50 62 L70 62 L66 112 L54 112 Z" fill="#f8fafc" />
            <path d="M34 46 C34 22 86 22 86 46 L88 64 L32 64 Z" fill="#a855f7" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            <circle cx="60" cy="48" r="18" fill="#fde68a" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={53} rx={67} y={48} size={3.8} />
            ) : (
              <>
                <circle cx="53" cy="48" r="3" fill={ink} />
                <circle cx="67" cy="48" r="3" fill={ink} />
              </>
            )}
            <path d={isDead ? "M54 60 Q60 56 66 60" : "M54 57 Q60 61 66 57"} fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
            <g transform={isExcited ? "translate(0 -8)" : undefined}>
              <polygon
                points={isAtk ? "94,35 115,48 94,61 73,48" : "94,40 112,50 94,60 76,50"}
                fill={isAtk ? "#67e8f9" : "#22d3ee"}
                stroke={ink}
                strokeWidth="2.5"
              />
              <line x1="94" y1="60" x2="94" y2="74" stroke="#38bdf8" strokeWidth="3" strokeDasharray="3 3" />
            </g>
          </g>
        );

      // 8. MARSEO
      case "marseo":
        return (
          <g>
            <path d="M30 56 L90 56 L84 110 L36 110 Z" fill="#be123c" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M44 64 L76 64 L72 96 L48 96 Z" fill="#881337" />
            <circle cx="60" cy="42" r="20" fill="#fda4af" stroke={ink} strokeWidth="3.4" />
            <rect x="38" y="30" width="44" height="10" rx="4" fill="#f43f5e" stroke={ink} strokeWidth="2.8" />
            {isDead ? (
              <DeadEyes lx={52} rx={68} y={48} size={4} />
            ) : (
              <>
                <path d="M46 42 L56 45 M74 42 L64 45" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="52" cy="48" r="3" fill={ink} />
                <circle cx="68" cy="48" r="3" fill={ink} />
              </>
            )}
            <path d={isDeploy ? "M50 53 Q60 61 70 53 Z" : "M52 55 L68 55"} fill={isDeploy ? "#881337" : "none"} stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <rect
              x={isExcited ? 6 : 10}
              y={isDeploy ? 44 : isAtk ? 46 : 64}
              width="28"
              height="32"
              rx="10"
              fill="#fb7185"
              stroke={ink}
              strokeWidth="3.4"
            />
            <rect
              x={isExcited ? 86 : 82}
              y={isDeploy ? 44 : isAtk ? 38 : 64}
              width="28"
              height="32"
              rx="10"
              fill="#f43f5e"
              stroke={ink}
              strokeWidth="3.4"
            />
          </g>
        );

      // 9. MÉDICO CALMANTE — Orbe centrado sin scale desfasado
      case "medico_calmante":
        return (
          <g>
            <ellipse cx="60" cy="78" rx="32" ry="34" fill="#e0f2fe" stroke={ink} strokeWidth="3.5" />
            <path d="M32 82 Q60 96 88 82 L84 106 Q60 114 36 106 Z" fill="#06b6d4" stroke={ink} strokeWidth="3" />
            <rect x="55" y="72" width="10" height="24" rx="3" fill="#22d3ee" stroke={ink} strokeWidth="2.4" />
            <rect x="48" y="79" width="24" height="10" rx="3" fill="#22d3ee" stroke={ink} strokeWidth="2.4" />
            <circle cx="60" cy="42" r="22" fill="#f8fafc" stroke={ink} strokeWidth="3.5" />
            <rect x="42" y="34" width="36" height="18" rx="9" fill="#0e7490" stroke={ink} strokeWidth="2.8" />
            {isDead ? (
              <DeadEyes lx={52} rx={68} y={43} size={3.8} color="#67e8f9" />
            ) : (
              <>
                <path d="M48 44 Q52 39 56 44" fill="none" stroke="#67e8f9" strokeWidth="3" strokeLinecap="round" />
                <path d="M64 44 Q68 39 72 44" fill="none" stroke="#67e8f9" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
            <circle
              cx="96"
              cy={isExcited ? 42 : 54}
              r={isExcited ? 14 : 11}
              fill="#34d399"
              stroke={ink}
              strokeWidth="2.8"
            />
            <circle cx="92" cy={isExcited ? 38 : 50} r="4" fill="#d1fae5" />
          </g>
        );

      // 10. ASESIN
      case "asesin":
        return (
          <g>
            <g transform={isExcited ? "translate(-4 -10) rotate(-18 30 68)" : undefined}>
              <path d="M12 52 L42 74 L34 82 Z" fill="#f43f5e" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            </g>
            <g transform={isExcited ? "translate(4 -10) rotate(18 90 68)" : undefined}>
              <path d="M108 52 L78 74 L86 82 Z" fill="#f43f5e" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            </g>
            <path d="M38 62 L82 62 L76 112 L44 112 Z" fill="#1e1b4b" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M34 62 Q60 72 86 62 L98 78 L80 78 Q60 80 34 72 Z" fill="#e11d48" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            <path d="M34 56 C34 26 60 16 60 16 C60 16 86 26 86 56 Z" fill="#312e81" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="42" y="40" width="36" height="14" rx="5" fill="#090814" />
            {isDead ? (
              <DeadEyes lx={51} rx={69} y={47} size={3.6} color="#fb7185" />
            ) : (
              <>
                <polygon points="46,45 57,47 47,51" fill="#fb7185" />
                <polygon points="74,45 63,47 73,51" fill="#fb7185" />
              </>
            )}
          </g>
        );

      // 11. BASTIÓN ORBITAL
      case "bastion_orbital":
        return (
          <g>
            <ellipse cx="60" cy="68" rx="50" ry="18" fill="none" stroke="#34d399" strokeWidth="2.8" strokeDasharray="8 6" />
            <circle cx={isExcited ? 18 : 14} cy={isExcited ? 48 : 66} r="8" fill="#10b981" stroke={ink} strokeWidth="2.8" />
            <circle cx={isExcited ? 102 : 106} cy={isExcited ? 48 : 70} r="8" fill="#10b981" stroke={ink} strokeWidth="2.8" />
            <polygon points="60,24 92,42 92,90 60,110 28,90 28,42" fill="#065f46" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" />
            <polygon points="60,34 82,46 82,84 60,98 38,84 38,46" fill="#10b981" />
            <circle cx="60" cy="66" r={isExcited ? 19 : 16} fill="#ecfdf5" stroke={ink} strokeWidth="3.2" />
            {isDead ? (
              <DeadEyes lx={53} rx={67} y={66} size={3.6} />
            ) : (
              <circle cx="60" cy="66" r={isExcited ? 11 : 8} fill="#34d399" />
            )}
          </g>
        );

      // 12. COLOSO DE MAGMA
      case "coloso_magma":
        return (
          <g>
            <circle cx={isExcited ? 18 : 22} cy={isExcited ? 54 : 82} r="16" fill="#451a03" stroke={ink} strokeWidth="3.5" />
            <circle cx={isExcited ? 18 : 22} cy={isExcited ? 54 : 82} r={isExcited ? 11 : 9} fill="#f97316" />
            <circle cx={isExcited ? 102 : 98} cy={isExcited ? 54 : 82} r="16" fill="#451a03" stroke={ink} strokeWidth="3.5" />
            <circle cx={isExcited ? 102 : 98} cy={isExcited ? 54 : 82} r={isExcited ? 11 : 9} fill="#f97316" />
            <path d="M30 40 L48 24 L72 24 L90 40 L94 106 L26 106 Z" fill="#292524" stroke={ink} strokeWidth="3.8" strokeLinejoin="round" />
            <path d="M44 36 L54 58 L46 82 M76 36 L66 60 L74 86" fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
            <polygon points="60,64 74,78 60,94 46,78" fill={isExcited ? "#fef08a" : "#fbbf24"} stroke="#f97316" strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={48} size={4.5} color="#fde047" />
            ) : (
              <>
                <polygon points="44,44 56,48 46,54" fill="#fde047" />
                <polygon points="76,44 64,48 74,54" fill="#fde047" />
              </>
            )}
          </g>
        );

      // 13. YETI
      case "yeti":
        return (
          <g>
            <path d="M36 38 L22 18 L46 28 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M84 38 L98 18 L74 28 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M24 58 C20 30 100 30 96 58 L104 108 L16 108 Z" fill="#e0f2fe" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" />
            <ellipse cx="60" cy="86" rx="24" ry="20" fill="#bae6fd" />
            <rect x="38" y="38" width="44" height="28" rx="12" fill="#0284c7" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={50} rx={70} y={49} size={4.2} color="#e0f2fe" />
            ) : (
              <>
                <circle cx="50" cy="49" r="4.5" fill="#e0f2fe" />
                <circle cx="70" cy="49" r="4.5" fill="#e0f2fe" />
              </>
            )}
            <path d="M48 60 L53 54 L58 60 L62 60 L67 54 L72 60" fill="#ffffff" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
            {isExcited && (
              <>
                <circle cx="14" cy="54" r="10" fill="#e0f2fe" stroke={ink} strokeWidth="3" />
                <circle cx="106" cy="54" r="10" fill="#e0f2fe" stroke={ink} strokeWidth="3" />
              </>
            )}
          </g>
        );

      // 14. TITANIUM
      case "titanium":
        return (
          <g>
            <polygon points="60,8 106,34 106,92 60,118 14,92 14,34" fill="none" stroke="#fbbf24" strokeWidth={isDeploy ? 4 : 2.5} opacity={isDeploy ? 0.95 : 0.65} />
            <path d="M32 54 L88 54 L98 112 L22 112 Z" fill="#1e3a8a" stroke={ink} strokeWidth="3.4" />
            <path d="M34 52 L86 52 L80 106 L40 106 Z" fill="#cbd5e1" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M52 52 L68 52 L64 104 L56 104 Z" fill="#f8fafc" />
            <path d="M60 14 L68 32 L52 32 Z" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <path d="M36 48 C36 24 84 24 84 48 L78 60 L42 60 Z" fill="#e2e8f0" stroke={ink} strokeWidth="3.5" />
            {isDead ? (
              <DeadEyes lx={51} rx={69} y={46} size={4.2} color="#38bdf8" />
            ) : (
              <path d="M44 42 L76 42 L74 49 L64 49 L64 56 L56 56 L56 49 L46 49 Z" fill="#38bdf8" stroke={ink} strokeWidth="2.4" />
            )}
            {isExcited && (
              <path d="M26 76 L10 26 L22 22 L38 68 Z" fill="#38bdf8" stroke="#fef08a" strokeWidth="2.6" strokeLinejoin="round" />
            )}
            <path d="M74 62 L106 62 L106 90 C106 104 90 112 90 112 C90 112 74 104 74 90 Z" fill="#fbbf24" stroke={ink} strokeWidth="3.4" />
            <path d="M82 70 L98 70 L98 88 C98 96 90 102 90 102 C90 102 82 96 82 88 Z" fill="#38bdf8" />
          </g>
        );

      // 15. DRON
      case "drone_token":
      default:
        return (
          <g>
            <ellipse cx="22" cy={isExcited ? 56 : 64} rx="12" ry="6" fill="#38bdf8" stroke={ink} strokeWidth="3" />
            <ellipse cx="98" cy={isExcited ? 56 : 64} rx="12" ry="6" fill="#38bdf8" stroke={ink} strokeWidth="3" />
            <line x1="60" y1="24" x2="60" y2="38" stroke={ink} strokeWidth="3.5" />
            <circle cx="60" cy="20" r="6" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            <circle cx="60" cy="66" r="28" fill="#f1f5f9" stroke={ink} strokeWidth="3.6" />
            <path d="M36 58 Q60 48 84 58" fill="none" stroke="#38bdf8" strokeWidth="4" />
            <circle cx="60" cy="68" r="14" fill="#0f172a" stroke={ink} strokeWidth="3" />
            {isDead ? (
              <DeadEyes lx={56} rx={64} y={68} size={3.2} color="#38bdf8" />
            ) : (
              <>
                <circle cx="60" cy="68" r={isAtk ? 11 : 8} fill={isAtk ? "#f43f5e" : "#38bdf8"} />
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
