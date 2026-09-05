import {
  CreditCard,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Server,
  Settings,
  User,
  X,
} from "lucide-react";
import "./com.css";
import "./client-panel.css";
import { ACCOUNT } from "../data/account";

  {
    items: [
    ],
  },
  {
    items: [
    ],
  },
];

  return (

              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                    >
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

          </span>
        </div>
      </div>
    </div>
  );
}

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
      {/* Masaüstü kenar çubuğu */}
      </aside>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
        >
        </button>
      </header>

      {menuOpen && (
        <>
          </aside>
        </>
      )}

        </div>
      </main>
    </div>
  );
}
