/* ============================================================
   BOOKS — links that open your own PDFs at a page.
   The app folder is expected next to the Netzwerk folder:
     D:\German Language\DeutschWeg   (this app)
     D:\German Language\Netzwerk     (your books)
   Change the base folder in Settings if you move things.
   ============================================================ */
DW.books = {
  files: {
    A1: { KB: 'Netzwerk/A1/A1_Kb.pdf', UB: 'Netzwerk/A1/A1_Ub.pdf', KBtr: 'Netzwerk/A1/A1_Kb_transkript.pdf', UBtr: 'Netzwerk/A1/A1_Ub_transkript.pdf', KBans: 'Netzwerk/A1/A1_Kb_Answer.pdf', UBans: 'Netzwerk/A1/A1_Ub_Answer.pdf' },
    A2: { KB: 'Netzwerk/A2/A2_Kb.pdf', UB: 'Netzwerk/A2/A2_Ub.pdf', KBtr: 'Netzwerk/A2/A2_Kb_transkript.pdf', UBtr: 'Netzwerk/A2/A2_Ub_transkript.pdf', VID: 'Netzwerk/A2/A2_transkript_video.pdf', KBans: 'Netzwerk/A2/A2_Kb_Answer.pdf', UBans: 'Netzwerk/A2/A2_Ub_Answer.pdf' },
    B1: { KB: 'Netzwerk/B1/B1_Kb.pdf', UB: 'Netzwerk/B1/B1_Ub.pdf', KBtr: 'Netzwerk/B1/B1_Kb_transkript.pdf', UBtr: 'Netzwerk/B1/B1_Ub_transkript.pdf', VID: 'Netzwerk/B1/B1_transkript_video.pdf', KBans: 'Netzwerk/B1/B1_Kb_Answer.pdf', UBans: 'Netzwerk/B1/B1_Ub_Answer.pdf' },
    GA: 'Netzwerk/Grammar/Grammatik Aktiv A1-B1-Cornelsen.pdf'
  },
  base() { return DW.store.get('bookBase', '../'); },
  url(path, page) { return encodeURI(this.base() + path) + (page ? '#page=' + page : ''); },
  nw(lv, key, page) { const f = (this.files[lv] || {})[key]; return f ? this.url(f, page) : ''; },
  ga(page) { return this.url(this.files.GA, page); },
  allango(page) { return 'https://www.allango.net/dau/NP10060715600?page=' + (page || 1) + '&mode=double'; }
};
