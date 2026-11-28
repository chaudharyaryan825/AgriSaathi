import { apiClient, USE_MOCKS } from "../client";

/**
 * Mock auth store (localStorage-backed) so login/signup work end-to-end
 * in demos without a backend. Swap USE_MOCKS=false to call the real
 * Spring Boot endpoints below — the function signatures/returns already
 * match what those endpoints should return (JWT + profile).
 */
const ACCOUNTS_KEY = "agrisaathi_accounts";
const SESSION_KEY = "agrisaathi_session";

const readAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
};
const writeAccounts = (accts) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accts));

/** POST /api/auth/register  { phone, password, name } -> { token, profile } */
export async function register(phone, password, name) {
  if (USE_MOCKS) {
    const accts = readAccounts();
    if (accts[phone]) throw new Error("An account with this phone number already exists.");
    accts[phone] = { password, name, profile: null };
    writeAccounts(accts);
    localStorage.setItem(SESSION_KEY, phone);
    return { phone, name, profile: null };
  }
  const { data } = await apiClient.post("/auth/register", { phone, password, name });
  localStorage.setItem("agrisaathi_token", data.token);
  return data;
}

/** POST /api/auth/login  { phone, password } -> { token, profile } */
export async function login(phone, password) {
  if (USE_MOCKS) {
    const accts = readAccounts();
    const acct = accts[phone];
    if (!acct || acct.password !== password) {
      throw new Error("Invalid phone number or password.");
    }
    localStorage.setItem(SESSION_KEY, phone);
    return { phone, name: acct.name, profile: acct.profile };
  }
  const { data } = await apiClient.post("/auth/login", { phone, password });
  localStorage.setItem("agrisaathi_token", data.token);
  return data;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("agrisaathi_token");
  localStorage.removeItem("agrisaathi_onboarded");
}

export function getSession() {
  return localStorage.getItem(SESSION_KEY);
}

/** Persist the completed profile against the logged-in account (mock only). */
export function saveAccountProfile(phone, profile) {
  if (!USE_MOCKS) return;
  const accts = readAccounts();
  if (!accts[phone]) accts[phone] = { password: "", name: profile.name, profile };
  else accts[phone].profile = profile;
  writeAccounts(accts);
}

export function getAccountProfile(phone) {
  if (!USE_MOCKS) return null;
  return readAccounts()[phone]?.profile || null;
}
