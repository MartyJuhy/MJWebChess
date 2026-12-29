import type { PieceSymbol } from 'chess.js';
import type { Language } from '../i18n';
import type { Remark, RemarkKind } from './comments';

type Phrases = Record<Exclude<RemarkKind, 'lostPiece'>, string[]> & {
  lostPiece: (piece: PieceSymbol) => string[];
};

// Čeština potřebuje pro každou figuru správný pád i rod.
const CS_THAT: Record<PieceSymbol, string> = {
  p: 'Toho pěšce',
  n: 'Toho koně',
  b: 'Toho střelce',
  r: 'Tu věž',
  q: 'Tu dámu',
  k: 'Toho krále',
};
const EN_NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

export const phrases: Record<Language, Phrases> = {
  cs: {
    greeting: ['Koukám, že figurky postavit umíš.'],
    idle: ['Tak už začni něco hrát.', 'Jsi tam ještě?', 'Než potáhneš, stihnu si dát kafe.'],
    lostPiece: (piece) => [
      `${CS_THAT[piece]} sis nehlídal.`,
      `${CS_THAT[piece]} si beru, děkuju.`,
      `${CS_THAT[piece]} už ti nevrátím.`,
      // kůň občas zařehtá
      ...(piece === 'n' ? ['Iááááh! A kůň je pryč.'] : []),
    ],
    surprised: ['To jsem nečekal.', 'Au, to bolelo.', 'Hezká trefa.'],
    garde: ['Garde!', 'Garde! Pozor na dámu.', 'Garde! Hlídej si dámu.'],
    gaveCheck: ['Šach! Pozor na krále.', 'Šach. Kam teď utečeš?'],
    gotCheck: ['Hele, nech mého krále!', 'Šach? No počkej.'],
    castled: ['Král se schoval. Chytré.', 'Rošáda, vidím, že to znáš.'],
    promoted: ['Z pěšáka je velké zvíře!', 'Nová figura? To není fér.'],
    winning: ['Ještě musíš potrénovat.', 'Tohle vypadá dobře. Pro mě.', 'Nechceš radši novou partii?'],
    losing: ['Hm, dneska mi to moc nejde...', 'Asi jsem si neměl zkracovat trénink.', 'Hraješ líp, než jsem čekal.'],
    banter: ['Zajímavý tah...', 'Hmm, musím přemýšlet.', 'Zatím je to vyrovnané.', 'Na tohle mám plán.'],
    won: ['Mat! Ještě musíš potrénovat.', 'Mat. Chceš odvetu?'],
    lost: ['Mat... Dobře ty!', 'Dneska mi to nešlo. Gratuluju.'],
    draw: ['Remíza. To beru.', 'Nikdo nevyhrál, nikdo neprohrál.'],
  },
  en: {
    greeting: ['I see you know how to set up the pieces.'],
    idle: ['Come on, play something.', 'Are you still there?', 'I could make a coffee while you think.'],
    lostPiece: (piece) => [
      `You didn't watch that ${EN_NAME[piece]}.`,
      `I'll take that ${EN_NAME[piece]}, thank you.`,
      `You won't get that ${EN_NAME[piece]} back.`,
      ...(piece === 'n' ? ['Neeeigh! And the knight is gone.'] : []),
    ],
    surprised: ["I didn't see that coming.", 'Ouch, that hurt.', 'Nice shot.'],
    garde: ['Gardez!', 'Gardez! Mind your queen.', 'Gardez! Watch your queen.'],
    gaveCheck: ['Check! Mind your king.', 'Check. Where will you run now?'],
    gotCheck: ['Hey, leave my king alone!', 'Check? Just you wait.'],
    castled: ['The king is hiding. Smart.', 'Castling, so you know your stuff.'],
    promoted: ['That pawn got promoted!', 'A new piece? Not fair.'],
    winning: ['You need some more practice.', 'This looks good. For me.', 'Would you rather start over?'],
    losing: ["Hm, it's not my day...", 'I should not have skipped training.', 'You play better than I expected.'],
    banter: ['Interesting move...', 'Hmm, let me think.', 'Still even so far.', 'I have a plan for this.'],
    won: ['Checkmate! You need some more practice.', 'Checkmate. Rematch?'],
    lost: ['Checkmate... Well done!', "Not my day. Congratulations."],
    draw: ["A draw. I'll take it.", 'Nobody won, nobody lost.'],
  },
};

export function remarkText(remark: Remark, language: Language): string {
  const set = phrases[language];
  const options = remark.kind === 'lostPiece' ? set.lostPiece(remark.piece ?? 'p') : set[remark.kind];
  return options[remark.seed % options.length];
}
