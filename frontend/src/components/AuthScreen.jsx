import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function AuthScreen({ onAuthSuccess }) {
  const [authMode, setAuthMode] = useState("otp"); // "otp" | "password"
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const endpoint = isSignUp ? "/auth/register" : "/auth/login";
      const payload = isSignUp ? { name, email, password } : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      setOtpSent(true);
      setInfo(
        data.devOtp
          ? `Dev mode (no SMTP): your OTP is ${data.devOtp}`
          : "A 6-digit code has been sent to your email."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, name }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verification failed");
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-[#e6dfd5] rounded-2xl shadow-[0_12px_34px_rgba(34,32,29,0.06)] p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#f9ebe7] text-[#c2593f] grid place-items-center font-serif text-xl font-medium">
            R
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#22201d] leading-tight">
              Deep Research Agent
            </h1>
            <p className="text-xs text-[#6e685f]">
              Thoughtful web search &amp; page reading
            </p>
          </div>
        </div>

        <div className="flex rounded-xl bg-[#f3efe9] p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              setAuthMode("otp");
              setError("");
              setInfo("");
            }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              authMode === "otp"
                ? "bg-white text-[#22201d] shadow-sm"
                : "text-[#6e685f]"
            }`}
          >
            Email OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("password");
              setError("");
              setInfo("");
            }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              authMode === "password"
                ? "bg-white text-[#22201d] shadow-sm"
                : "text-[#6e685f]"
            }`}
          >
            Password
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-[#f9ebe7] border border-[#c2593f]/30 px-3.5 py-2.5 text-xs text-[#a94931]">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-xl bg-[#eef6f0] border border-[#3d8b5e]/30 px-3.5 py-2.5 text-xs text-[#2d6a47]">
            {info}
          </div>
        )}

        {authMode === "otp" ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6e685f] mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#e6dfd5] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#22201d] outline-none focus:border-[#c2593f] transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#c2593f] hover:bg-[#a94931] disabled:opacity-50 text-white font-semibold text-sm py-2.5 transition cursor-pointer"
              >
                {submitting ? "Sending code…" : "Send OTP code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6e685f] mb-1.5">
                  6-digit verification code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-[#e6dfd5] bg-[#faf8f5] px-3.5 py-2.5 text-center tracking-[0.35em] font-mono text-base text-[#22201d] outline-none focus:border-[#c2593f] transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#c2593f] hover:bg-[#a94931] disabled:opacity-50 text-white font-semibold text-sm py-2.5 transition cursor-pointer"
              >
                {submitting ? "Verifying…" : "Verify & Sign in"}
              </button>

              <div className="flex items-center justify-between text-xs text-[#6e685f] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setInfo("");
                  }}
                  className="hover:underline cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={submitting}
                  className="text-[#c2593f] font-medium hover:underline cursor-pointer"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )
        ) : (
          <>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-medium text-[#6e685f] mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[#e6dfd5] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#22201d] outline-none focus:border-[#c2593f] transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#6e685f] mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#e6dfd5] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#22201d] outline-none focus:border-[#c2593f] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6e685f] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#e6dfd5] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#22201d] outline-none focus:border-[#c2593f] transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#c2593f] hover:bg-[#a94931] disabled:opacity-50 text-white font-semibold text-sm py-2.5 transition cursor-pointer"
              >
                {submitting
                  ? "Please wait…"
                  : isSignUp
                  ? "Create account"
                  : "Sign in"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#6e685f]">
              {isSignUp
                ? "Already have an account?"
                : "New to Deep Research Agent?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError("");
                }}
                className="text-[#c2593f] font-medium hover:underline cursor-pointer"
              >
                {isSignUp ? "Sign in" : "Create one"}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
