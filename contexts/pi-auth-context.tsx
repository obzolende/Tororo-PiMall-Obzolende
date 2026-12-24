"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import { useSession } from "next-auth/react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";

import {
  api,
  setApiAuthToken,
} from "@/lib/api";

/* =========================================================
   TYPES
========================================================= */

export type LoginDTO = {
  id: string;
  username: string;
  credits_balance: number;
  terms_accepted: boolean;
  walletAddress: string | null;
};

interface PiAuthResult {
  accessToken: string;
  user: {
    uid: string;
    username: string;
    wallet_address?: string;
  };
}

interface PiPayment {
  identifier?: string;
  amount?: number;
  memo?: string;
  metadata?: Record<string, any>;
  transaction?: {
    txid?: string;
    verified?: boolean;
  };
  status?: {
    developer_approved?: boolean;
    transaction_verified?: boolean;
    developer_completed?: boolean;
  };
}

interface PiCreatePaymentData {
  amount: number;
  memo: string;
  metadata?: Record<string, any>;
}

interface PiPaymentCallbacks {
  onReadyForServerApproval: (
    paymentId: string
  ) => void | Promise<void>;

  onReadyForServerCompletion: (
    paymentId: string,
    txid: string
  ) => void | Promise<void>;

  onCancel: (
    paymentId: string
  ) => void | Promise<void>;

  onError: (
    error: Error,
    payment?: PiPayment
  ) => void | Promise<void>;
}

/* =========================================================
   PI SDK GLOBAL TYPE
========================================================= */

declare global {
  interface Window {
    Pi: {
      init: (options: {
        version: string;
        sandbox: boolean;
      }) => Promise<void> | void;

      authenticate: (
        scopes: string[],
        onIncompletePaymentFound?: (
          payment: PiPayment
        ) => void | Promise<void>
      ) => Promise<PiAuthResult>;

      signIn: (options: {
        clientId: string;
        redirectUri: string;
        scopes?: string[];
        state?: string;
      }) => void;

      createPayment: (
        paymentData: PiCreatePaymentData,
        callbacks: PiPaymentCallbacks
      ) => Promise<PiPayment>;

      Wallet: {
  getUserMigratedWalletAddresses: () => Promise<{
    wallets: Array<{
      publicKey: string;
    }>;
  }>;
};
    };
  }
}
/* =========================================================
   CONSTANTS
========================================================= */

const COMMUNICATION_REQUEST_TYPE =
  "@pi:app:sdk:communication_information_request";

const DEFAULT_ERROR_MESSAGE =
  "Failed to authenticate or login. Please refresh and try again.";

/* =========================================================
   HELPERS
========================================================= */

function isInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch (error) {
    if (
      error instanceof DOMException &&
      (
        error.name === "SecurityError" ||
        error.code === DOMException.SECURITY_ERR ||
        error.code === 18
      )
    ) {
      return true;
    }

    if (
      error instanceof Error &&
      /Permission denied/i.test(error.message)
    ) {
      return true;
    }

    throw error;
  }
}

function parseJsonSafely(value: any): any {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  return typeof value === "object" &&
    value !== null
    ? value
    : null;
}

/* =========================================================
   AUTH CONTEXT
========================================================= */

interface PiAuthContextType {
  isAuthenticated: boolean;
  authMessage: string;
  hasError: boolean;
  piAccessToken: string | null;
  userData: LoginDTO | null;
  walletAddress: string | null;
  error: string | null;
  reinitialize: () => Promise<void>;
  signInWithPiOAuth: () => Promise<void>;
}

const PiAuthContext =
  createContext<PiAuthContextType | undefined>(
    undefined
  );

/* =========================================================
   LOAD PI SDK
========================================================= */


const loadPiSDK = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!PI_NETWORK_CONFIG.SDK_URL) {
      reject(new Error("SDK URL is not set"));
      return;
    }

    if (typeof window.Pi !== "undefined") {
      resolve();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${PI_NETWORK_CONFIG.SDK_URL}"]`
    );

    const script = existingScript ?? document.createElement("script");

    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };

    const finish = (error?: Error) => {
      if (settled) return;

      settled = true;
      cleanup();

      if (error) {
        reject(error);
        return;
      }

      if (typeof window.Pi === "undefined") {
        reject(
          new Error("Pi SDK loaded but Pi object is unavailable.")
        );
        return;
      }

      console.log("Pi SDK loaded successfully");
      resolve();
    };

    const handleLoad = () => finish();

   const handleError: () => void = () => {
      finish(new Error("Failed to load Pi SDK script"));
    };

    const timeoutId = window.setTimeout(() => {
      finish(new Error("Pi SDK loading timed out."));
    }, 15000);

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });

    if (!existingScript) {
      script.src = PI_NETWORK_CONFIG.SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
};

/* =========================================================
   APP STUDIO PARENT CREDENTIALS
========================================================= */

function requestParentCredentials(): Promise<{
  accessToken: string;
  appId: string | null;
} | null> {
  if (!isInIframe()) {
    return Promise.resolve(null);
  }

  const requestId =
    `${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;

  const timeoutMs = 1500;

  return new Promise((resolve) => {
    let timeoutId:
      ReturnType<typeof setTimeout> | null =
      null;

    const cleanup = (
      listener: (event: MessageEvent) => void
    ) => {
      window.removeEventListener(
        "message",
        listener
      );

      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    };

    const messageListener = (
      event: MessageEvent
    ) => {
      if (
        event.source !== window.parent
      ) {
        return;
      }

      const data =
        parseJsonSafely(event.data);

      if (
        !data ||
        data.type !==
          COMMUNICATION_REQUEST_TYPE ||
        data.id !== requestId
      ) {
        return;
      }

      cleanup(messageListener);

      const payload =
        typeof data.payload === "object" &&
        data.payload !== null
          ? data.payload
          : {};

      const accessToken =
        typeof payload.accessToken === "string"
          ? payload.accessToken
          : null;

      const appId =
        typeof payload.appId === "string"
          ? payload.appId
          : null;

      resolve(
        accessToken
          ? {
              accessToken,
              appId,
            }
          : null
      );
    };

    timeoutId = setTimeout(() => {
      cleanup(messageListener);
      resolve(null);
    }, timeoutMs);

    window.addEventListener(
      "message",
      messageListener
    );

    window.parent.postMessage(
      JSON.stringify({
        type:
          COMMUNICATION_REQUEST_TYPE,
        id: requestId,
      }),
      "*"
    );
  });
}

/* =========================================================
   PROVIDER
========================================================= */

export function PiAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { status: sessionStatus } = useSession();

  /* =========================================================
     PROVIDER STATE
  ========================================================= */

  const [
    isAuthenticated,
    setIsAuthenticated,
  ] = useState(false);

  const [
    authMessage,
    setAuthMessage,
  ] = useState("Initializing...");

  const [
    hasError,
    setHasError,
  ] = useState(false);

  const [
    piAccessToken,
    setPiAccessToken,
  ] = useState<string | null>(null);

  const [
    userData,
    setUserData,
  ] = useState<LoginDTO | null>(null);

  const [
    walletAddress,
    setWalletAddress,
  ] = useState<string | null>(null);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /* =========================================================
     INCOMPLETE PAYMENT HANDLER
  ========================================================= */

  const handleIncompletePayment = async (
  payment: PiPayment
): Promise<void> => {
  const paymentId = payment.identifier;

  if (!paymentId) {
    console.error(
      "Incomplete Pi payment has no identifier."
    );
    return;
  }

  console.log(
    "Incomplete Pi payment detected:",
    paymentId
  );

  // Server-side recovery will be connected here
  // after its API route has been implemented.
};

  /* =========================================================
     LOCAL NEXT.JS PI LOGIN
  ========================================================= */

  const authenticateAndLogin = async (
    accessToken: string,
    _appId: string | null,
    walletAddress: string | null
  ): Promise<void> => {
    setAuthMessage("Verifying Pi account...");

    if (
      !accessToken ||
      typeof accessToken !== "string"
    ) {
      throw new Error(
        "Pi access token is missing."
      );
    }

    const loginRes =
      await api.post<{
        success: boolean;
      user?: {
  uid: string;
  username: string;
  walletAddress: string | null;
};
        message?: string;
      }>("/api/pi/login", {
        accessToken,
        walletAddress,
      });

    if (
      !loginRes.data.success ||
      !loginRes.data.user
    ) {
      throw new Error(
        loginRes.data.message ||
          "Pi authentication could not be verified."
      );
    }

    setPiAccessToken(accessToken);
    setApiAuthToken(accessToken);

   setUserData({
  id: loginRes.data.user.uid,
  username: loginRes.data.user.username,
  credits_balance: 0,
  terms_accepted: true,
  walletAddress: loginRes.data.user.walletAddress,
});

    setIsAuthenticated(true);

    setAuthMessage(
      "Pi authentication successful."
    );
  };

  /* =========================================================
     PI SDK AUTHENTICATION
  ========================================================= */

  const authenticateViaPiSdk =
    async (): Promise<void> => {
      setAuthMessage("Initializing Pi Network...");

      await window.Pi.init({
        version: "2.0",
        sandbox: PI_NETWORK_CONFIG.SANDBOX,
      });

      setAuthMessage(
        "Authenticating with Pi Network..."
      );

      console.log(
        "PI SDK INIT CONFIG:",
        PI_NETWORK_CONFIG
      );

      const piAuthResult =
        await window.Pi.authenticate(
          [
            "username",
            "payments",
            "wallet_address",
          ],
          handleIncompletePayment
        );

      if (
        !piAuthResult ||
        !piAuthResult.accessToken
      ) {
        throw new Error(
          "Pi authentication did not return an access token."
        );
      }

      console.log(
        "Pi authentication user fields:",
        Object.keys(piAuthResult.user ?? {})
      );

console.log(
  "Wallet address value:",
  piAuthResult.user?.wallet_address ?? "NOT RETURNED"
);

      console.log(
        "Pi wallet address received:",
        Boolean(
          piAuthResult.user?.wallet_address
        )
      );

   let receivedWalletAddress =
  piAuthResult.user?.wallet_address?.trim() || null;

let walletAddressSource = receivedWalletAddress
  ? "Pi authentication"
  : "Unavailable";

if (!receivedWalletAddress) {
  try {
    const walletModule = window.Pi.Wallet;

    if (
      walletModule &&
      typeof walletModule.getUserMigratedWalletAddresses === "function"
    ) {
      const walletResult =
        await walletModule.getUserMigratedWalletAddresses();

      const addresses = (walletResult.wallets ?? [])
        .map((wallet) => wallet.publicKey?.trim())
        .filter(
          (address): address is string =>
            typeof address === "string" && address.length > 0
        );

      if (addresses.length === 1) {
        receivedWalletAddress = addresses[0];
        walletAddressSource = "Pi Wallet SDK";
      } else if (addresses.length > 1) {
        console.warn(
          "Multiple migrated Pi wallet addresses returned. Network selection is required."
        );
      }
    }
  } catch (walletError) {
    console.warn(
      "Unable to retrieve migrated Pi wallet addresses:",
      walletError
    );
  }
}

console.log(
  "Wallet address source:",
  walletAddressSource
);

console.log(
  "Wallet address available:",
  Boolean(receivedWalletAddress)
);

setWalletAddress(receivedWalletAddress);

      /*
       * Verify Pi identity through our own
       * Next.js backend and send the SDK wallet
       * address when one is provided.
       */

      await authenticateAndLogin(
        piAuthResult.accessToken,
        null,
        receivedWalletAddress
      );
    };

  /* =========================================================
     ERROR MESSAGE
  ========================================================= */

  const getErrorMessage = (
    authError: unknown
  ): string => {
    if (!(authError instanceof Error)) {
      return DEFAULT_ERROR_MESSAGE;
    }

    const errorMessage =
      authError.message;

    if (
      errorMessage.includes("SDK failed to load")
    ) {
      return (
        "Failed to load Pi Network SDK. " +
        "Please check your internet connection."
      );
    }

    if (
      errorMessage.includes("access token")
    ) {
      return (
        "Pi authentication did not provide a valid access token."
      );
    }

    if (
      errorMessage.includes("authentication") ||
      errorMessage.includes("Authentication")
    ) {
      return (
        "Pi Network authentication failed. " +
        "Please try again."
      );
    }

    if (errorMessage.includes("verify")) {
      return (
        "Unable to verify your Pi account. " +
        "Please try again."
      );
    }

    return errorMessage || DEFAULT_ERROR_MESSAGE;
  };

  /* =========================================================
     INITIALIZE PI AND AUTHENTICATE
  ========================================================= */

  const initializePiAndAuthenticate =
    async (): Promise<void> => {
      setError(null);
      setHasError(false);

      console.count(
        "Pi authentication initialization"
      );

      setIsAuthenticated(false);

      try {
        /*
         * First check whether the application is
         * running inside the Pi/App Studio iframe.
         */

        const parentCredentials =
          await requestParentCredentials();

        console.log(
          "Pi parent credentials received:",
          Boolean(parentCredentials)
        );

        if (parentCredentials) {
          /*
           * Parent supplied a Pi access token.
           * Verify it through our own backend.
           */

          await authenticateAndLogin(
            parentCredentials.accessToken,
            parentCredentials.appId,
            null
          );
        } else {
          /*
           * Normal browser/Pi SDK flow.
           */

          setAuthMessage(
            "Loading Pi Network SDK..."
          );

          if (
            typeof window.Pi === "undefined"
          ) {
            await loadPiSDK();
          }

          if (
            typeof window.Pi === "undefined"
          ) {
            throw new Error(
              "SDK failed to load: Pi object not available after script load"
            );
          }

          await authenticateViaPiSdk();
        }

        setIsAuthenticated(true);
        setHasError(false);
        setError(null);
      } catch (authError) {
        console.error(
          "Pi authentication error:",
          authError
        );

        const message =
          getErrorMessage(authError);

        setIsAuthenticated(false);
        setHasError(true);
        setError(message);
        setAuthMessage(message);
      }
    };

  /* =========================================================
     INITIAL AUTHENTICATION
  ========================================================= */

  useEffect(() => {
    if (sessionStatus === "loading") {
      return;
    }

    let cancelled = false;

    const initialize = async () => {
      if (cancelled) {
        return;
      }

      await initializePiAndAuthenticate();
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [sessionStatus]);

  /* =========================================================
     CONTEXT VALUE
  ========================================================= */


  const signInWithPiOAuth = async (): Promise<void> => {
    try {
      setError(null);
      setHasError(false);
      setAuthMessage("Starting Pi Sign-in...");

      const clientId =
        process.env.NEXT_PUBLIC_PI_OAUTH_CLIENT_ID;

      if (!clientId) {
        throw new Error(
          "Pi OAuth Client ID is missing. Check your .env.local file."
        );
      }

      if (typeof window === "undefined" || !window.Pi) {
        throw new Error(
          "Pi SDK is not available. Open the app in Pi Browser."
        );
      }

      await window.Pi.init({
        version: "2.0",
        sandbox: PI_NETWORK_CONFIG.SANDBOX,
      });

      const state = crypto.randomUUID();

      sessionStorage.setItem("pi_oauth_state", state);

      window.Pi.signIn({
        clientId,
        redirectUri: `${window.location.origin}/signin/callback`,
        scopes: ["username", "wallet_address"],
        state,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to start Pi Sign-in.";

      setError(message);
      setHasError(true);
      setAuthMessage(message);
    }
  };


   const contextValue: PiAuthContextType = {
    isAuthenticated,
    authMessage,
    hasError,
    piAccessToken,
    userData,
    walletAddress,
    error,
    reinitialize: initializePiAndAuthenticate,
    signInWithPiOAuth,
  };

  return (
    <PiAuthContext.Provider
      value={contextValue}
    >
      {children}
    </PiAuthContext.Provider>
  );
}

/* =========================================================
   USE PI AUTH
========================================================= */

export function usePiAuth(): PiAuthContextType {
  const context =
    useContext(PiAuthContext);

  if (!context) {
    throw new Error(
      "usePiAuth must be used inside PiAuthProvider"
    );
  }

  return context;
}
