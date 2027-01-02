"use client";

import React from "react";

interface TrickArtworkProps {
  cardId: string;
  className?: string;
}

/**
 * Ilustraciones vectoriales estilo suave sin contornos negros agresivos
 * (capas de color, sombreado armónico y brillos limpios tipo copo de nieve).
 */
export function TrickArtwork({
  cardId,
  className = "h-full w-full",
}: TrickArtworkProps) {
  const renderArt = (): React.ReactNode => {
    switch (cardId) {
      // === TRUCOS ESTÁNDAR ===
      case "chispa_precisa":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#0ea5e9" opacity="0.16" />
            <circle cx="50" cy="50" r="24" fill="#38bdf8" opacity="0.14" />
            {/* Halo exterior suave de los rayos */}
            <path
              d="M18 32 L44 42 L34 56 L66 66 L54 80 L84 86"
              fill="none"
              stroke="#0284c7"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.35"
            />
            <path
              d="M18 32 L44 42 L34 56 L66 66 L54 80 L84 86"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M18 32 L44 42 L34 56 L66 66 L54 80 L84 86"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M78 16 L50 38 L66 50 L32 72 L18 84"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.3"
            />
            <path
              d="M78 16 L50 38 L66 50 L32 72 L18 84"
              fill="none"
              stroke="#fde047"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M78 16 L50 38 L66 50 L32 72 L18 84"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Chispitas cristalinas */}
            <circle cx="50" cy="48" r="4.5" fill="#ffffff" opacity="0.85" />
            <circle cx="28" cy="24" r="2.2" fill="#7dd3fc" />
            <circle cx="76" cy="68" r="2.4" fill="#fde047" />
          </g>
        );

      case "adrenalina":
        return (
          <g>
            {/* Emblema imponente de Adrenalina: núcleo dorado alado con rayo de sobrecarga */}
            <circle cx="50" cy="50" r="38" fill="#f59e0b" opacity="0.2" />
            <circle cx="50" cy="50" r="26" fill="#fde047" opacity="0.18" />
            {/* Alas de impulso doradas simétricas */}
            <path
              d="M44 48 L12 24 L20 44 L10 52 L28 58 L20 70 L44 62 Z"
              fill="#d97706"
            />
            <path
              d="M44 48 L17 29 L24 44 L16 51 L31 56 L25 65 L44 59 Z"
              fill="#f59e0b"
            />
            <path
              d="M44 49 L25 36 L30 46 L24 51 L36 55 Z"
              fill="#fde047"
              opacity="0.85"
            />
            <path
              d="M56 48 L88 24 L80 44 L90 52 L72 58 L80 70 L56 62 Z"
              fill="#d97706"
            />
            <path
              d="M56 48 L83 29 L76 44 L84 51 L69 56 L75 65 L56 59 Z"
              fill="#f59e0b"
            />
            <path
              d="M56 49 L75 36 L70 46 L76 51 L64 55 Z"
              fill="#fde047"
              opacity="0.85"
            />
            {/* Núcleo romboidal de poder */}
            <polygon points="50,14 68,50 50,86 32,50" fill="#ea580c" />
            <polygon points="50,18 64,50 50,82 36,50" fill="#facc15" />
            <polygon points="50,25 59,50 50,75 41,50" fill="#fef08a" />
            {/* Rayo central de ataque extra */}
            <polygon points="55,24 40,52 50,52 45,76 62,47 52,47" fill="#ffffff" />
            {/* Destellos energéticos */}
            <circle cx="50" cy="10" r="2.6" fill="#fef08a" />
            <circle cx="24" cy="20" r="2" fill="#fde047" />
            <circle cx="76" cy="20" r="2" fill="#fde047" />
          </g>
        );

      case "pulso":
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="#10b981" opacity="0.16" />
            <circle cx="50" cy="50" r="27" fill="#34d399" opacity="0.28" />
            <circle cx="50" cy="50" r="18" fill="#6ee7b7" opacity="0.4" />
            {/* Estrella principal suave con núcleo luminoso */}
            <polygon
              points="50,12 58.5,41.5 88,50 58.5,58.5 50,88 41.5,58.5 12,50 41.5,41.5"
              fill="#34d399"
              opacity="0.6"
            />
            <polygon
              points="50,16 57.5,42.5 84,50 57.5,57.5 50,84 42.5,57.5 16,50 42.5,42.5"
              fill="#a7f3d0"
            />
            <polygon
              points="50,25 55,45 75,50 55,55 50,75 45,55 25,50 45,45"
              fill="#ecfdf5"
            />
            <circle cx="50" cy="50" r="6.5" fill="#ffffff" />
          </g>
        );

      case "sobrecarga":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#6366f1" opacity="0.18" />
            <circle cx="50" cy="50" r="20" fill="#818cf8" opacity="0.15" />
            <path d="M50 18 A32 32 0 0 1 80 42" fill="none" stroke="#38bdf8" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M50 18 A32 32 0 0 1 80 42" fill="none" stroke="#bae6fd" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="84,25 89,50 65,44" fill="#38bdf8" />
            <polygon points="82,31 85,46 71,42" fill="#bae6fd" opacity="0.7" />
            <path d="M50 82 A32 32 0 0 1 20 58" fill="none" stroke="#c084fc" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M50 82 A32 32 0 0 1 20 58" fill="none" stroke="#f3e8ff" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="16,75 11,50 35,56" fill="#c084fc" />
            <polygon points="18,69 15,54 29,58" fill="#f3e8ff" opacity="0.7" />
            <circle cx="50" cy="50" r="5" fill="#e0e7ff" opacity="0.8" />
          </g>
        );

      case "descarga":
        return (
          <g>
            <circle cx="50" cy="52" r="36" fill="#f59e0b" opacity="0.18" />
            <circle cx="50" cy="52" r="24" fill="#fde047" opacity="0.18" />
            {/* Sombra cálida desplazada */}
            <polygon points="60,11 26,57 48,57 36,93 80,45 56,45" fill="#ea580c" opacity="0.55" />
            {/* Rayo dorado principal */}
            <polygon points="58,10 24,56 46,56 34,92 78,44 54,44" fill="#facc15" />
            {/* Faceta luminosa interior */}
            <polygon points="55,17 31,52 48,52 40,81 70,47 51,47" fill="#fef08a" />
            <polygon points="52,24 38,49 48,49 44,68 62,48 50,48" fill="#ffffff" opacity="0.75" />
          </g>
        );

      case "meteoro":
        return (
          <g transform="rotate(45 50 50)">
            {/* Envoltura de llamas exteriores 100% simétrica sin bordes negros */}
            <path
              d="M50 7 C54 19 57 25 60 21 C63 17 65 19 66 28 C72 40 77 52 77 63 C77 78.5 65 90 50 90 C35 90 23 78.5 23 63 C23 52 28 40 34 28 C35 19 37 17 40 21 C43 25 46 19 50 7 Z"
              fill="#f97316"
            />
            <path
              d="M50 17 C54 29 60 36 66 48 C69 54 70 58 70 63 C70 74.5 61 83 50 83 C39 83 30 74.5 30 63 C30 58 31 54 34 48 C40 36 46 29 50 17 Z"
              fill="#fbbf24"
            />
            <path
              d="M50 26 C53 36 58 43 62 52 C64 56 64 60 64 63 C64 71 58 77 50 77 C42 77 36 71 36 63 C36 60 36 56 38 52 C42 43 47 36 50 26 Z"
              fill="#fef08a"
              opacity="0.7"
            />
            <line x1="50" y1="22" x2="50" y2="43" stroke="#fef9c3" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="40" y1="32" x2="42" y2="47" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
            <line x1="60" y1="32" x2="58" y2="47" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
            {/* Bola de meteoro roja con volumen suave */}
            <circle cx="50" cy="63" r="18.5" fill="#b91c1c" />
            <circle cx="48.5" cy="61.5" r="16" fill="#dc2626" />
            <circle cx="44" cy="57" r="6" fill="#f97316" />
            <circle cx="43" cy="56" r="3" fill="#fde047" opacity="0.8" />
            <circle cx="57" cy="67" r="4.2" fill="#fb923c" />
            <circle cx="45" cy="70" r="2.8" fill="#7f1d1d" opacity="0.75" />
          </g>
        );

      case "trampolin":
        return (
          <g>
            <circle cx="50" cy="54" r="34" fill="#06b6d4" opacity="0.16" />
            {/* Flecha de impulso suave */}
            <path d="M50 14 L50 38 M38 26 L50 14 L62 26" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M50 14 L50 36 M40 24 L50 14 L60 24" fill="none" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Resorte metálico en capas */}
            <path d="M36 86 L64 76 L36 66 L64 56" fill="none" stroke="#64748b" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M36 86 L64 76 L36 66 L64 56" fill="none" stroke="#cbd5e1" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Plataforma turquesa con brillo */}
            <rect x="14" y="48" width="72" height="13" rx="6.5" fill="#0891b2" />
            <rect x="14" y="45" width="72" height="12" rx="6" fill="#06b6d4" />
            <rect x="22" y="47.5" width="56" height="4.2" rx="2.1" fill="#cffafe" opacity="0.9" />
          </g>
        );

      case "hierrizar":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#cbd5e1" opacity="0.18" />
            {/* Esfera metálica plateada con volumen por capas */}
            <circle cx="50" cy="50" r="28" fill="#64748b" />
            <circle cx="48.5" cy="48.5" r="25.5" fill="#cbd5e1" />
            <circle cx="44" cy="43" r="16" fill="#e2e8f0" opacity="0.85" />
            <circle cx="40" cy="39" r="8.5" fill="#ffffff" opacity="0.92" />
            <path d="M30 61 Q50 75 70 59" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
            {/* Destello plateado */}
            <polygon points="80,14 83.5,23.5 93,27 83.5,30.5 80,40 76.5,30.5 67,27 76.5,23.5" fill="#ffffff" />
            <circle cx="22" cy="74" r="2.8" fill="#e2e8f0" opacity="0.8" />
          </g>
        );

      case "furtivador":
        return (
          <g>
            <circle cx="50" cy="52" r="36" fill="#94a3b8" opacity="0.14" />
            {/* Nube de humo con capas suaves sin bordes negros */}
            <path
              d="M27 73 C17 73 11 65 13 55 C14 47 21 42 29 42 C32 30 43 23 55 25 C66 26 74 34 75 44 C83 45 89 52 88 60 C87 68 80 73 72 73 Z"
              fill="#94a3b8"
            />
            <path
              d="M28 69 C20 69 15 62 16 54 C18 47 24 43 31 43 C34 32 44 26 55 28 C64 29 71 36 72 45 C79 46 84 52 83 59 C82 65 77 69 70 69 Z"
              fill="#cbd5e1"
            />
            <path
              d="M34 46 C37 37 46 31 55 33 C62 34 67 39 68 46 C74 47 78 51 77 56 C76 60 72 63 67 63 H33 C27 63 23 59 24 54 C25 49 29 46 34 46 Z"
              fill="#e2e8f0"
              opacity="0.85"
            />
            <ellipse cx="47" cy="39" rx="11" ry="5.5" fill="#ffffff" opacity="0.72" />
          </g>
        );

      case "mordida":
        return (
          <g>
            <circle cx="52" cy="52" r="35" fill="#94a3b8" opacity="0.16" />
            {/* Mandíbula superior metálica suave */}
            <path
              d="M14 58 L58 18 L72 34 L63 40 L58 34 L50 45 L44 39 L38 50 L31 44 L25 55 Z"
              fill="#cbd5e1"
            />
            <path d="M18 55 L58 20 L66 29 L28 52 Z" fill="#f8fafc" opacity="0.8" />
            <path d="M25 55 L31 44 L38 50 L44 39 L50 45 L58 34 L63 40 L72 34 L67 39 L58 31 L50 42 L44 36 L38 47 L31 41 Z" fill="#64748b" opacity="0.45" />
            {/* Mandíbula inferior metálica suave */}
            <path
              d="M14 60 L28 56 L36 48 L43 57 L52 47 L60 56 L69 44 L76 52 L88 76 Z"
              fill="#94a3b8"
            />
            <path d="M24 62 L82 73 L74 58 L34 59 Z" fill="#64748b" opacity="0.6" />
            <path d="M28 56 L36 48 L43 57 L52 47 L60 56 L69 44 L74 51 L68 50 L60 60 L52 51 L43 61 L36 53 Z" fill="#e2e8f0" opacity="0.7" />
            {/* Remache de bisagra */}
            <circle cx="17" cy="59" r="5" fill="#475569" />
            <circle cx="17" cy="59" r="2.8" fill="#cbd5e1" />
            <circle cx="16" cy="58" r="1.2" fill="#ffffff" />
          </g>
        );

      case "cohete_fantastico":
        return (
          <g transform="rotate(24 50 50)">
            {/* Llama propulsora naranja-amarilla */}
            <path
              d="M36 69 L32 88 L40 83 L46 94 L52 85 L59 93 L64 82 L68 87 L64 69 Z"
              fill="#f97316"
            />
            <path
              d="M41 70 L39 82 L46 79 L50 88 L55 79 L61 82 L59 70 Z"
              fill="#fde047"
            />
            {/* Aletas laterales amarillas con sombra */}
            <path d="M31 50 C20 56 15 66 15 76 C22 71 27 67 33 66 Z" fill="#eab308" />
            <path d="M31 52 C23 57 19 64 18 72 C23 68 27 65 32 64 Z" fill="#fde047" />
            <path d="M69 50 C80 56 85 66 85 76 C78 71 73 67 67 66 Z" fill="#eab308" />
            <path d="M69 52 C77 57 81 64 82 72 C77 68 73 65 68 64 Z" fill="#fde047" />
            {/* Cuerpo del cohete rojo con volumen */}
            <path
              d="M50 8 C64 14 70 28 70 46 L68 70 C62 73 38 73 32 70 L30 46 C30 28 36 14 50 8 Z"
              fill="#dc2626"
            />
            <path
              d="M48 9 C59 15 64 28 64 46 L62 69 C56 71.5 39 71.5 34 69 L32 46 C32 28 37 15 48 9 Z"
              fill="#ef4444"
            />
            {/* Ventana panorámica blanca de la cabina */}
            <path d="M33 41 C33 27 40 16 50 12 C60 16 67 27 67 41 C61 44 39 44 33 41 Z" fill="#e2e8f0" />
            <path d="M35 40 C35 28 41 18 50 14 C59 18 65 28 65 40 C59 42.5 41 42.5 35 40 Z" fill="#f8fafc" />
            {/* Estructura amarilla de la cabina */}
            <rect x="46.5" y="18" width="7" height="25" rx="1.5" fill="#facc15" />
            <rect x="48" y="19" width="2.5" height="22" rx="1" fill="#fef08a" opacity="0.8" />
            <path d="M33 41 C33 30 37 21 43 16 L46 20 C41 24 38 32 38 41 Z" fill="#facc15" />
            <path d="M67 41 C67 30 63 21 57 16 L54 20 C59 24 62 32 62 41 Z" fill="#eab308" />
            {/* Banda roja superior y punta amarilla */}
            <path d="M38 19 C43 22 57 22 62 19 C59 14 55 11 50 9 C45 11 41 14 38 19 Z" fill="#ef4444" />
            <path d="M43 13 C46 15 54 15 57 13 C55 10 52.5 8.5 50 8 C47.5 8.5 45 10 43 13 Z" fill="#fde047" />
            {/* Aleta frontal central amarilla */}
            <path d="M50 51 C54.5 57 54.5 67 50 77 C45.5 67 45.5 57 50 51 Z" fill="#facc15" />
            <path d="M49 54 C51.5 59 51.5 66 49 73 C47.5 66 47.5 59 49 54 Z" fill="#fef08a" opacity="0.85" />
          </g>
        );

      // === ENTORNOS ===
      case "env_volcan":
        return (
          <g>
            <rect x="12" y="14" width="76" height="72" rx="16" fill="#2a120d" />
            <rect x="14" y="16" width="72" height="68" rx="14" fill="#3a1810" opacity="0.55" />
            {/* Nube de humo suave */}
            <circle cx="44" cy="24" r="7" fill="#78716c" opacity="0.55" />
            <circle cx="55" cy="21" r="8.5" fill="#a8a29e" opacity="0.5" />
            <circle cx="64" cy="26" r="5.5" fill="#78716c" opacity="0.45" />
            {/* Montaña volcánica 3D sin contorno negro */}
            <path d="M15 84 L32 48 L39 36 L61 36 L68 48 L85 84 Z" fill="#6b2c17" />
            <path d="M15 84 L32 48 L39 36 L49 36 L40 84 Z" fill="#4a1c0e" opacity="0.75" />
            {/* Cráter ardiente */}
            <ellipse cx="50" cy="36" rx="13" ry="5" fill="#f97316" />
            <ellipse cx="50" cy="35.5" rx="9" ry="2.8" fill="#fef08a" />
            {/* Lava espesa */}
            <path
              d="M40 38 C38 48 42 52 38 60 C35 66 30 72 28 82 L36 82 C38 72 44 64 45 55 C46 49 48 48 50 56 C52 64 49 72 52 82 L58 82 C57 70 59 62 56 51 C55 46 58 45 61 54 C64 63 66 72 70 82 L76 82 C72 70 67 58 63 48 C61 42 61 39 60 38 Z"
              fill="#f97316"
            />
            <path
              d="M42 39 C41 49 36 62 32 78 M50 39 C51 50 53 64 54 78 M58 39 C61 50 66 64 72 78"
              fill="none"
              stroke="#fde047"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="38" cy="27" r="2.6" fill="#fde047" />
            <circle cx="50" cy="22" r="2.2" fill="#fb923c" />
            <circle cx="62" cy="28" r="2.4" fill="#fde047" />
          </g>
        );

      case "env_lago_curativo":
        return (
          <g>
            <rect x="14" y="18" width="72" height="64" rx="14" fill="#083344" />
            <ellipse cx="50" cy="54" rx="30" ry="20" fill="#06b6d4" opacity="0.85" />
            <ellipse cx="50" cy="53" rx="22" ry="13.5" fill="#38bdf8" opacity="0.8" />
            <ellipse cx="50" cy="52" rx="12" ry="6.5" fill="#cffafe" opacity="0.9" />
            <path d="M28 40 Q50 32 72 40" fill="none" stroke="#a5f3fc" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
            <circle cx="34" cy="30" r="2.6" fill="#67e8f9" />
            <circle cx="67" cy="32" r="2.2" fill="#a5f3fc" />
          </g>
        );

      case "env_grieta_sismica":
        return (
          <g>
            <rect x="14" y="18" width="72" height="64" rx="14" fill="#5c4534" />
            <rect x="16" y="20" width="68" height="28" rx="12" fill="#735742" opacity="0.55" />
            {/* Grietas negras puras sin magma */}
            <path d="M52 18 L42 42 L60 56 L46 82" fill="none" stroke="#0c0a09" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M42 42 L20 52 M60 56 L80 62 M48 30 L68 26" fill="none" stroke="#0c0a09" strokeWidth="3.2" strokeLinecap="round" />
            {/* Piedras y fragmentos de roca */}
            <polygon points="22,28 32,24 36,33 25,36" fill="#78716c" />
            <polygon points="24,28 31,26 33,31 26,33" fill="#a8a29e" opacity="0.7" />
            <polygon points="66,68 78,64 81,74 69,76" fill="#57534e" />
            <polygon points="24,66 33,63 36,71 26,73" fill="#78716c" />
          </g>
        );

      case "env_santuario":
        return (
          <g>
            <rect x="14" y="18" width="72" height="64" rx="14" fill="#e2e8f0" />
            <line x1="50" y1="18" x2="50" y2="82" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="14" y1="50" x2="86" y2="50" stroke="#cbd5e1" strokeWidth="2" />
            <ellipse cx="50" cy="64" rx="26" ry="11" fill="#38bdf8" />
            <ellipse cx="50" cy="63" rx="16" ry="5" fill="#bae6fd" />
          </g>
        );

      case "env_niebla":
        return (
          <g>
            <circle cx="34" cy="56" r="20" fill="#64748b" opacity="0.88" />
            <circle cx="66" cy="58" r="19" fill="#94a3b8" opacity="0.88" />
            <circle cx="50" cy="44" r="22" fill="#cbd5e1" opacity="0.9" />
            <ellipse cx="46" cy="39" rx="10" ry="5" fill="#f1f5f9" opacity="0.6" />
            <ellipse cx="50" cy="68" rx="34" ry="10" fill="#475569" opacity="0.78" />
          </g>
        );

      case "env_nucleo_carga":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#f59e0b" opacity="0.14" />
            {[26, 50, 74].map((x) => (
              <g key={x}>
                <rect x={x - 7} y="16" width="14" height="68" rx="5" fill="#475569" />
                <rect x={x - 4} y="18" width="4" height="64" rx="2" fill="#94a3b8" opacity="0.6" />
                <rect x={x - 9} y="31" width="18" height="6.5" rx="3" fill="#fbbf24" />
                <rect x={x - 7} y="32.5" width="14" height="2" rx="1" fill="#fef08a" opacity="0.85" />
                <rect x={x - 9} y="60" width="18" height="6.5" rx="3" fill="#fbbf24" />
                <rect x={x - 7} y="61.5" width="14" height="2" rx="1" fill="#fef08a" opacity="0.85" />
              </g>
            ))}
            <path d="M22 48 L42 42 L54 54 L78 46" fill="none" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 48 L42 42 L54 54 L78 46" fill="none" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case "env_espinas":
        return (
          <g>
            <circle cx="50" cy="50" r="37" fill="#3f6212" opacity="0.2" />
            {/* 3 raíces/tallos entrelazados con espinas bien unidas a cada tallo */}
            {/* Tallo 1 (diagonal inferior izquierda → superior derecha) */}
            <path d="M14 78 Q46 54 86 22" fill="none" stroke="#3f6212" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M14 78 Q46 54 86 22" fill="none" stroke="#65a30d" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
            <polygon points="28,66 20,52 36,59" fill="#e11d48" />
            <polygon points="62,40 76,44 69,32" fill="#e11d48" />

            {/* Tallo 2 (diagonal superior izquierda → inferior derecha) */}
            <path d="M16 26 Q50 52 86 78" fill="none" stroke="#4d7c0f" strokeWidth="7" strokeLinecap="round" />
            <path d="M16 26 Q50 52 86 78" fill="none" stroke="#84cc16" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
            <polygon points="32,38 42,25 38,44" fill="#e11d48" />
            <polygon points="68,64 60,78 75,69" fill="#e11d48" />

            {/* Tallo 3 (tercera raíz ondulada horizontal/inferior cruzando el centro) */}
            <path d="M12 56 Q34 46 54 64 T88 50" fill="none" stroke="#365314" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M12 56 Q34 46 54 64 T88 50" fill="none" stroke="#65a30d" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <polygon points="48,60 44,76 56,64" fill="#f43f5e" />
            <polygon points="74,56 80,41 81,56" fill="#f43f5e" />
          </g>
        );

      // === ULTIMATES & APOYO ===
      case "ult_cataclismo":
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="#be123c" opacity="0.22" />
            <circle cx="50" cy="50" r="28" fill="#e11d48" opacity="0.35" />
            <circle cx="50" cy="50" r="20" fill="#f43f5e" />
            <circle cx="46" cy="46" r="11" fill="#fb7185" opacity="0.7" />
            <path d="M18 50 H82 M50 18 V82" stroke="#fde047" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="50" cy="50" r="7" fill="#fef08a" />
            <circle cx="50" cy="50" r="3.5" fill="#ffffff" />
          </g>
        );

      case "ult_protocolo":
        return (
          <g>
            {/* Gran cruz verde + de fondo suave */}
            <path
              d="M40 12 H60 V40 H88 V60 H60 V88 H40 V60 H12 V40 H40 Z"
              fill="#16a34a"
              opacity="0.92"
            />
            <path
              d="M43 15 H57 V43 H85 V57 H57 V85 H43 V57 H15 V43 H43 Z"
              fill="#22c55e"
            />
            {/* Figura del Dron protagonista en estilo suave sin contornos negros */}
            <ellipse cx="22" cy="54" rx="10" ry="5" fill="#0284c7" />
            <ellipse cx="22" cy="53" rx="8.5" ry="3.5" fill="#38bdf8" />
            <ellipse cx="78" cy="54" rx="10" ry="5" fill="#0284c7" />
            <ellipse cx="78" cy="53" rx="8.5" ry="3.5" fill="#38bdf8" />
            <rect x="48.5" y="22" width="3" height="12" rx="1.5" fill="#94a3b8" />
            <circle cx="50" cy="19" r="5" fill="#22d3ee" />
            <circle cx="48.5" cy="17.5" r="2" fill="#cffafe" />
            <circle cx="50" cy="54" r="22" fill="#cbd5e1" />
            <circle cx="49" cy="52.5" r="20" fill="#f8fafc" />
            <circle cx="50" cy="56" r="11" fill="#0f172a" />
            <circle cx="50" cy="56" r="6.5" fill="#38bdf8" />
            <circle cx="52.5" cy="53.5" r="2.4" fill="#e0f2fe" />
          </g>
        );

      case "ult_juicio":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#f59e0b" opacity="0.2" />
            <g transform="rotate(-24 50 50)">
              {/* Mango dorado suave */}
              <rect x="45" y="42" width="10" height="46" rx="4.5" fill="#b45309" />
              <rect x="46" y="42" width="6.5" height="44" rx="3" fill="#d97706" />
              <rect x="47.5" y="45" width="2.8" height="38" rx="1.4" fill="#fde047" opacity="0.7" />
              {/* Cabeza del martillo toda dorada con volumen */}
              <rect x="20" y="18" width="60" height="26" rx="7" fill="#d97706" />
              <rect x="20" y="17" width="60" height="22" rx="6.5" fill="#fbbf24" />
              <rect x="15" y="14" width="12" height="34" rx="5" fill="#f59e0b" />
              <rect x="16.5" y="16" width="4" height="28" rx="2" fill="#fef08a" opacity="0.75" />
              <rect x="73" y="14" width="12" height="34" rx="5" fill="#f59e0b" />
              <rect x="75" y="16" width="4" height="28" rx="2" fill="#fef08a" opacity="0.75" />
              <rect x="30" y="21.5" width="40" height="6" rx="3" fill="#fef08a" opacity="0.92" />
            </g>
          </g>
        );

      case "ult_invierno":
        return (
          <g>
            {/* Copo de nieve cristalino detallado (referencia del estilo) */}
            <circle cx="50" cy="50" r="36" fill="#38bdf8" opacity="0.18" />
            <g stroke="#bae6fd" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <g key={deg} transform={`rotate(${deg} 50 50)`}>
                  <line x1="50" y1="50" x2="50" y2="12" />
                  <polyline points="42,24 50,18 58,24" fill="none" />
                  <polyline points="44,35 50,30 56,35" fill="none" />
                </g>
              ))}
            </g>
            <polygon
              points="50,38 60,44 60,56 50,62 40,56 40,44"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="2.6"
            />
            <circle cx="50" cy="50" r="4" fill="#38bdf8" />
          </g>
        );

      case "ult_infinito":
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#f59e0b" opacity="0.18" />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#d97706"
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="7.8"
              strokeLinecap="round"
            />
            <path
              d="M24 50 C24 34 40 34 50 50 C60 66 76 66 76 50 C76 34 60 34 50 50 C40 66 24 66 24 50 Z"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        );

      case "apoyo_tactical_reserve":
      default:
        return (
          <g>
            <circle cx="50" cy="50" r="36" fill="#38bdf8" opacity="0.16" />
            {/* Dos cartas brillantes en abanico suave */}
            <g transform="rotate(-12 38 48)">
              <rect x="22" y="26" width="32" height="44" rx="7" fill="#4f46e5" />
              <rect x="24" y="28" width="28" height="40" rx="5.5" fill="#6366f1" />
              <rect x="27" y="32" width="12" height="4" rx="2" fill="#a5b4fc" opacity="0.6" />
            </g>
            <g transform="rotate(10 60 46)">
              <rect x="44" y="24" width="32" height="44" rx="7" fill="#0284c7" />
              <rect x="46" y="26" width="28" height="40" rx="5.5" fill="#38bdf8" />
              <rect x="49" y="30" width="12" height="4" rx="2" fill="#bae6fd" opacity="0.7" />
            </g>
            {/* Rayo dorado brillante */}
            <polygon points="57,37 39,61 51,61 45,85 69,55 55,55" fill="#d97706" opacity="0.45" />
            <polygon points="56,36 38,60 50,60 44,84 68,54 54,54" fill="#fde047" />
            <polygon points="54,41 42,58 51,58 47,75 62,56 52,56" fill="#fef9c3" opacity="0.85" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
}
