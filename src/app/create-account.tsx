import { Link, useRouter } from "expo-router";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { CreateAccountForm } from "@/components/auth/CreateAccountForm";
import { Button } from "@/components/ui/Button";
import { createUser } from "@/lib/api/auth";
import type { CreateUserFailure, CreateUserInput } from "@/types/user";

// Step 1 of sign up: the backend creates the user and emails a verification link
export default function CreateAccountScreen() {
  const router = useRouter();

  async function handleSubmit(
    input: CreateUserInput,
  ): Promise<CreateUserFailure | null> {
    const result = await createUser(input);

    if (!result.ok) {
      return result;
    }

    // Replace, so going back doesn't return to a form for an account that exists
    router.replace({
      pathname: "/verify-email",
      params: { email: input.user_email },
    });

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
