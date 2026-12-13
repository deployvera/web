import { BRAND_NAME } from "./logo";

/** Decorative outlined signature, clipped by the footer's bottom edge. */
export default function FooterWordmark() {
  return (
    <div aria-hidden="true" className="footer-wordmark">
      <span data-scroll-wordmark>{BRAND_NAME}</span>
    </div>
  );
}
