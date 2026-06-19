import Link from "next/link";

export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-void/65 border-b border-line">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="relative w-7 h-7 rounded-full overflow-hidden"
                style={{ background: "radial-gradient(circle at 30% 30%, #00e6a8, #00785a 70%, #003a2c 100%)",
                         boxShadow: "0 0 24px rgba(0,230,168,.15), inset 0 0 12px rgba(255,255,255,.15)" }}>
            <span className="absolute inset-[-4px] rounded-full border border-prime/40 opacity-40 animate-pulse" />
          </span>
          <span className="text-sm tracking-tight">
            <b className="font-bold">TERRA</b>·<b className="font-bold">SHIFT</b>
            <span className="ml-2 text-muted font-normal text-xs">v0.9.0</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-[13px] text-muted">
          <Link href="/" className="hover:text-white transition">Overview</Link>
          <Link href="/algorithms" className="hover:text-white transition">Algorithms</Link>
          <Link href="/architecture" className="hover:text-white transition">Architecture</Link>
          <Link href="/cockpit" className="hover:text-white transition">Cockpit</Link>
        </div>

        <Link
          href="/cockpit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium text-[#001a14]"
          style={{
            background: "linear-gradient(180deg,#00e6a8,#00b485)",
            boxShadow: "0 0 0 1px rgba(0,230,168,.4),0 8px 24px -8px rgba(0,230,168,.15)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#001a14]" />
          Launch Cockpit
        </Link>
      </div>
    </nav>
  );
}
