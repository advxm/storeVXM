import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-[#f0f2ed]">
      <div className="page-wrap flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo compact />
        <p className="max-w-xl text-xs leading-5 text-slate-500">A considered electronics edit, with search that understands what you need. Product catalogue and brands are synthetic.</p>
        <span className="text-xs text-slate-400">Find your kind of useful.</span>
      </div>
    </footer>
  );
}
