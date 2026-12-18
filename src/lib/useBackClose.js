import { useEffect, useRef } from 'react';

// Dritaret mbivendosëse (profil, galeri fotosh) shtojnë një hyrje në historik,
// që butoni "Prapa" i Android-it t'i mbyllë ato në vend që të largohet nga faqja.
// Kur ka disa të hapura, "Prapa" mbyll vetëm atë më të sipërmen.
// Përdorim një dëgjues të vetëm global, që mbyllja me buton (X) të mos mbyllë edhe dritaren poshtë.
const stack = [];
let ignore = 0;
let listening = false;

function onPop() {
  if (ignore > 0) { ignore -= 1; return; }
  const top = stack.pop();
  if (top) { top.popped = true; top.close(); }
}

export function useBackClose(onClose) {
  const ref = useRef(onClose);
  ref.current = onClose;

  useEffect(() => {
    const entry = { popped: false, close: () => ref.current() };
    stack.push(entry);
    window.history.pushState({ overlay: true }, '');
    if (!listening) { window.addEventListener('popstate', onPop); listening = true; }

    return () => {
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      // U mbyll me buton (jo me "Prapa"): hiq hyrjen që shtuam, pa shkaktuar mbyllje tjetër.
      if (!entry.popped) {
        ignore += 1;
        window.history.back();
      }
    };
  }, []);
}
