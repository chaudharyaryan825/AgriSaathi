import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as auth from "../api/services/authService";
import { getCurrentUser, createOrUpdateProfile } from "../api/services/userService";
import { USE_MOCKS, AUTH_EXPIRED_EVENT, TOKEN_KEY } from "../api/client";
import { changeLanguage, savedLanguage } from "../i18n";

const UserContext = createContext(null);
/** For components that may render outside the provider (they get null instead of an error). */
export const UserContextRaw = UserContext;

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  // Set when the saved login could not be checked because the server was unreachable (not the same as logged out).
  const [sessionError, setSessionError] = useState("");

  const applyProfile = useCallback((profile) => {
    setIsAuthenticated(true);
    if (profile.landId) {
      setUser(profile);
      setOnboarded(true);
      // The language picked on this device wins; the profile's language only applies on a device that never picked one.
      if (profile.language && !savedLanguage()) changeLanguage(profile.language);
    } else {
      setUser({ phone: profile.phone, name: profile.name });
      setOnboarded(false);
    }
  }, []);

  const restoreSession = useCallback(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setSessionError("");
    getCurrentUser()
      .then(applyProfile)
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403 || status === 404) {
          auth.logout(); // expired/invalid token or deleted account -> back to login
        } else {
          setSessionError(err?.message || "Cannot reach the server.");
        }
      })
      .finally(() => setLoading(false));
  }, [applyProfile]);

  // A request anywhere in the app got 401: the token expired while the app was open.
  useEffect(() => {
    if (USE_MOCKS) return undefined;
    const onExpired = () => {
      auth.logout();
      setUser(null);
      setIsAuthenticated(false);
      setOnboarded(false);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  useEffect(() => {
    if (USE_MOCKS) {
      const phone = auth.getSession();
      if (phone) {
        const profile = auth.getAccountProfile(phone);
        setIsAuthenticated(true);
        if (profile) {
          setUser(profile);
          setOnboarded(true);
          if (profile.language && !savedLanguage()) changeLanguage(profile.language);
        } else {
          setUser({ phone });
          setOnboarded(false);
        }
      }
      setLoading(false);
      return;
    }

    // Live mode: restore the session from the JWT by asking the backend who we are.
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (phone, password) => {
    const result = await auth.login(phone, password);
    setIsAuthenticated(true);
    if (result.profile) {
      setUser(result.profile);
      setOnboarded(true);
      if (result.profile.language && !savedLanguage()) changeLanguage(result.profile.language);
    } else {
      setUser({ phone: result.phone, name: result.name });
      setOnboarded(false);
    }
  }, []);

  const registerAccount = useCallback(async (phone, password, name) => {
    const result = await auth.register(phone, password, name);
    setIsAuthenticated(true);
    setUser({ phone: result.phone, name });
    setOnboarded(false);
  }, []);

  const logout = useCallback(() => {
    auth.logout();
    setUser(null);
    setIsAuthenticated(false);
    setOnboarded(false);
  }, []);

  const saveProfile = useCallback(
    async (profile) => {
      if (!USE_MOCKS) {
        // Live mode: persist to the backend; the response carries landId,
        // which the crop-recommendation calls depend on.
        const saved = await createOrUpdateProfile(profile);
        setUser(saved);
        if (profile.language) changeLanguage(profile.language);
        setOnboarded(true);
        return saved;
      }
      const phone = auth.getSession();
      const merged = { ...user, ...profile, phone };
      auth.saveAccountProfile(phone, merged);
      setUser(merged);
      if (profile.language) changeLanguage(profile.language);
      setOnboarded(true);
      return merged;
    },
    [user]
  );

  /** Switches the app language now and, for a farmer with a saved profile, stores it in the profile too (best effort). */
  const setLanguage = useCallback((lang) => {
    changeLanguage(lang);
    if (!onboarded || !user?.location) return;
    const payload = {
      name: user.name, language: lang, location: user.location, landAcres: user.landAcres, landAreaRaw: user.landAreaRaw,
      landUnit: user.landUnit, soilType: user.soilType, waterLevel: user.waterLevel, irrigationSource: user.irrigationSource,
      pastCrops: user.pastCrops, incomeBand: user.incomeBand,
    };
    saveProfile(payload).catch(() => { /* the device keeps the choice even if the server save fails */ });
  }, [onboarded, user, saveProfile]);

  return (
    <UserContext.Provider
      value={{ user, loading, isAuthenticated, onboarded, sessionError, retrySession: restoreSession, login, registerAccount, logout, saveProfile, setLanguage }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
