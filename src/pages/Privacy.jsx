import LegalPage, { Contact } from '../components/LegalPage';

export default function Privacy() {
  return (
    <LegalPage
      title="Politika e privatësisë"
      updated="25 dhjetor 2026"
      metaDescription="Si i mbledh, i përdor dhe i mbron të dhënat personale Mjeshtri.al, dhe cilat janë të drejtat e tua."
      intro="Mjeshtri.al është një katalog që lidh klientët me profesionistë (zanatçi, ustallarë etj.) në Shqipëri. Këtu shpjegojmë qartë çfarë të dhënash mbledhim, pse, kush i sheh dhe si mund t'i kontrollosh."
    >
      <section>
        <h2>1. Kush është përgjegjës për të dhënat</h2>
        <p>Administratori i të dhënave është operatori i faqes Mjeshtri.al. Për çdo pyetje ose kërkesë na kontakto në <Contact />.</p>
      </section>

      <section>
        <h2>2. Çfarë të dhënash mbledhim</h2>
        <p className="mb-2"><b>Nga profesionistët që regjistrohen:</b></p>
        <ul>
          <li>emri, mbiemri dhe numri i telefonit;</li>
          <li>emaili (opsional), kategoria ose profesioni, qyteti, vitet e eksperiencës dhe përshkrimi;</li>
          <li>foto e profilit dhe foto të punimeve (deri në 6);</li>
          <li>lidhjet opsionale te Facebook, Instagram dhe Google Maps;</li>
          <li>data dhe ora kur ke dhënë pëlqimin.</li>
        </ul>
        <p className="mt-3 mb-2"><b>Nga vizitorët dhe klientët:</b></p>
        <ul>
          <li>Nuk kërkojmë llogari dhe nuk të kërkojmë emër apo telefon për të kërkuar profesionistë.</li>
          <li>Numërojmë klikimet te butonat e kontaktit të një profili (Telefono, WhatsApp, Email, rrjete sociale). Kjo ruan vetëm profilin, llojin e klikimit dhe kohën, <b>pa asnjë të dhënë për ty</b> (pa IP dhe pa të dhëna të pajisjes).</li>
          <li>Kur jep yje ose pëlqim te një profil, ruajmë vlerësimin dhe dy kode të ngatërruara (hash) që nuk kthehen dot mbrapsht: një për pajisjen tënde dhe një për adresën IP. I përdorim vetëm që një pajisje të votojë një herë për profil dhe të kufizojmë abuzimin. <b>Nuk ruajmë emrin tënd, telefonin, adresën IP të plotë apo ndonjë të dhënë tjetër që të identifikon drejtpërdrejt.</b></li>
          <li>Kur përdor kërkimin me zë, zëri përpunohet nga shërbimi i njohjes së zërit i shfletuesit tënd (në Chrome, nga Google). Ne nuk e marrim dhe nuk e ruajmë zërin; përdorim vetëm tekstin e njohur për të zgjedhur kategorinë dhe qytetin.</li>
          <li>Në pajisjen tënde ruajmë vetëm gjëra teknike të vogla (p.sh. që të mos numërohet i njëjti klikim disa herë brenda 10 minutave, një kod i rastësishëm i pajisjes dhe vlerësimet që ke dhënë, ose që kartela e instalimit të mos shfaqet përsëri gjatë së njëjtës vizitë).</li>
        </ul>
      </section>

      <section>
        <h2>3. Pse i përdorim të dhënat</h2>
        <ul>
          <li>Për të shfaqur profilin tënd publikisht, që klientët të të gjejnë dhe të të kontaktojnë. Baza është <b>pëlqimi yt</b>, që e jep te regjistrimi.</li>
          <li>Për të miratuar profilet, për të mbajtur faqen të sigurt dhe për të parandaluar abuzimin.</li>
          <li>Për statistika të përgjithshme (sa klikime merr një profil), me interes legjitim dhe pa identifikuar vizitorët.</li>
        </ul>
        <p className="mt-2">Nuk i shesim të dhënat e tua dhe nuk i përdorim për reklama.</p>
      </section>

      <section>
        <h2>4. Çfarë është publike</h2>
        <p>Pasi profili miratohet, çdo vizitor i faqes mund të shohë emrin, numrin e telefonit, qytetin, përshkrimin, fotot dhe lidhjet që ke plotësuar (emailin vetëm nëse e ke vendosur). Ky është qëllimi i katalogut. Mos fut të dhëna që nuk dëshiron t'i shohë publiku.</p>
      </section>

      <section>
        <h2>5. Me kë i ndajmë të dhënat</h2>
        <ul>
          <li><b>Supabase</b> ruan databazën dhe fotot (serverët janë në Bashkimin Evropian).</li>
          <li><b>Cloudflare</b> strehon faqen dhe përpunon kërkesat teknike (p.sh. adresën IP të vizitorit, për shpërndarjen dhe sigurinë e faqes).</li>
          <li><b>Google Fonts</b> ofron shkronjat e faqes; kur e hap faqen, shfletuesi yt kontakton Google për to.</li>
          <li><b>Rrjetet sociale:</b> kur klikon një lidhje te Facebook, Instagram, Google Maps ose WhatsApp, del nga faqja jonë dhe zbatohen rregullat e tyre.</li>
        </ul>
        <p className="mt-2">Mund të kërkohet që autoritetet kompetente t'i marrin të dhënat vetëm kur e kërkon ligji.</p>
      </section>

      <section>
        <h2>6. Sa kohë i ruajmë</h2>
        <p>Të dhënat e profilit i ruajmë për sa kohë profili është aktiv. Kur kërkon heqjen e tij, e fshijmë profilin, fotot, klikimet dhe vlerësimet përkatëse. Statistikat e përgjithshme (pa të dhëna personale) mund të mbahen më gjatë.</p>
      </section>

      <section>
        <h2>7. Të drejtat e tua</h2>
        <p className="mb-2">Sipas Ligjit nr. 124/2024 «Për mbrojtjen e të dhënave personale» mund të kërkosh:</p>
        <ul>
          <li>të shohësh çfarë të dhënash kemi për ty;</li>
          <li>të korrigjosh të dhënat e pasakta;</li>
          <li>të fshijmë profilin dhe të dhënat e tua;</li>
          <li>të kufizojmë ose kundërshtosh përpunimin;</li>
          <li>të marrësh një kopje të të dhënave të tua;</li>
          <li>të tërheqësh pëlqimin në çdo kohë (kjo nuk ndikon në ligjshmërinë e përpunimit të mëparshëm).</li>
        </ul>
        <p className="mt-2">Na shkruaj në <Contact /> dhe të përgjigjemi brenda një afati të arsyeshëm. Ke të drejtë të ankohesh edhe te <b>Komisioneri për të Drejtën e Informimit dhe Mbrojtjen e të Dhënave Personale</b> (<a href="https://www.idp.al" target="_blank" rel="noopener noreferrer">idp.al</a>).</p>
      </section>

      <section>
        <h2>8. Siguria</h2>
        <p>I ruajmë të dhënat në sisteme me akses të kufizuar, lidhje të enkriptuar (HTTPS) dhe panel administrimi të mbrojtur me llogari. Asnjë sistem nuk është plotësisht i pagabueshëm, por i marrim masat e arsyeshme teknike dhe organizative.</p>
      </section>

      <section>
        <h2>9. Fëmijët</h2>
        <p>Regjistrimi është vetëm për persona mbi 18 vjeç. Nuk mbledhim me dije të dhëna nga të miturit.</p>
      </section>

      <section>
        <h2>10. Ndryshime</h2>
        <p>Kur ndryshojmë këtë politikë, e përditësojmë datën lart. Ndryshimet e rëndësishme do t'i njoftojmë te faqja.</p>
      </section>
    </LegalPage>
  );
}
