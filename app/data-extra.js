// Placeholders for content still to be added. When a new Telegram export is
// processed, its data file is loaded before this one and fills these slots.
window.SJ_SOURCES = window.SJ_SOURCES || {
  en: { label: 'English', modules: window.SJ_EN_MODULES || null, qa: window.SJ_EN_QA || null },
  kn: { label: 'ಕನ್ನಡ', modules: window.SJ_KN_MODULES || null, qa: window.SJ_KN_QA || null },
  hi: { label: 'हिन्दी', modules: window.SJ_HI_MODULES || null, qa: window.SJ_HI_QA || null },
  ta: { label: 'தமிழ்', modules: null, qa: null },
  te: { label: 'తెలుగు', modules: null, qa: null },
  ml: { label: 'മലയാളം', modules: null, qa: null }
};
