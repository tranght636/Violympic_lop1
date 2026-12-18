import { FormEvent, useEffect, useState } from "react";
import {
  GraduationCap,
  Loader2,
  LogIn,
  Plus,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { AuthUser, UserProfile, UserRole } from "../types/auth";
import { setServerTtsEnabled } from "../utils/ttsClient";

interface LoginScreenProps {
  onLoginSuccess: (token: string, user: AuthUser) => void;
}

const PROFILES_STORAGE_KEY = "olympic_user_profiles_v1";

const DEFAULT_PROFILES: UserProfile[] = [
  { username: "thao", displayName: "Thao", role: "admin", isDefault: true },
  { username: "khoai", displayName: "Khoai", role: "student", isDefault: true },
];

function normalizeNameKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function loadLocalProfiles(): UserProfile[] {
  if (typeof window === "undefined") return DEFAULT_PROFILES;
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILES;
    const parsed = JSON.parse(raw) as UserProfile[];
    if (!Array.isArray(parsed)) return DEFAULT_PROFILES;
    return mergeProfiles(DEFAULT_PROFILES, parsed);
  } catch {
    return DEFAULT_PROFILES;
  }
}

function saveLocalProfiles(profiles: UserProfile[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeProfiles(primary: UserProfile[], secondary: UserProfile[]): UserProfile[] {
  const map = new Map<string, UserProfile>();
  for (const item of [...primary, ...secondary]) {
    if (!item || typeof item.displayName !== "string") continue;
    if (item.role !== "admin" && item.role !== "student") continue;
    const cleanName = item.displayName.trim().replace(/\s+/g, " ");
    if (!cleanName) continue;
    const key = normalizeNameKey(cleanName);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        username: key,
        displayName: cleanName,
        role: item.role,
        isDefault: Boolean(item.isDefault),
      });
    } else if (existing.isDefault) {
      map.set(key, existing);
    }
  }
  return Array.from(map.values());
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadLocalProfiles());
  const [nameInput, setNameInput] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("student");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/profiles")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.ttsEnabled === "boolean") {
          setServerTtsEnabled(data.ttsEnabled);
        }
        if (!Array.isArray(data.profiles)) return;
        setProfiles((prev) => {
          const merged = mergeProfiles(data.profiles as UserProfile[], prev);
          saveLocalProfiles(merged);
          return merged;
        });
      })
      .catch(() => {
        // Keep local profiles when offline or unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  async function loginWithName(targetName: string, fallbackRole?: UserRole) {
    const cleanName = targetName.trim().replace(/\s+/g, " ");
    if (!cleanName) {
      setErrorMessage("Vui lòng nhập tên người dùng.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");

    const matchedLocal = profiles.find(
      (p) => normalizeNameKey(p.displayName) === normalizeNameKey(cleanName)
    );
    const effectiveFallbackRole = fallbackRole ?? (matchedLocal && !matchedLocal.isDefault ? matchedLocal.role : undefined);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: cleanName,
          role: effectiveFallbackRole,
        }),
      });

      const data = await response.json();
      if (response.status === 404 && data?.notFound) {
        setIsCreateOpen(true);
        setNewName(cleanName);
        setInfoMessage(
          `Chưa có người dùng "${cleanName}". Hãy chọn vai trò Phụ huynh hoặc Học sinh để tạo mới nhé!`
        );
        return;
      }

      if (!response.ok || !data?.token || !data?.user) {
        throw new Error(data?.error || "Không thể đăng nhập lúc này.");
      }

      if (Array.isArray(data.profiles)) {
        const merged = mergeProfiles(data.profiles as UserProfile[], profiles);
        setProfiles(merged);
        saveLocalProfiles(merged);
      }

      onLoginSuccess(data.token, data.user as AuthUser);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể đăng nhập lúc này. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickLoginSubmit(event: FormEvent) {
    event.preventDefault();
    await loginWithName(nameInput);
  }

  async function handleCreateUserSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanName = newName.trim().replace(/\s+/g, " ");
    if (!cleanName) {
      setErrorMessage("Vui lòng nhập tên người dùng mới.");
      return;
    }

    const duplicate = profiles.find(
      (p) => normalizeNameKey(p.displayName) === normalizeNameKey(cleanName)
    );
    if (duplicate) {
      setErrorMessage(
        `Tên "${duplicate.displayName}" đã tồn tại (${
          duplicate.role === "admin" ? "Phụ huynh" : "Học sinh"
        }). Bạn có thể bấm vào tên đó để đăng nhập luôn!`
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: cleanName,
          role: newRole,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.token || !data?.user) {
        throw new Error(data?.error || "Không thể tạo người dùng mới.");
      }

      const createdProfile: UserProfile = {
        username: normalizeNameKey(cleanName),
        displayName: cleanName,
        role: newRole,
        isDefault: false,
      };
      const nextProfiles = mergeProfiles(
        Array.isArray(data.profiles) ? (data.profiles as UserProfile[]) : profiles,
        [...profiles, createdProfile]
      );
      setProfiles(nextProfiles);
      saveLocalProfiles(nextProfiles);

      onLoginSuccess(data.token, data.user as AuthUser);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể tạo người dùng lúc này."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteCustomProfile(profile: UserProfile) {
    if (profile.isDefault) return;
    const key = normalizeNameKey(profile.displayName);
    const updatedLocal = profiles.filter((p) => normalizeNameKey(p.displayName) !== key);
    setProfiles(updatedLocal);
    saveLocalProfiles(updatedLocal);

    try {
      await fetch(`/api/auth/profiles/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore network errors when deleting local profile
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f8fc] px-4 py-8 text-slate-900">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-3xl shadow-xs">
            🏆
          </div>
          <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">
            Violympic Lớp 1
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Chọn hoặc nhập tên để vào học
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-600">
            Không cần mật khẩu — chọn đúng vai trò Phụ huynh hoặc Học sinh là bắt đầu ngay.
          </p>
        </div>

        {/* Quick Name Login Form */}
        <form onSubmit={handleQuickLoginSubmit} className="space-y-3">
          <label
            htmlFor="login-username"
            className="block text-xs font-extrabold text-slate-700 sm:text-sm"
          >
            Đăng nhập nhanh bằng tên
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                autoFocus
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (errorMessage) setErrorMessage("");
                  if (infoMessage) setInfoMessage("");
                }}
                placeholder="Nhập tên (ví dụ: Thao, Khoai...)"
                className="h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50/70 pr-3.5 pl-10 text-sm font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-base"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-tactile inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-sky-700 disabled:pointer-events-none disabled:opacity-60 whitespace-nowrap shrink-0 sm:text-base"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang vào...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Vào ngay</span>
                </>
              )}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 sm:text-sm"
          >
            {errorMessage}
          </div>
        )}

        {infoMessage && (
          <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-bold text-sky-800 sm:text-sm">
            {infoMessage}
          </div>
        )}

        {/* Saved Profiles List */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-wide text-slate-500 uppercase">
              Người dùng có sẵn ({profiles.length})
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen((prev) => !prev);
                setErrorMessage("");
                setInfoMessage("");
                if (!isCreateOpen && nameInput.trim()) {
                  setNewName(nameInput.trim());
                }
              }}
              className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                isCreateOpen
                  ? "border-slate-300 bg-slate-100 text-slate-700"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              {isCreateOpen ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  <span>Đóng tạo mới</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tạo người dùng mới</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {profiles.map((profile) => {
              const isParent = profile.role === "admin";
              return (
                <div key={profile.username} className="group relative">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => loginWithName(profile.displayName, profile.role)}
                    className={`btn-tactile flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all disabled:pointer-events-none disabled:opacity-60 ${
                      isParent
                        ? "border-amber-200 bg-amber-50/70 hover:border-amber-400 hover:bg-amber-50"
                        : "border-sky-200 bg-sky-50/70 hover:border-sky-400 hover:bg-sky-50"
                    } ${!profile.isDefault ? "pr-10" : ""}`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isParent
                          ? "bg-amber-500 text-white"
                          : "bg-sky-600 text-white"
                      }`}
                    >
                      {isParent ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : (
                        <GraduationCap className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-black text-slate-900 sm:text-base">
                        {profile.displayName}
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          isParent ? "text-amber-800" : "text-sky-800"
                        }`}
                      >
                        {isParent ? "Phụ huynh · Toàn quyền" : "Học sinh · Vào thi"}
                      </div>
                    </div>
                  </button>

                  {!profile.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomProfile(profile)}
                      title={`Xóa người dùng ${profile.displayName}`}
                      aria-label={`Xóa người dùng ${profile.displayName}`}
                      className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-100 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Create New User Panel */}
        {isCreateOpen && (
          <form
            onSubmit={handleCreateUserSubmit}
            className="mt-5 space-y-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-black text-emerald-950">
              <UserPlus className="h-4 w-4 text-emerald-700" />
              <span>Thêm người dùng mới</span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="create-username"
                className="block text-xs font-extrabold text-slate-700"
              >
                Tên người dùng mới
              </label>
              <input
                id="create-username"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Ví dụ: Bố Hùng, Mẹ Lan, Bé Bông..."
                className="h-11 w-full rounded-xl border border-emerald-300 bg-white px-3.5 text-sm font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-extrabold text-slate-700">
                Chọn vai trò
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setNewRole("admin")}
                  className={`flex items-start gap-2.5 rounded-xl border-2 p-3 text-left transition-all ${
                    newRole === "admin"
                      ? "border-amber-500 bg-amber-50 shadow-xs"
                      : "border-slate-200 bg-white hover:border-amber-300"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      newRole === "admin"
                        ? "bg-amber-500 text-white"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900">Phụ huynh</div>
                    <div className="mt-0.5 text-xs font-medium leading-snug text-slate-600">
                      Toàn quyền chỉnh sửa đề, thêm/xóa câu hỏi &amp; xem đáp án như Thao
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNewRole("student")}
                  className={`flex items-start gap-2.5 rounded-xl border-2 p-3 text-left transition-all ${
                    newRole === "student"
                      ? "border-sky-600 bg-sky-50 shadow-xs"
                      : "border-slate-200 bg-white hover:border-sky-300"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      newRole === "student"
                        ? "bg-sky-600 text-white"
                        : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900">Học sinh</div>
                    <div className="mt-0.5 text-xs font-medium leading-snug text-slate-600">
                      Chỉ vào thi tuần tự từng câu và xem thành tích như Khoai
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 disabled:pointer-events-none disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang tạo tài khoản...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Tạo người dùng &amp; Đăng nhập</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
