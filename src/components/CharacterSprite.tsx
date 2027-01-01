"use client";

import React from "react";

interface CharacterSpriteProps {
  cardId: string;
  className?: string;
}

/**
 * Sprites vectoriales originales hechos a mano (fondo transparente, trazos limpios,
 * siluetas legibles y personalidad propia) para los 15 personajes de DestLanes.
 */
export function CharacterSprite({
  cardId,
  className = "h-full w-full",
}: CharacterSpriteProps) {
  const ink = "#0b0916";

  const renderCharacter = (): React.ReactNode => {
    switch (cardId) {
      // 1. POLLO — Valiente pollito redondo con cresta roja y casco visor
      case "pollo":
        return (
          <g>
            {/* Patitas */}
            <path d="M48 102 L44 114 M48 110 L40 114 M48 110 L52 115" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M72 102 L76 114 M72 110 L68 115 M72 110 L80 114" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            {/* Cresta */}
            <path d="M52 34 C48 20 58 18 60 28 C64 16 74 20 70 32 C76 26 82 34 73 40 Z" fill="#f43f5e" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Alitas */}
            <ellipse cx="30" cy="74" rx="11" ry="15" transform="rotate(-18 30 74)" fill="#e2e8f0" stroke={ink} strokeWidth="3.2" />
            <ellipse cx="90" cy="74" rx="11" ry="15" transform="rotate(18 90 74)" fill="#e2e8f0" stroke={ink} strokeWidth="3.2" />
            {/* Cuerpo redondo */}
            <ellipse cx="60" cy="72" rx="31" ry="33" fill="#f8fafc" stroke={ink} strokeWidth="3.5" />
            <ellipse cx="52" cy="64" rx="14" ry="16" fill="#ffffff" opacity="0.65" />
            {/* Visor táctico cian */}
            <rect x="37" y="47" width="46" height="16" rx="8" fill="#0ea5e9" stroke={ink} strokeWidth="3" />
            <rect x="42" y="50" width="22" height="5" rx="2.5" fill="#bae6fd" opacity="0.85" />
            {/* Ojos decididos */}
            <circle cx="50" cy="55" r="3.5" fill="#0b0916" />
            <circle cx="70" cy="55" r="3.5" fill="#0b0916" />
            <circle cx="51" cy="54" r="1.2" fill="#ffffff" />
            <circle cx="71" cy="54" r="1.2" fill="#ffffff" />
            {/* Pico */}
            <path d="M53 66 L67 66 L60 77 Z" fill="#fb923c" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            {/* Bufanda */}
            <path d="M35 84 Q60 92 85 84 L82 93 Q60 100 38 93 Z" fill="#6366f1" stroke={ink} strokeWidth="2.8" />
          </g>
        );

      // 2. CORZEO — Zorro explorador ágil con orejas grandes y gafas
      case "corzeo":
        return (
          <g>
            {/* Cola esponjosa */}
            <path d="M84 92 C108 86 112 62 96 58 C88 56 84 68 80 78 Z" fill="#818cf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M96 58 C105 58 106 67 100 72 L91 66 Z" fill="#e0e7ff" />
            {/* Orejas grandes */}
            <path d="M36 52 L24 18 L54 38 Z" fill="#6366f1" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M37 46 L31 28 L47 39 Z" fill="#38bdf8" />
            <path d="M84 52 L96 18 L66 38 Z" fill="#6366f1" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M83 46 L89 28 L73 39 Z" fill="#38bdf8" />
            {/* Cuerpo ágil */}
            <path d="M40 78 L80 78 L86 112 L34 112 Z" fill="#312e81" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M52 78 L68 78 L64 110 L56 110 Z" fill="#38bdf8" opacity="0.7" />
            {/* Cabeza */}
            <path d="M30 56 C30 36 90 36 90 56 C90 76 74 84 60 84 C46 84 30 76 30 56 Z" fill="#818cf8" stroke={ink} strokeWidth="3.4" />
            {/* Hocico blanco */}
            <path d="M44 68 Q60 62 76 68 Q68 82 60 82 Q52 82 44 68 Z" fill="#f1f5f9" />
            {/* Gafas en frente */}
            <circle cx="48" cy="45" r="8" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            <circle cx="72" cy="45" r="8" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            <line x1="56" y1="45" x2="64" y2="45" stroke={ink} strokeWidth="3" />
            {/* Ojos pícaros */}
            <ellipse cx="48" cy="61" rx="4" ry="5" fill={ink} />
            <ellipse cx="72" cy="61" rx="4" ry="5" fill={ink} />
            <circle cx="49.5" cy="59" r="1.5" fill="#fff" />
            <circle cx="73.5" cy="59" r="1.5" fill="#fff" />
            {/* Nariz */}
            <polygon points="56,69 64,69 60,74" fill={ink} />
          </g>
        );

      // 3. FLYER — Piloto alado con jetpack y alas de energía
      case "flyer":
        return (
          <g>
            {/* Alas de energía cian */}
            <path d="M42 64 L10 40 L18 68 L12 80 L44 76 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M78 64 L110 40 L102 68 L108 80 L76 76 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Fuego del jetpack */}
            <path d="M48 98 L42 118 L54 108 Z" fill="#fbbf24" />
            <path d="M72 98 L78 118 L66 108 Z" fill="#fbbf24" />
            {/* Cuerpo aerodinámico */}
            <ellipse cx="60" cy="78" rx="22" ry="26" fill="#0284c7" stroke={ink} strokeWidth="3.4" />
            <ellipse cx="60" cy="78" rx="12" ry="16" fill="#e0f2fe" />
            {/* Casco aviador */}
            <circle cx="60" cy="48" r="22" fill="#f8fafc" stroke={ink} strokeWidth="3.4" />
            {/* Gafas gigantes */}
            <rect x="38" y="38" width="20" height="16" rx="7" fill="#fbbf24" stroke={ink} strokeWidth="3" />
            <rect x="62" y="38" width="20" height="16" rx="7" fill="#fbbf24" stroke={ink} strokeWidth="3" />
            <line x1="58" y1="46" x2="62" y2="46" stroke={ink} strokeWidth="3" />
            <circle cx="48" cy="46" r="3" fill={ink} />
            <circle cx="72" cy="46" r="3" fill={ink} />
            {/* Sonrisa */}
            <path d="M52 60 Q60 66 68 60" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      // 4. FORJADOR — Herrero blindado con martillo de plasma y escudo (Protección 1)
      case "forjador":
        return (
          <g>
            {/* Martillo de plasma */}
            <line x1="94" y1="30" x2="94" y2="96" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
            <rect x="78" y="20" width="32" height="22" rx="5" fill="#f97316" stroke={ink} strokeWidth="3.2" />
            <rect x="83" y="25" width="22" height="6" rx="2" fill="#fde047" />
            {/* Cuerpo robusto */}
            <rect x="30" y="56" width="52" height="52" rx="14" fill="#92400e" stroke={ink} strokeWidth="3.5" />
            <rect x="38" y="64" width="36" height="36" rx="8" fill="#451a03" />
            {/* Casco de soldador */}
            <path d="M32 54 C32 24 80 24 80 54 Z" fill="#d97706" stroke={ink} strokeWidth="3.4" />
            <rect x="38" y="42" width="36" height="12" rx="5" fill="#fef08a" stroke={ink} strokeWidth="3" />
            <circle cx="48" cy="48" r="3" fill={ink} />
            <circle cx="64" cy="48" r="3" fill={ink} />
            {/* Escudo Protección al frente */}
            <path d="M16 66 L42 66 L42 88 C42 100 29 108 29 108 C29 108 16 100 16 88 Z" fill="#fbbf24" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M23 73 L35 73 L35 87 C35 93 29 98 29 98 C29 98 23 93 23 87 Z" fill="#fef3c7" />
          </g>
        );

      // 5. COMANDO — Soldado táctico esmeralda con rifle
      case "comando":
        return (
          <g>
            {/* Hombros blindados */}
            <rect x="24" y="60" width="72" height="48" rx="16" fill="#059669" stroke={ink} strokeWidth="3.5" />
            <rect x="38" y="68" width="44" height="30" rx="8" fill="#064e3b" />
            {/* Casco táctico */}
            <path d="M32 52 C32 24 88 24 88 52 L84 64 L36 64 Z" fill="#10b981" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            {/* Visor neón */}
            <path d="M40 42 L80 42 L76 54 L44 54 Z" fill="#34d399" stroke={ink} strokeWidth="3" />
            <line x1="46" y1="46" x2="70" y2="46" stroke="#ecfdf5" strokeWidth="3" strokeLinecap="round" />
            {/* Rifle plasma cruzado */}
            <rect x="16" y="78" width="88" height="14" rx="5" fill="#334155" stroke={ink} strokeWidth="3.2" />
            <rect x="86" y="81" width="16" height="8" rx="3" fill="#34d399" />
            <circle cx="34" cy="85" r="5" fill="#0f172a" />
          </g>
        );

      // 6. TAXER — Cobrador cósmico con lentes dorados y bolsa flotante
      case "taxer":
        return (
          <g>
            {/* Capa violeta */}
            <path d="M30 58 L90 58 L100 112 L20 112 Z" fill="#5b21b6" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M48 58 L72 58 L68 112 L52 112 Z" fill="#c084fc" opacity="0.45" />
            {/* Cabeza con capucha */}
            <circle cx="60" cy="46" r="24" fill="#7c3aed" stroke={ink} strokeWidth="3.5" />
            <circle cx="60" cy="50" r="17" fill="#1e1b4b" />
            {/* Lentes dorados brillantes */}
            <circle cx="51" cy="48" r="7.5" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <circle cx="69" cy="48" r="7.5" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <line x1="58.5" y1="48" x2="61.5" y2="48" stroke={ink} strokeWidth="2.8" />
            {/* Sonrisa astuta */}
            <path d="M51 60 Q60 65 69 59" fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
            {/* Carta / moneda flotante */}
            <rect x="84" y="68" width="22" height="28" rx="4" transform="rotate(10 95 82)" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <circle cx="95" cy="82" r="5" fill="#fef08a" />
          </g>
        );

      // 7. ESTRATEGA — Comandante táctica con holograma
      case "estratega":
        return (
          <g>
            {/* Abrigo táctico */}
            <path d="M34 62 L86 62 L94 112 L26 112 Z" fill="#4c1d95" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M50 62 L70 62 L66 112 L54 112 Z" fill="#f8fafc" />
            {/* Cabello y cabeza */}
            <path d="M34 46 C34 22 86 22 86 46 L88 64 L32 64 Z" fill="#a855f7" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            <circle cx="60" cy="48" r="18" fill="#fde68a" stroke={ink} strokeWidth="3" />
            {/* Ojos inteligentes */}
            <circle cx="53" cy="48" r="3" fill={ink} />
            <circle cx="67" cy="48" r="3" fill={ink} />
            <path d="M54 57 Q60 61 66 57" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
            {/* Holograma cian en la mano */}
            <polygon points="94,40 112,50 94,60 76,50" fill="#22d3ee" stroke={ink} strokeWidth="2.5" opacity="0.9" />
            <line x1="94" y1="60" x2="94" y2="74" stroke="#38bdf8" strokeWidth="3" strokeDasharray="3 3" />
          </g>
        );

      // 8. MARSEO — Gladiador carmesí con guanteletes gigantes
      case "marseo":
        return (
          <g>
            {/* Torso musculoso */}
            <path d="M30 56 L90 56 L84 110 L36 110 Z" fill="#be123c" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M44 64 L76 64 L72 96 L48 96 Z" fill="#881337" />
            {/* Cabeza con cinta */}
            <circle cx="60" cy="42" r="20" fill="#fda4af" stroke={ink} strokeWidth="3.4" />
            <rect x="38" y="30" width="44" height="10" rx="4" fill="#f43f5e" stroke={ink} strokeWidth="2.8" />
            {/* Cejas furiosas + ojos */}
            <path d="M46 42 L56 45 M74 42 L64 45" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="52" cy="48" r="3" fill={ink} />
            <circle cx="68" cy="48" r="3" fill={ink} />
            <path d="M52 55 L68 55" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            {/* Guanteletes gigantes */}
            <rect x="10" y="64" width="28" height="32" rx="10" fill="#fb7185" stroke={ink} strokeWidth="3.4" />
            <rect x="82" y="64" width="28" height="32" rx="10" fill="#fb7185" stroke={ink} strokeWidth="3.4" />
          </g>
        );

      // 9. MÉDICO CALMANTE — Sanador acuático amigable con orbe curativo
      case "medico_calmante":
        return (
          <g>
            {/* Cuerpo redondeado blanco/turquesa */}
            <ellipse cx="60" cy="78" rx="32" ry="34" fill="#e0f2fe" stroke={ink} strokeWidth="3.5" />
            <path d="M32 82 Q60 96 88 82 L84 106 Q60 114 36 106 Z" fill="#06b6d4" stroke={ink} strokeWidth="3" />
            {/* Cruz / corazón curativo en el pecho */}
            <rect x="55" y="72" width="10" height="24" rx="3" fill="#22d3ee" stroke={ink} strokeWidth="2.4" />
            <rect x="48" y="79" width="24" height="10" rx="3" fill="#22d3ee" stroke={ink} strokeWidth="2.4" />
            {/* Cabeza con visor amable */}
            <circle cx="60" cy="42" r="22" fill="#f8fafc" stroke={ink} strokeWidth="3.5" />
            <rect x="42" y="34" width="36" height="18" rx="9" fill="#0e7490" stroke={ink} strokeWidth="2.8" />
            {/* Ojos felices en arco */}
            <path d="M48 44 Q52 39 56 44" fill="none" stroke="#67e8f9" strokeWidth="3" strokeLinecap="round" />
            <path d="M64 44 Q68 39 72 44" fill="none" stroke="#67e8f9" strokeWidth="3" strokeLinecap="round" />
            {/* Orbe curativo flotante */}
            <circle cx="96" cy="54" r="11" fill="#34d399" stroke={ink} strokeWidth="2.8" />
            <circle cx="93" cy="50" r="3.5" fill="#d1fae5" />
          </g>
        );

      // 10. ASESIN — Ninja veloz encapuchado con dagas neón
      case "asesin":
        return (
          <g>
            {/* Dagas de energía magenta */}
            <path d="M12 52 L42 74 L34 82 Z" fill="#f43f5e" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            <path d="M108 52 L78 74 L86 82 Z" fill="#f43f5e" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            {/* Cuerpo sigiloso */}
            <path d="M38 62 L82 62 L76 112 L44 112 Z" fill="#1e1b4b" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
            {/* Bufanda larga */}
            <path d="M34 62 Q60 72 86 62 L98 78 L80 78 Q60 80 34 72 Z" fill="#e11d48" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
            {/* Capucha puntiaguda */}
            <path d="M34 56 C34 26 60 16 60 16 C60 16 86 26 86 56 Z" fill="#312e81" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="42" y="40" width="36" height="14" rx="5" fill="#090814" />
            {/* Ojos neón afilados */}
            <polygon points="46,45 57,47 47,51" fill="#fb7185" />
            <polygon points="74,45 63,47 73,51" fill="#fb7185" />
          </g>
        );

      // 11. BASTIÓN ORBITAL — Golem-torreta esmeralda con satélites orbitando
      case "bastion_orbital":
        return (
          <g>
            {/* Anillo orbital */}
            <ellipse cx="60" cy="68" rx="50" ry="18" fill="none" stroke="#34d399" strokeWidth="2.8" strokeDasharray="8 6" />
            {/* Satélites pequeños */}
            <circle cx="14" cy="66" r="8" fill="#10b981" stroke={ink} strokeWidth="2.8" />
            <circle cx="106" cy="70" r="8" fill="#10b981" stroke={ink} strokeWidth="2.8" />
            {/* Cuerpo fortaleza hexagonal */}
            <polygon points="60,24 92,42 92,90 60,110 28,90 28,42" fill="#065f46" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" />
            <polygon points="60,34 82,46 82,84 60,98 38,84 38,46" fill="#10b981" />
            {/* Núcleo brillante */}
            <circle cx="60" cy="66" r="16" fill="#ecfdf5" stroke={ink} strokeWidth="3.2" />
            <circle cx="60" cy="66" r="8" fill="#34d399" />
          </g>
        );

      // 12. COLOSO DE MAGMA — Golem de roca volcánica con grietas ardientes
      case "coloso_magma":
        return (
          <g>
            {/* Puños volcánicos gigantes */}
            <circle cx="22" cy="82" r="17" fill="#451a03" stroke={ink} strokeWidth="3.5" />
            <circle cx="22" cy="82" r="9" fill="#f97316" />
            <circle cx="98" cy="82" r="17" fill="#451a03" stroke={ink} strokeWidth="3.5" />
            <circle cx="98" cy="82" r="9" fill="#f97316" />
            {/* Cuerpo de basalto macizo */}
            <path d="M30 40 L48 24 L72 24 L90 40 L94 106 L26 106 Z" fill="#292524" stroke={ink} strokeWidth="3.8" strokeLinejoin="round" />
            {/* Grietas de magma */}
            <path d="M44 36 L54 58 L46 82 M76 36 L66 60 L74 86" fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
            {/* Núcleo ardiente en pecho */}
            <polygon points="60,64 74,78 60,94 46,78" fill="#fbbf24" stroke="#f97316" strokeWidth="3" />
            {/* Ojos de fuego */}
            <polygon points="44,44 56,48 46,54" fill="#fde047" />
            <polygon points="76,44 64,48 74,54" fill="#fde047" />
          </g>
        );

      // 13. YETI — Bestia peluda de hielo con cuernos y garras heladas
      case "yeti":
        return (
          <g>
            {/* Cuernos de hielo */}
            <path d="M36 38 L22 18 L46 28 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M84 38 L98 18 L74 28 Z" fill="#38bdf8" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Cuerpo peludo gigante */}
            <path d="M24 58 C20 30 100 30 96 58 L104 108 L16 108 Z" fill="#e0f2fe" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" />
            {/* Panza azul hielo */}
            <ellipse cx="60" cy="86" rx="24" ry="20" fill="#bae6fd" />
            {/* Cara azulada */}
            <rect x="38" y="38" width="44" height="28" rx="12" fill="#0284c7" stroke={ink} strokeWidth="3" />
            {/* Ojos helados brillantes */}
            <circle cx="50" cy="49" r="4.5" fill="#e0f2fe" />
            <circle cx="70" cy="49" r="4.5" fill="#e0f2fe" />
            {/* Colmillos simpáticos */}
            <path d="M48 60 L53 54 L58 60 L62 60 L67 54 L72 60" fill="#ffffff" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );

      // 14. TITANIUM — Caballero mecha legendario con escudo dorado y aura
      case "titanium":
        return (
          <g>
            {/* Aura hexagonal */}
            <polygon points="60,8 106,34 106,92 60,118 14,92 14,34" fill="none" stroke="#fbbf24" strokeWidth="2.5" opacity="0.65" />
            {/* Capa real */}
            <path d="M32 54 L88 54 L98 112 L22 112 Z" fill="#1e3a8a" stroke={ink} strokeWidth="3.4" />
            {/* Armadura cromada */}
            <path d="M34 52 L86 52 L80 106 L40 106 Z" fill="#cbd5e1" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M52 52 L68 52 L64 104 L56 104 Z" fill="#f8fafc" />
            {/* Yelmo con cresta dorada */}
            <path d="M60 14 L68 32 L52 32 Z" fill="#fbbf24" stroke={ink} strokeWidth="2.8" />
            <path d="M36 48 C36 24 84 24 84 48 L78 60 L42 60 Z" fill="#e2e8f0" stroke={ink} strokeWidth="3.5" />
            {/* Visor en T brillante */}
            <path d="M44 42 L76 42 L74 49 L64 49 L64 56 L56 56 L56 49 L46 49 Z" fill="#38bdf8" stroke={ink} strokeWidth="2.4" />
            {/* Gran escudo dorado */}
            <path d="M74 62 L106 62 L106 90 C106 104 90 112 90 112 C90 112 74 104 74 90 Z" fill="#fbbf24" stroke={ink} strokeWidth="3.4" />
            <path d="M82 70 L98 70 L98 88 C98 96 90 102 90 102 C90 102 82 96 82 88 Z" fill="#38bdf8" />
          </g>
        );

      // 15. DRON — Dron flotante veloz invocado por Protocolo
      case "drone_token":
      default:
        return (
          <g>
            {/* Alas flotantes */}
            <ellipse cx="22" cy="64" rx="12" ry="6" fill="#38bdf8" stroke={ink} strokeWidth="3" />
            <ellipse cx="98" cy="64" rx="12" ry="6" fill="#38bdf8" stroke={ink} strokeWidth="3" />
            {/* Antena */}
            <line x1="60" y1="24" x2="60" y2="38" stroke={ink} strokeWidth="3.5" />
            <circle cx="60" cy="20" r="6" fill="#22d3ee" stroke={ink} strokeWidth="2.8" />
            {/* Chasis esférico */}
            <circle cx="60" cy="66" r="28" fill="#f1f5f9" stroke={ink} strokeWidth="3.6" />
            <path d="M36 58 Q60 48 84 58" fill="none" stroke="#38bdf8" strokeWidth="4" />
            {/* Ojo óptico gigante */}
            <circle cx="60" cy="68" r="14" fill="#0f172a" stroke={ink} strokeWidth="3" />
            <circle cx="60" cy="68" r="8" fill="#38bdf8" />
            <circle cx="63" cy="65" r="3" fill="#e0f2fe" />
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
