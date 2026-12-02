import { cookies } from "next/headers";
import { dictionaries, LANG_COOKIE, type Lang } from "@/lib/i18n/dictionaries";

export async function getServerLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LANG_COOKIE)?.value;
  return value === "en" ? "en" : "ar";
}

export async function getServerI18n() {
  const lang = await getServerLang();
  return {
    lang,
    dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
    t: dictionaries[lang],
  };
}
