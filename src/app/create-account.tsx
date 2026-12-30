import { Link, useRouter } from "expo-router";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { CreateAccountForm } from "@/components/auth/CreateAccountForm";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { createUser } from "@/lib/api/auth";
import type { CreateUserFailure, CreateUserInput } from "@/types/user";

// Creates the user, logs them in and goes to the movie catalogue
export default function CreateAccountScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const showToast = useToast();

  async function handleSubmit(
    input: CreateUserInput,
  ): Promise<CreateUserFailure | null> {
    const result = await createUser(input);

    if (!result.ok) {
      return result;
    }

    const loginFailure = await signIn({
      email: input.user_email,
      password: input.user_password,
    });

    // The account exists, so don't show the form again. E.g. no connection.
    if (loginFailure) {
      showToast("Din bruger er oprettet. Log ind for at fortsætte.");
      router.dismissTo("/login");
      return null;
    }

    showToast("Din bruger er oprettet, og du er logget ind.");
    router.dismissTo("/");

    return null;
  }

  return (
    <AuthScreen title="Opret konto">
      <CreateAccountForm onSubmit={handleSubmit} />

      <Link href="/login" dismissTo asChild>
        <Button variant="link">Har du allerede en konto? Log ind</Button>
      </Link>
    </AuthScreen>
  );
}
