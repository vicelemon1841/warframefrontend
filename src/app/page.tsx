import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          WarframeStudy에 오신 것을 환영합니다
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          워프레임 정보와 모딩을 쉽게 찾아보세요.
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/warframes"
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
            워프레임
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            워프레임 목록 및 정보
          </p>
        </Link>
        <Link
          href="/weapons/primary"
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
            무기
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            주무기 / 보조무기 / 근접무기
          </p>
        </Link>
        <Link
          href="/companions"
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
            동반자
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            컴패니언 정보
          </p>
        </Link>
        <Link
          href="/enemies"
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
            몹
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            적(Enemy) 정보
          </p>
        </Link>
      </section>
    </div>
  );
}
