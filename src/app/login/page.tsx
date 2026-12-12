import { login } from "./actions";

const messages: Record<string, string> = {
  invalid: "Wrong email or password.",
  notadmin: "This account is not staff.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="border-2 bg-black rounded-xl border-gray-300 mx-auto mt-20 max-w-sm p-4">
      <h1 className="mb-6 text-2xl">Staff login</h1>

      {error && (
        <p className="mb-4 rounded bg-red-100 p-2 text-red-700">
          {messages[error] ?? "Something went wrong."}
        </p>
      )}

      <form action={login} className="flex flex-col gap-3">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="rounded border p-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="rounded border p-2"
        />
        <button
          type="submit"
          className="rounded bg-slate-800 hover:bg-blue-600 p-2 text-white"
        >
          Log in
        </button>
      </form>
    </main>
  );
}
