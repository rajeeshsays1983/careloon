type BrandMarkProps = {
  className?: string;
  title?: string;
};

/**
 * The Continuum C: a filled crescent with a measured recovery node.
 * Colour is inherited; the node uses the brand accent token.
 */
export function BrandMark({ className = "", title }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M28 6a26 26 0 1 0 0 52 26 26 0 0 0 0-52Zm10 6a20 20 0 1 1 0 40 20 20 0 0 1 0-40Z"
      />
      <circle cx="49" cy="32" r="5.6" fill="var(--brand-accent, #12b5a5)" />
    </svg>
  );
}

type BrandWordmarkProps = {
  className?: string;
  descriptor?: boolean;
};

/** Outlined-style wordmark rendered with the live display face. */
export function BrandWordmark({ className = "", descriptor = false }: BrandWordmarkProps) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-display font-semibold tracking-[0.16em]">CARELUNE</span>
      {descriptor ? (
        <span className="mt-[0.28em] text-[0.46em] font-semibold tracking-[0.4em] opacity-75">
          HEALTH
        </span>
      ) : null}
    </span>
  );
}

type BrandLockupProps = {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  descriptor?: boolean;
  title?: string;
};

export function BrandLockup({
  className = "",
  markClassName = "h-7 w-7",
  wordmarkClassName = "text-xs",
  descriptor = false,
  title = "CARELUNE Health",
}: BrandLockupProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label={title}>
      <BrandMark className={markClassName} />
      <BrandWordmark className={wordmarkClassName} descriptor={descriptor} />
    </span>
  );
}
