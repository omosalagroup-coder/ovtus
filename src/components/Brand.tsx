import Image from "next/image";

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-12 w-12 overflow-hidden rounded-[8px] bg-white shadow-glow ring-1 ring-ink/10">
        <Image src="/ovtus-logo.jpg" alt="Ovtus logo" fill sizes="48px" className="object-cover" priority />
      </div>
      <div>
        <p className="text-lg font-black leading-none text-ink dark:text-white">Ovtus</p>
        <p className="text-xs font-medium text-ink/50 dark:text-white/55">Bills without friction</p>
      </div>
    </div>
  );
}
