import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { LoaderCircle } from "lucide-react";

import useAuth from "@/hooks/useAuth";

function GoogleSignInButton({ setError, disabled = false }) {
  const { loginWithGoogle } = useAuth();

  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSuccess = async (response) => {
    if (!response.credential) {
      setError("Google authentication failed. Please try again.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);

      await loginWithGoogle(response.credential);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to sign in with Google. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />

        <span className="text-xs text-muted-foreground">OR</span>

        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="flex min-h-10 justify-center items-center">
        {isLoading ? (
          <div
            role="status"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <LoaderCircle className="size-4 animate-spin" />
            Signing in with Google...
          </div>
        ) : (
          <div className="flex w-full justify-center" inert={disabled}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() =>
                setError("Google sign-in failed. Please try again.")
              }
              theme="outline"
              size="large"
              shape="rectangular"
              text="continue_with"
              width="240"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default GoogleSignInButton;
