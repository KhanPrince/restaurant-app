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
    <div className="relative z-50 mx-6 flex h-auto flex-col rounded-md md:mx-0 md:h-[87vh] md:px-2">
      <div className="mt-3 flex grow flex-col justify-between rounded-md">
        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between rounded-xl border-b border-white/20 bg-blue-600 p-2 md:hidden">
          <span className="text-lg font-bold text-white">My Restaurant</span>
        </div>
        <main className="border-2 rounded-xl  border-white/40 bg-sky-100/50 shadow-lg backdrop-blur-md opacity-100 mx-auto mt-20 w-xs md:w-xl p-6 ">
          <h1 className="mb-6 text-2xl text-blue-600">Staff login</h1>

          {error && (
            <p className="mb-4 rounded bg-red-100 p-2 text-red-700">
              {messages[error] ?? "Something went wrong."}
            </p>
          )}

          <form action={login} className="flex flex-col gap-3 text-slate-900">
            <input
              name="email"
              type="email"
              placeholder="Email"
              required
              className=" focus:outline-none rounded border  border-blue-600 p-2 bg-gray-100 hover:bg-sky-100"
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              required
              className=" focus:outline-none rounded border border-blue-600 p-2  bg-gray-100 hover:bg-sky-100"
            />
            <button
              type="submit"
              className="rounded border-blue-600 bg-gray-100 hover:bg-sky-100 hover:border hover:cursor-pointer p-2 "
            >
              Log in
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
