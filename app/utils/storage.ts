/* eslint-disable @typescript-eslint/no-explicit-any */
import UniversalCookie from "universal-cookie";

const cookie = new UniversalCookie();

const COOKIE_EXPIRATION_DAYS = 7;

export const setAccessTokenCookie = (accessToken: string) => {
  cookie.set("access_token", accessToken, {
    path: "/",
    expires: new Date(
      new Date().getTime() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
    ),
    // secure: process.env.NODE_ENV === "prod", // Enable secure flag in production
    secure: true, // Must be true for SameSite=None
    sameSite: "none",
    httpOnly: false,
  });
};

export const setLoginToken = (loginToken: string) => {
  const storage = sessionStorage;
  storage.set("loginToken", loginToken);
};

export const setStorage = (key: string, value: any) => {
  const storage = sessionStorage;
  storage.setItem(key, value);
};

export const getLoginToken = () => {
  const storage = sessionStorage;
  return storage.getItem("loginToken");
};

export const getAccessToken = () => {
  const storage = sessionStorage;
  return storage.getItem("accessToken");
};

export const setLoginTokenCookie = (loginToken: string) => {
  cookie.set("loginToken", JSON.stringify(loginToken), {
    path: "/",
    expires: new Date(
      new Date().getTime() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
    ),
    secure: process.env.NODE_ENV === "prod", // Enable secure flag in production
    httpOnly: false,
  });
};

export const getLoginTokenCookie = () => {
  return cookie.get("loginToken");
};

export const getAccessTokenFromCookie = (): string | undefined => {
  return cookie.get("access_token");
};

export const removeAccessTokenCookie = () => {
  cookie.remove("access_token", { path: "/" });
};

// Store-scoped token helpers — keyed by myshopifyDomain so each store has its own cookie
const storeTokenKey = (domain: string) =>
  `access_token_${domain.replace(/\./g, "_")}`;

export const setStoreAccessToken = (domain: string, accessToken: string) => {
  cookie.set(storeTokenKey(domain), accessToken, {
    path: "/",
    expires: new Date(
      new Date().getTime() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
    ),
    secure: true,
    sameSite: "none",
    httpOnly: false,
  });
};

export const getStoreAccessToken = (domain: string): string | undefined => {
  return cookie.get(storeTokenKey(domain));
};

export const removeStoreAccessToken = (domain: string) => {
  cookie.remove(storeTokenKey(domain), { path: "/" });
};

export const removeLoginTokenCookie = () => {
  cookie.remove("loginToken", { path: "/" });
};

export const setRefreshTokenCookie = (refreshToken: string) => {
  cookie.set("refresh_token", refreshToken, {
    path: "/",
    expires: new Date(
      new Date().getTime() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
    ),
    secure: process.env.NODE_ENV === "prod",
  });
};

export const getRefreshTokenFromCookie = () => {
  return cookie.get("refresh_token");
};

export const removeRefreshTokenCookie = () => {
  cookie.remove("refresh_token", { path: "/" });
};

export const setUserCookie = (user: any) => {
  cookie.set("user", JSON.stringify(user), {
    path: "/",
    expires: new Date(
      new Date().getTime() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000,
    ),
    secure: process.env.NODE_ENV === "prod",
    httpOnly: false,
  });
};

export const removeUserCookie = () => {
  cookie.remove("user", { path: "/" });
};

export const clearStorage = () => {
  const storage = sessionStorage;
  storage.clear();
};
