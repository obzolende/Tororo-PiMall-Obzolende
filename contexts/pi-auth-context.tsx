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
};

interface PiAuthResult {
  accessToken: string;
  user: {
    uid: string;
    username: string;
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

      createPayment: (
        paymentData: PiCreatePaymentData,
        callbacks: PiPaymentCallbacks
      ) => Promise<PiPayment>;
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
  error: string | null;
  reinitialize: () => Promise<void>;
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
      reject(
        new Error("SDK URL is not set")
      );
      return;
    }

    if (typeof window.Pi !== "undefined") {
      resolve();
      return;
    }

    const existingScript =
      document.querySelector(
        `script[src="${PI_NETWORK_CONFIG.SDK_URL}"]`
      );

    if (existingScript) {
      existingScript.addEventListener(
        "load",
        () => resolve()
      );

      existingScript.addEventListener(
        "error",
        () =>
          reject(
            new Error(
              "Failed to load Pi SDK script"
            )
          )
      );

      return;
    }

    const script =
      document.createElement("script");

    script.src =
      PI_NETWORK_CONFIG.SDK_URL;

    script.async = true;

    script.onload = () => {
      console.log(
        "✅ Pi SDK script loaded successfully"
      );

      resolve();
    };

    script.onerror = () => {
      console.error(
        "❌ Failed to load Pi SDK script"
      );

      reject(
        new Error(
          "Failed to load Pi SDK script"
        )
      );
    };

    document.head.appendChild(script);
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
    error,
    setError,
  ] = useState<string | null>(null);

  /* =========================================================
     LOCAL NEXT.JS PI LOGIN
     
     The browser sends the Pi access token to our own
     Next.js API route:
     
       POST /api/pi/login
     
     The server then verifies the token directly with Pi.
  ========================================================= */

  const authenticateAndLogin = async (
    accessToken: string,
    _appId: string | null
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
        };
        message?: string;
      }>("/api/pi/login", {
        accessToken,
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

    /*
     * Authentication succeeded.
     * Store the Pi token for authenticated API calls
     * during this browser session.
     */
    setPiAccessToken(accessToken);

    setApiAuthToken(accessToken);

    /*
     * Our local application user representation.
     *
     * Pi provides uid and username.
     * Other application-specific fields start with
     * safe defaults and can be populated later from
     * our own database.
     */
    setUserData({
      id: loginRes.data.user.uid,
      username: loginRes.data.user.username,
      credits_balance: 0,
      terms_accepted: true,
    });

    setAuthMessage("Pi authentication successful.");
  };

  /* =========================================================
     ERROR MESSAGE
  ========================================================= */

  const getErrorMessage = (
    authError: unknown
  ): string => {
    if (!(authError instanceof Error)) {
      return (
        "An unexpected error occurred. Please try again."
      );
    }

    const errorMessage =
      authError.message;

    if (
      errorMessage.includes(
        "SDK failed to load"
      )
    ) {
      return (
        "Failed to load Pi Network SDK. " +
        "Please check your internet connection."
      );
    }

    if (
      errorMessage.includes(
        "access token"
      )
    ) {
      return (
        "Pi authentication did not provide a valid access token."
      );
    }

    if (
      errorMessage.includes(
        "authentication"
      ) ||
      errorMessage.includes(
        "Authentication"
      )
    ) {
      return (
        "Pi Network authentication failed. " +
        "Please try again."
      );
    }

    if (
      errorMessage.includes(
        "verify"
      ) ||
      errorMessage.includes(
        "verified"
      )
    ) {
      return (
        "Pi account verification failed. " +
        "Please try again."
      );
    }

    return (
      `Authentication error: ${errorMessage}`
    );
  };

  /* =========================================================
     INCOMPLETE PAYMENT CALLBACK
  ========================================================= */

  const handleIncompletePayment =
    async (
      payment: PiPayment
    ): Promise<void> => {
      console.log(
        "Incomplete Pi payment found:",
        payment
      );
    };

  /* =========================================================
     PI SDK AUTHENTICATION
  ========================================================= */

  const authenticateViaPiSdk =
    async (): Promise<void> => {
      setAuthMessage(
        "Initializing Pi Network..."
      );

      await window.Pi.init({
        version: "2.0",
        sandbox:
          PI_NETWORK_CONFIG.SANDBOX,
      });

      setAuthMessage(
        "Authenticating with Pi Network..."
      );

      const piAuthResult =
        await window.Pi.authenticate(
          [
            "username",
            "payments",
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

      /*
       * IMPORTANT:
       *
       * We do NOT call the old App Studio backend
       * login endpoint here.
       *
       * Everything goes through our own Next.js
       * /api/pi/login route.
       */
      await authenticateAndLogin(
        piAuthResult.accessToken,
        null
      );
    };

  /* =========================================================
     INITIALIZE PI AND AUTHENTICATE
  ========================================================= */

  const initializePiAndAuthenticate =
    async (): Promise<void> => {
      setError(null);
      setHasError(false);
      console.count("Pi authentication initialization");
      setIsAuthenticated(false);

      try {
        /*
         * First check whether the application is running
         * inside the Pi/App Studio iframe and whether the
         * parent can provide credentials.
         */
        const parentCredentials =
          await requestParentCredentials();

        console.log(
          "Pi parent credentials:",
          parentCredentials
        );

        if (parentCredentials) {
          /*
           * Parent supplied a Pi access token.
           * Still send it through our own Next.js
           * verification route.
           */
          await authenticateAndLogin(
            parentCredentials.accessToken,
            parentCredentials.appId
          );
        } else {
          /*
           * Normal browser/Pi SDK flow.
           */
          setAuthMessage(
            "Loading Pi Network SDK..."
          );

          if (
            typeof window.Pi ===
            "undefined"
          ) {
            await loadPiSDK();
          }

          if (
            typeof window.Pi ===
            "undefined"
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
    let cancelled = false;

    const initialize = async () => {
      try {
        await initializePiAndAuthenticate();
      } catch (authError) {
        if (cancelled) {
          return;
        }

        console.error(
          "Initial Pi authentication failed:",
          authError
        );
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     CONTEXT VALUE
  ========================================================= */

  const contextValue: PiAuthContextType = {
    isAuthenticated,
    authMessage,
    hasError,
    piAccessToken,
    userData,
    error,
    reinitialize:
      initializePiAndAuthenticate,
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