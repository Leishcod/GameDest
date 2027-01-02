"use client";

import React from "react";

const KEYWORD_REGEX = /(\b(?:focus|protecci[oó]n)\s+\d+\b)/gi;

interface FormattedDescriptionProps {
  text: string;
}

/**
 * Resalta automáticamente palabras clave numéricas como "Focus X" y "Protección X" en negrita.
 */
export function FormattedDescription({ text }: FormattedDescriptionProps) {
  const parts = text.split(KEYWORD_REGEX);

  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <strong key={idx} className="font-extrabold text-white">
            {part}
          </strong>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
