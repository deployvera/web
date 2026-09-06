import type { ApiUser } from "./client";

/**
 *
 *
 */


export type SessionUser = {
  email: string;
  name: string | null;
  surname: string | null;
  role: string;
};

export function toSessionUser(user: ApiUser): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    surname: user.surname,
    role: user.role,
  };
}

  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; secure" : "";
}

  if (typeof document === "undefined") return;
}

/**
 * Çerez değerini güvenle çözer. Bozuk ya da elle düzenlenmiş değerlerde
 * `undefined` döner — sunucuda çökmemesi önemli.
 */
  if (!raw) return undefined;

  try {
      return undefined;
    }

    return {
    };
  } catch {
    return undefined;
  }
}

  if (typeof document === "undefined") return undefined;
}
