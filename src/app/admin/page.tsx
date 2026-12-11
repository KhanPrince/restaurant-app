import Link from "next/link";

export default function AdminHome() {
  return (
    <div>
      <h1 className="mb-4 text-xl">Welcome, staff.</h1>
      <Link href="/admin/menu" className="underline">
        Manage menu
      </Link>
    </div>
  );
}
