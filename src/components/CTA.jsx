import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTA() {
  return (
    <div className="max-w-screen-xl mx-auto px-6 pb-16">
      <div className="bg-gradient-to-br from-[#ff7a1a] to-[#df5e00] rounded-3xl p-10 md:p-14 text-white">
        <div className="max-w-md">
          <h3 className="font-black text-3xl md:text-4xl tracking-tighter">Je profesionist?</h3>
          <p className="mt-3 text-white/90">Krijo profilin tënd falas dhe fillo të marrësh klientë. Regjistrimi verifikohet nga administratori para publikimit.</p>
          <Link to="/regjistrohu" className="mt-6 inline-flex px-8 h-14 bg-white text-[#df5e00] font-bold rounded-2xl items-center gap-x-2 hover:bg-white/90 transition-colors">
            Regjistrohu tani <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
