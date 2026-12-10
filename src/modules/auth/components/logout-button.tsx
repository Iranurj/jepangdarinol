import { logoutAction } from "@/modules/auth/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="inline-flex min-h-[44px] items-center rounded-xl border-2 border-navy-800 px-5 py-2 font-bold text-navy-800 hover:bg-navy-100"
      >
        Keluar
      </button>
    </form>
  );
}
