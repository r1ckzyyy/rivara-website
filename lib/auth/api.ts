const API_BASE = "https://rivara-api.onrender.com";

export type ActiveUser = {
  id: number | string;
  name?: string;
  email?: string;
  phone?: string;
  role_name: string;
  school_id: number | string;
  school_name?: string;
  assigned_classes?: string[];
  assigned_subjects?: string[];
};

type LoginPayload = {
  email?: string;
  phone?: string;
  password: string;
};

function normalizeActiveUser(raw: Record<string, unknown>): ActiveUser {
  const nested =
    typeof raw.user === "object" && raw.user !== null
      ? (raw.user as Record<string, unknown>)
      : null;

  const source = nested ?? raw;

  const role =
    (source.role_name as string) ??
    (source.role as string) ??
    (Array.isArray(source.roles) && (source.roles[0] as { name?: string })?.name) ??
    "User";

  return {
    id: (source.id ?? source.user_id ?? raw.id) as number | string,
    name: (source.name as string) ?? undefined,
    email: (source.email as string) ?? undefined,
    phone: (source.phone as string) ?? undefined,
    role_name: role,
    school_id: (source.school_id ?? source.schoolId ?? raw.school_id) as number | string,
    school_name: (source.school_name ?? source.schoolName) as string | undefined,
    assigned_classes: source.assigned_classes as string[] | undefined,
    assigned_subjects: source.assigned_subjects as string[] | undefined,
  };
}

export async function loginWithCredentials(
  payload: LoginPayload,
): Promise<{ user: ActiveUser } | { error: string }> {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    return {
      error:
        (data.error as string) ||
        (data.message as string) ||
        "Invalid credentials. Please try again.",
    };
  }

  const user = normalizeActiveUser(data);
  if (user.id == null || user.school_id == null) {
    return { error: "Login succeeded but user profile was incomplete. Contact support." };
  }

  return { user };
}

export function persistActiveUser(user: ActiveUser): void {
  localStorage.setItem("active_user", JSON.stringify(user));
}

export function getActiveUser(): ActiveUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("active_user");
    return raw ? (JSON.parse(raw) as ActiveUser) : null;
  } catch {
    return null;
  }
}
