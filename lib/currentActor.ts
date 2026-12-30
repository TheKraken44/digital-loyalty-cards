import { cookies } from "next/headers";
import { actorFromCookie, type Actor } from "./staff";

export async function currentActor(): Promise<Actor | null> {
  try {
    return await actorFromCookie((await cookies()).get("mpin")?.value);
  } catch {
    return null; // outside a request
  }
}
