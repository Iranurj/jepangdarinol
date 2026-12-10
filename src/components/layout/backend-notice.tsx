import { SUPABASE_NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";

/** Empty state jujur bila backend Supabase belum dikonfigurasi. */
export function BackendNotice() {
  return (
    <div
      role="status"
      className="rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center"
    >
      <p className="font-bold text-navy-900">Konten belum dapat dimuat</p>
      <p className="mx-auto mt-2 max-w-xl text-navy-700">
        {SUPABASE_NOT_CONFIGURED_MESSAGE}
      </p>
    </div>
  );
}
