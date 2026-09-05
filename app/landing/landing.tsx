import SiteNav from "../components/site-nav";
import SiteFooter from "../components/site-footer";

}

export default function Landing() {
  return (
    <div
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SiteNav variant="overlay" />
      <SiteFooter />
    </div>
  );
}
