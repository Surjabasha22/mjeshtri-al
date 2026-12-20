import { Link } from 'react-router-dom';
import LegalPage, { Contact } from '../components/LegalPage';

export default function Terms() {
  return (
    <LegalPage
      title="Kushtet e përdorimit"
      updated="20 dhjetor 2026"
      metaDescription="Rregullat për përdorimin e Mjeshtri.al nga klientët dhe nga profesionistët që regjistrohen."
      intro="Duke e përdorur Mjeshtri.al ose duke regjistruar një profil, i pranon këto kushte. Lexoji me kujdes; janë të shkurtra dhe të thjeshta."
    >
      <section>
        <h2>1. Çfarë është Mjeshtri.al</h2>
        <p>Mjeshtri.al është një katalog online që ndihmon klientët të gjejnë dhe të kontaktojnë profesionistë në Shqipëri. Ne <b>nuk ofrojmë vetë shërbimet</b> dhe nuk jemi palë në marrëveshjen mes klientit dhe profesionistit: çmimi, afati, cilësia dhe pagesa kryhen drejtpërdrejt mes tyre.</p>
      </section>

      <section>
        <h2>2. Për klientët</h2>
        <ul>
          <li>Përdorimi i faqes për të kërkuar dhe kontaktuar është falas.</li>
          <li>Profilet janë shkruar nga vetë profesionistët. Ne i miratojmë, por nuk garantojmë saktësinë, cilësinë ose disponueshmërinë e tyre.</li>
          <li>Para se të punësosh dikë, verifiko referencat dhe bjeri dakord me shkrim për çmimin dhe afatin kur është e mundur.</li>
        </ul>
      </section>

      <section>
        <h2>3. Për profesionistët që regjistrohen</h2>
        <ul>
          <li>Regjistrimi është falas. Ke të drejtë të krijosh profil vetëm për veten (ose për biznesin që përfaqëson) dhe duhet të jesh mbi 18 vjeç.</li>
          <li>Jep të dhëna të sakta, me numër telefoni që e përdor vërtet. Profili shfaqet publikisht vetëm pasi ta miratojmë.</li>
          <li>Fotot dhe tekstet që ngarkon duhet të jenë të tuat ose të kesh të drejtën t'i përdorësh. Mos ngarko foto të njerëzve të tjerë pa lejen e tyre.</li>
          <li>Na jep një licencë të thjeshtë për të shfaqur profilin dhe përmbajtjen tënde te faqja. Pronësia mbetet e jotja.</li>
          <li>Ke të drejtë të kërkosh në çdo kohë ndryshimin ose heqjen e profilit.</li>
        </ul>
      </section>

      <section>
        <h2>4. Çfarë nuk lejohet</h2>
        <ul>
          <li>Informacion i rremë, mashtrues ose që përfaqëson një person tjetër.</li>
          <li>Përmbajtje fyese, e paligjshme, diskriminuese ose që cënon të drejta të të tjerëve.</li>
          <li>Spam, reklama jo të lidhura me shërbimin, ose lidhje te faqe të dëmshme.</li>
          <li>Mbledhja masive e të dhënave të faqes (skrapim), përpjekje për hakim ose për të penguar punën e faqes.</li>
          <li>Klikime artificiale te butonat e kontaktit për të ndikuar statistikat.</li>
        </ul>
      </section>

      <section>
        <h2>5. Të drejtat tona</h2>
        <p>Mund të refuzojmë, ndryshojmë ose heqim një profil që shkel këto kushte ose ligjin, dhe mund të pezullojmë faqen për mirëmbajtje. Nuk garantojmë që faqja do të funksionojë pa ndërprerje.</p>
      </section>

      <section>
        <h2>6. Kufizimi i përgjegjësisë</h2>
        <p>Faqja ofrohet «siç është». Në masën që e lejon ligji, Mjeshtri.al nuk përgjigjet për punën e kryer nga profesionistët, për humbje a dëme që vijnë nga marrëveshjet mes tyre dhe klientëve, ose për përmbajtjen e faqeve të jashtme që hapen nga lidhjet e profileve.</p>
      </section>

      <section>
        <h2>7. Të dhënat personale</h2>
        <p>Si i përdorim të dhënat tuaja shpjegohet te <Link to="/privatesia">Politika e privatësisë</Link>.</p>
      </section>

      <section>
        <h2>8. Ndryshime dhe ligji i zbatueshëm</h2>
        <p>Mund t'i përditësojmë këto kushte; data lart tregon versionin e fundit. Përdorimi i faqes pas ndryshimit do të thotë se i pranon. Këto kushte rregullohen nga ligji i Republikës së Shqipërisë.</p>
      </section>

      <section>
        <h2>9. Kontakt</h2>
        <p>Për pyetje, ankesa ose heqje profili na shkruaj në <Contact />.</p>
      </section>
    </LegalPage>
  );
}
