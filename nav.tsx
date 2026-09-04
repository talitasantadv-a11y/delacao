import { auth } from "@/auth";
import Link from "next/link";
import { SignOutButton } from "./sign-out-button";

const LINKS = [
  { href: "/dashboard", label: "Painel", roles: ["ADMIN", "FINANCEIRO", "ATLETA"] },
  { href: "/tarefas", label: "Tarefas", roles: ["ADMIN", "FINANCEIRO", "ATLETA"] },
  { href: "/financeiro", label: "Financeiro", roles: ["ADMIN", "FINANCEIRO"] },
  { href: "/atletas", label: "Atletas", roles: ["ADMIN", "FINANCEIRO", "ATLETA"] },
  { href: "/documentos", label: "Documentos", roles: ["ADMIN", "FINANCEIRO", "ATLETA"] },
];

export async function Nav() {
  const session = await auth();
  if (!session?.user) return null;

  const role = session.user.role;
  const visibleLinks = LINKS.filter((l) => l.roles.includes(role));

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-emerald-700">Delação Jurídica</span>
          <nav className="flex items-center gap-4 text-sm">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-neutral-600 hover:text-emerald-700 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm text-neutral-600">
          <span>
            {session.user.name}{" "}
            <span className="text-xs uppercase text-neutral-400">
              ({role})
            </span>
          </span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
