export const APP_NAME = "Tororo PiMall Obzolende";

export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  LOGOUT: "/logout",
  PROFILE: "/profile",
  DASHBOARD: "/dashboard",
};

export const USER_ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  EMPLOYEE: "EMPLOYEE",
  SELLER: "SELLER",
  BUYER: "BUYER",
} as const;

export const USER_STATUS = {
  ACTIVE: "ACTIVE",
  PENDING: "PENDING",
  SUSPENDED: "SUSPENDED",
  BANNED: "BANNED",
} as const;

export const PASSWORD = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 100,
  SALT_ROUNDS: 12,
};