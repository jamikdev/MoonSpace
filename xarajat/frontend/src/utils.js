export function fmt(amount) {
  if (amount === null || amount === undefined) return "0";
  return new Intl.NumberFormat("uz-UZ").format(Math.round(amount));
}

export const CATEGORY_META = {
  taksi:      { emoji: "🚕", label: "Taksi" },
  ovqat:      { emoji: "🍽️", label: "Ovqat" },
  xarid:      { emoji: "🛍️", label: "Xarid" },
  salomatlik: { emoji: "💊", label: "Salomatlik" },
  talim:      { emoji: "📚", label: "Ta'lim" },
  oyun:       { emoji: "🎮", label: "O'yin" },
  kommunal:   { emoji: "💡", label: "Kommunal" },
  boshqa:     { emoji: "📦", label: "Boshqa" },
  kirim:      { emoji: "💰", label: "Kirim" },
};
