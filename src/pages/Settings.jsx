import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

import {
  UserRound,
  Link2,
  CircleCheck,
  LoaderCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import useAuth from "@/hooks/useAuth";

function Settings() {
  const { user, linkGoogle } = useAuth();

  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U";

  const handleGoogleSuccess = (response) => {
    setError("");
    setSuccess("");

    if (!response.credential) {
      setError("Unable to verify your Google account.");
      return;
    }

    setCredential(response.credential);
  };

  const handleCancel = () => {
    setCredential("");
    setPassword("");
    setShowPassword(false);
    setError("");
  };

  const handleLinkGoogle = async (event) => {
    event.preventDefault();

    if (isLinking || !credential) return;

    if (!password) {
      setError("Please enter your current password.");
      return;
    }

    try {
      setIsLinking(true);
      setError("");
      setSuccess("");

      const data = await linkGoogle(credential, password);

      setSuccess(data.message);
      setCredential("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to link Google account. Please try again."
      );
    } finally {
      setPassword("");
      setShowPassword(false);
      setIsLinking(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Page heading */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Settings
        </h1>

        <p className="text-sm text-muted-foreground">
          Manage your profile and connected accounts.
        </p>
      </div>

      {/* Profile information */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserRound className="size-5" />

            <CardTitle>Profile information</CardTitle>
          </div>

          <CardDescription>
            Your account details and personal information.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="size-16 shrink-0">
              <AvatarFallback className="bg-zinc-900 text-lg font-semibold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-1">
              <p className="break-words text-lg font-semibold">
                {user?.name}
              </p>

              <p className="break-all text-sm text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connected accounts */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Link2 className="size-5" />

            <CardTitle>Connected accounts</CardTitle>
          </div>

          <CardDescription>
            Manage how you sign in to your account.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Google connection status */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-medium">Google</p>

              <p className="text-sm text-muted-foreground">
                Sign in using your Google account.
              </p>
            </div>

            {user?.hasGoogleAccount ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CircleCheck className="size-3.5" />
                Connected
              </span>
            ) : (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                Not connected
              </span>
            )}
          </div>

          {/* Success message */}
          {success && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              {success}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Google linking */}
          {user?.hasGoogleAccount === false && (
            <div className="space-y-5 border-t pt-5">
              {!credential ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Connect a Google account with the same email address
                    as your registered account.
                  </p>

                  <div className="flex justify-center sm:justify-start">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() =>
                        setError(
                          "Google authentication failed. Please try again."
                        )
                      }
                      theme="outline"
                      size="large"
                      shape="rectangular"
                      text="continue_with"
                      width="240"
                    />
                  </div>
                </>
              ) : (
                <form
                  onSubmit={handleLinkGoogle}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 text-sm text-emerald-700">
                    <CircleCheck className="size-4" />
                    Google account selected
                  </div>

                  <p className="text-sm text-muted-foreground">
                    Enter your current Job Application Tracker
                    password to confirm account linking.
                  </p>

                  <div className="space-y-2">
                    <Label htmlFor="current-password">
                      Current password
                    </Label>

                    <div className="relative">
                      <Input
                        id="current-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your current password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) =>
                          setPassword(event.target.value)
                        }
                        disabled={isLinking}
                        className="h-11 pr-10"
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((previous) => !previous)
                        }
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isLinking}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      disabled={isLinking}
                    >
                      {isLinking ? (
                        <>
                          <LoaderCircle className="size-4 animate-spin" />
                          Linking...
                        </>
                      ) : (
                        <>
                          <Link2 className="size-4" />
                          Link Google account
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Settings;