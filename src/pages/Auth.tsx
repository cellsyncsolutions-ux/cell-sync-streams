import { Helmet } from "react-helmet-async";
import { authDestination } from "@/lib/auth-destination";
import { useCustomerText } from "@/i18n/customerText";
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import logo from "@/assets/logo-mark.png";

const signInSchema = z.object({
  email: z.string().trim().email("Invalid email").max(255).nonempty(),
  password: z.string().min(6, "Password must be at least 6 characters").max(72).nonempty(),
});

const signUpSchema = signInSchema.extend({
  fullName: z.string().trim().min(1, "Name is required").max(100),
});

const Auth = () => {
  const { user, loading } = useAuth();
  const { text: c, tx } = useCustomerText();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const destination = authDestination(params.get("redirect"));
  const [confirmationSent, setConfirmationSent] = useState(false);
  // The address waiting on a confirmation link, so the shopper can ask for another email.
  const [pendingEmail, setPendingEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(destination, { replace: true });
  }, [user, loading, navigate, destination]);

  const handleForgotPassword = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const emailInput = document.getElementById("si-email") as HTMLInputElement | null;
    const email = emailInput?.value.trim() ?? "";
    const parsed = z.string().email().safeParse(email);
    if (!parsed.success) {
      toast.error(c("Enter your email above first, then click Forgot password."));
      emailInput?.focus();
      return;
    }
    setResetting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setResetting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(c("Password reset email sent. Check your inbox."));
  };

  const handleResend = async () => {
    if (!pendingEmail || resending) return;
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: pendingEmail,
      options: { emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(destination)}` },
    });
    setResending(false);
    if (error) {
      toast.error(tx("We couldn't send the email. Wait a minute and try again.", "No pudimos enviar el correo. Espera un minuto e inténtalo de nuevo."));
      return;
    }
    setResent(true);
    toast.success(tx("Confirmation email sent. Check your inbox and spam folder.", "Correo de confirmación enviado. Revisa tu bandeja de entrada y spam."));
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = signInSchema.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!parsed.success) {
      toast.error(c(parsed.error.issues[0].message));
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setSubmitting(false);
    if (error) {
      if (/not confirmed/i.test(error.message)) {
        setPendingEmail(parsed.data.email);
        setResent(false);
        toast.error(tx("Please confirm your email first. We can send the link again.", "Primero confirma tu correo. Podemos enviarte el enlace de nuevo."));
        return;
      }
      toast.error(error.message);
      return;
    }
    toast.success(c("Welcome back!"));
    navigate(destination, { replace: true });
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = signUpSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
      fullName: form.get("fullName"),
    });
    if (!parsed.success) {
      toast.error(c(parsed.error.issues[0].message));
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(destination)}`,
        data: { full_name: parsed.data.fullName },
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data.session) {
      setConfirmationSent(true);
      setPendingEmail(parsed.data.email);
      setResent(false);
      toast.success(tx("Check your email to confirm your account, then return to sign in.", "Revisa tu correo para confirmar tu cuenta y después vuelve a iniciar sesión."));
      return;
    }
    toast.success(c("Account created!"));
    navigate(destination, { replace: true });
  };

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <Helmet><title>{tx("Sign in", "Iniciar sesión")} | Cell Sync Solutions</title><meta name="robots" content="noindex" /></Helmet>
      <Link to="/" className="flex items-center gap-3 mb-8">
        <img src={logo} alt="Cell Sync Solutions" className="h-12 w-12" />
        <span className="font-extrabold text-xl text-primary">CELL SYNC SOLUTIONS</span>
      </Link>

      <div className="w-full max-w-md bg-card border border-border rounded-lg shadow-card p-6">
        <h1 className="text-xl font-extrabold tracking-tight mb-4">{tx("Sign in or create an account", "Inicia sesión o crea una cuenta")}</h1>
        {pendingEmail && (
          <div role="status" className="mb-4 rounded-md border border-border bg-secondary p-3 text-sm">
            <p>
              {confirmationSent
                ? tx("Check your email to confirm your account, then return to sign in. Your cart is saved.", "Revisa tu correo para confirmar tu cuenta y después vuelve a iniciar sesión. Tu carrito está guardado.")
                : tx("This email address hasn't been confirmed yet. Open the link we emailed you, then sign in.", "Este correo aún no está confirmado. Abre el enlace que te enviamos y después inicia sesión.")}
            </p>
            <button type="button" onClick={handleResend} disabled={resending || resent} className="mt-2 min-h-11 font-semibold underline disabled:no-underline disabled:opacity-60">
              {resending ? c("Sending...") : resent ? tx("Email sent again", "Correo enviado de nuevo") : tx("Resend confirmation email", "Reenviar correo de confirmación")}
            </button>
          </div>
        )}
        <Tabs defaultValue="signin">
          <TabsList className="grid grid-cols-2 w-full mb-6">
            <TabsTrigger value="signin">{c("Sign In")}</TabsTrigger>
            <TabsTrigger value="signup">{c("Create Account")}</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <Label htmlFor="si-email">{c("Email")}</Label>
                <Input id="si-email" name="email" autoComplete="email" type="email" required maxLength={255} />
              </div>
              <div>
                <Label htmlFor="si-pw">{c("Password")}</Label>
                <Input id="si-pw" autoComplete="current-password" name="password" type="password" required maxLength={72} />
              </div>
              <div className="flex justify-end -mt-2">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="min-h-11 px-2 text-sm text-primary hover:underline disabled:opacity-60"
                >
                  {resetting ? c("Sending...") : c("Forgot password?")}
                </button>
              </div>
              <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                {submitting ? c("Signing in...") : c("Sign In")}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <Label htmlFor="su-name">{c("Full Name")}</Label>
                <Input id="su-name" autoComplete="name" name="fullName" required maxLength={100} />
              </div>
              <div>
                <Label htmlFor="su-email">{c("Email")}</Label>
                <Input id="su-email" name="email" autoComplete="email" type="email" required maxLength={255} />
              </div>
              <div>
                <Label htmlFor="su-pw">{c("Password")}</Label>
                <Input id="su-pw" autoComplete="new-password" name="password" type="password" required minLength={6} maxLength={72} />
              </div>
              <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                {submitting ? c("Creating...") : c("Create Account")}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>

      <Link to="/" className="text-sm text-muted-foreground hover:text-primary mt-6">{c("\u2190 Back to home")}</Link>
    </main>
  );
};

export default Auth;