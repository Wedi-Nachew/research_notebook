import { AppNav } from "@/app/(frontend)/components/app-nav";
import { getCurrentUser } from "@/lib/payload";

/**
 * Shell for the signed-in workspace. Keeping the header in a shared layout
 * means it stays on screen (and keeps its state) while a new page loads.
 */
export default async function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <>
      {user ? <AppNav user={user} /> : null}
      {children}
    </>
  );
}
