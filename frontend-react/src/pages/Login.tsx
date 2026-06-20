import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield } from "lucide-react";

type Mode = "login" | "register";

export default function Login() {
  const { login, loggedIn, role } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>("login");

  // Login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register state (demo only — no persistence)
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regMsg, setRegMsg] = useState("");

  // Redirect if already logged in as authority
  if (loggedIn && role === "authority") {
    return <Navigate to="/authority" replace />;
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const ok = login(username.trim(), password);
    if (ok) {
      navigate("/authority");
    } else {
      setLoginError("Invalid username or password.");
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (regPass !== regConfirm) {
      setRegMsg("error:Passwords do not match.");
      return;
    }
    if (!regName || !regEmail || !regPass) {
      setRegMsg("error:All fields are required.");
      return;
    }
    setRegMsg(`success:Account requested for ${regName}. An administrator will review and approve access.`);
    setRegName("");
    setRegEmail("");
    setRegPass("");
    setRegConfirm("");
  }

  const regError = regMsg.startsWith("error:") ? regMsg.slice(6) : "";
  const regSuccess = regMsg.startsWith("success:") ? regMsg.slice(8) : "";

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Authority Access</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to manage permits and monitoring data
          </p>
        </CardHeader>

        {/* Mode toggle */}
        <div className="mx-6 mb-2 flex rounded-lg border bg-muted/50 p-1">
          {(["login", "register"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setLoginError(""); setRegMsg(""); }}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                mode === m
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "login" ? "Login" : "Register"}
            </button>
          ))}
        </div>

        <CardContent className="pt-2">
          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              {loginError && (
                <Alert variant="destructive">
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full">
                Login Now
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Demo credentials: <code className="font-mono bg-muted px-1 rounded">admin / 1234</code>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full Name</Label>
                <Input
                  id="reg-name"
                  placeholder="Your Name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="you@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-pass">Password</Label>
                <Input
                  id="reg-pass"
                  type="password"
                  placeholder="Choose a password"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-confirm">Confirm Password</Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  placeholder="Repeat your password"
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                />
              </div>

              {regError && (
                <Alert variant="destructive">
                  <AlertDescription>{regError}</AlertDescription>
                </Alert>
              )}

              {regSuccess && (
                <Alert variant="success">
                  <AlertDescription>{regSuccess}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full">
                Request Access
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Registration is for demonstration only. Contact an administrator to gain access.
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
