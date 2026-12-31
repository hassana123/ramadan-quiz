"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export function GoogleButton() {
  const { signInWithGoogle, canSignIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setIsLoading(true);
    setFailed(false);
    const { error } = await signInWithGoogle();
    // When it works, the browser is already on its way to Google.
    if (error) {
      setIsLoading(false);
      setFailed(true);
    }
  }

  return (
    <div>
      <Button
        fullWidth
        icon={<GoogleIcon />}
        isLoading={isLoading}
        disabled={!canSignIn}
        onClick={handleClick}
      >
        Continue with Google
      </Button>
      {failed && (
        <p role="alert" className="mt-5 text-center text-sm">
          We couldn&apos;t open Google. Please try again.
        </p>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-6" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.6l6.850-6.850C35.9 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
      <path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" />
      <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.3-8.160 2.3-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
    </svg>
  );
}
