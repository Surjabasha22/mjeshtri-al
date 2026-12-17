export default function HowItWorks() {
  const steps = [
    { n: '01', t: 'Kërko shërbimin', d: 'Zgjidh kategorinë dhe vendndodhjen për të gjetur profesionistët më të afërt.' },
    { n: '02', t: 'Krahaso profilet', d: 'Shiko përshkrimin, eksperiencën dhe fotot e punimeve të secilit profesionist.' },
    { n: '03', t: 'Kontakto drejtpërdrejt', d: 'Telefononi ose dërgoni email profesionistit që ju pëlqen më shumë.' },
  ];
  return (
    <section id="si-funksionon" className="py-16 md:py-20 max-w-screen-xl mx-auto px-6 scroll-mt-24">
      <div className="text-center mb-10">
        <span className="text-xs font-bold tracking-[1.5px] text-[#14584d]">E THJESHTË</span>
        <h2 className="text-3xl md:text-4xl font-black tracking-tighter mt-1 text-[#17201e]">Nga kërkimi te kontakti</h2>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {steps.map((s) => (
          <div key={s.n} className="bg-white border border-[#dfe7e4] p-7 rounded-3xl">
            <div className="font-black text-5xl text-[#0b3b34]/10">{s.n}</div>
            <h4 className="font-bold text-xl mt-1 text-[#17201e]">{s.t}</h4>
            <p className="text-[#687572] mt-2">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
