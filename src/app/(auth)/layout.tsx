/**
 * Grup (auth): setiap halaman membungkus dirinya dengan AuthShell
 * (split untuk masuk/daftar, kartu sederhana untuk lupa/atur ulang sandi).
 */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
