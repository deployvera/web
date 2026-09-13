import { useEffect } from "react";
import SiteNav from "../components/site-nav";
import SiteFooter from "../components/site-footer";

  // `location.pathname`, `/tr` ve `/en` takma adlarında paylaşım kartının
  // (`og:url`) gerçek adresi göstermesi için kullanılıyor.
}

export default function Landing() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    });
  }, [location.hash]);

  return (
    <div
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SiteNav variant="overlay" />
      <SiteFooter />
    </div>
  );
}
