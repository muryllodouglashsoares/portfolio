/**
 * Geometria oficial do monograma MD, vetorizada a partir da arte original.
 * Coordenadas na grade da arte; `MD_BOUNDS` recorta exatamente o símbolo.
 * Os ícones em `public/` usam estes mesmos traçados.
 */
export const MD_BOUNDS = { x: 73, y: 78, width: 742, height: 333 } as const

export const MD_M =
  "M73 78L227 186L374 297L497 200V294L375 390L248 293L153 223V410H74Z"
export const MD_D =
  "M624 85H654C746 85 815 156 815 246C815 338 746 411 656 411H385L490 319V332H650C694 332 730 295 730 249C730 203 697 166 652 166H528Z"
export const MD_ACCENT =
  "M496 85H599L364 275L308 233ZM166 251L236 303V352L166 409Z"
