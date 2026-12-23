/* Çizgi ikonlar ve sekme adları. */
const IC = {
  parti:
    '<path d="M3 21l5.5-13.5 8 8z"/><path d="M6.5 13l4.5 4.5M13 3.5c1 1.5.5 3-1 4M17 7c1.5-1.5 3.5-1 4.5 0M20 3l.01.01M15 11.5c1.5-.5 3 0 4 1"/>',
  liste:
    '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 5a3.500 3.500 0 010 6.500M17.500 14.500c2.200.8 3.500 2.900 3.500 5.500"/>',
  alis: '<path d="M3 9h18l-2 11H5zM8 9l3-6m5 6l-3-6M9 13v3m6-3v3"/>',
  gece: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4M12 5V3"/>',
  masraf: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M15 15h3M6 6l9-3v3"/>',
};
const ik = (p, w = 22) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TAB = { parti: 'Parti', liste: 'Liste', alis: 'Alışveriş', gece: 'Gece', masraf: 'Masraf' };
const AY = '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>';

export { AY, IC, TAB, ik };
