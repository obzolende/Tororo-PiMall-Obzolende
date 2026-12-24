
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
export default function PiSignInCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState(
    "Verifying your Pi sign-in..."
  );

  useEffect(() => {
    let active = true;

    const processCallback = async () => {
      try {
        const params = new URLSearchParams(
          window.location.hash.slice(1)
        );

        const returnedState = params.get("state");
        const expectedState = sessionStorage.getItem(
          "pi_oauth_state"
        );

        sessionStorage.removeItem("pi_oauth_state");

        // Remove OAuth token and parameters from browser history.
        window.history.replaceState(
          null,
          "",
          window.location.pathname
        );

        if (
          !expectedState ||
          !returnedState ||
          returnedState !== expectedState
        ) {
          throw new Error(
            "Pi sign-in security verification failed. Please try again."
          );
        }

        const oauthError = params.get("error");

        if (oauthError) {
          throw new Error(
            `Pi sign-in was not completed: ${oauthError}`
          );
        }

        const accessToken = params.get("access_token");

        if (!accessToken) {
          throw new Error(
            "Pi did not return an access token."
          );
        }

        const response = await api.post(
          "/api/pi/oauth-login",
          { accessToken }
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message ||
              "Pi account verification failed."
          );
        }

        if (!active) return;

        setMessage(
          "Pi account verified. Returning to your wallet..."
        );

        router.replace("/wallet");
      } catch (error: unknown) {
        if (!active) return;

        const errorMessage =
          error instanceof Error
            ? error.message
            : "Pi sign-in failed.";

        setMessage(errorMessage);
      }
    };

    void processCallback();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border p-6 text-center">
        <h1 className="text-xl font-semibold mb-3">
          Pi Sign-in
        </h1>

        <p>{message}</p>
      </div>
    </main>
  );
}