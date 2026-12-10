import { Link } from 'react-router-dom';
import { Compass, Home, LifeBuoy } from 'lucide-react';
import { Card } from '../components/ui';

export default function NotFound() {
  return (
    <div className="mx-auto mt-8 max-w-lg">
      <Card className="p-6 text-center">
        <p className="font-display text-4xl font-semibold text-gold-300">404</p>
        <p className="mt-2 text-[15px] font-semibold text-slate-100">ഈ പേജ് കണ്ടെത്തിയില്ല</p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
          ലിങ്ക് തെറ്റായിരിക്കാം, അല്ലെങ്കിൽ പേജ് മാറ്റിയിരിക്കാം. താഴെയുള്ള ഓപ്ഷനുകൾ ഉപയോഗിക്കുക.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link to="/" className="mj-btn-primary">
            <Home size={13} /> ഹോം
          </Link>
          <Link to="/courses" className="mj-btn-ghost">
            <Compass size={13} /> കോഴ്‌സുകൾ
          </Link>
          <Link to="/help" className="mj-btn-ghost">
            <LifeBuoy size={13} /> സഹായം
          </Link>
        </div>
      </Card>
    </div>
  );
}
