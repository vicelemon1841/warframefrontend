"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type WeaponSummary = {
  id: number;
  name: string | null;
  icon: string | null;
  totalDamage: number | null;
  criticalChance: number | null;
  criticalMultiplier: number | null;
  procChance: number | null;
  fireRate: number | null;
  magazineSize: number | null;
  reloadTime: number | null;
  accuracy: number | null;
  trigger: string | null;
  noise: string | null;
  multishot: number | null;
  masteryReq: number | null;
};

type WeaponDetail = WeaponSummary & {
  uniqueName: string | null;
  damageBreakdown: Record<string, number>;
  extraStats: Record<string, string>;
};

type WeaponAttackProfile = {
  source: string;
  attackName: string | null;
  trigger: string | null;
  totalDamage: number | null;
  critChance: number | null;
  critMultiplier: number | null;
  statusChance: number | null;
  multishot: number | null;
  fireRate: number | null;
  range: number | null;
  falloffStart: number | null;
  falloffEnd: number | null;
  falloffReduction: number | null;
  punchThrough: number | null;
  shotSpeed: number | null;
  forcedProcs: string | null;
  avgProcCount: number | null;
  avgProcPerSec: number | null;
  slot: string | null;
  weaponClass: string | null;
  shotType: string | null;
  damageBreakdown: Record<string, number>;
  incarnon: boolean;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const WARFRAME_PUBLIC_EXPORT_BASE = "https://content.warframe.com/PublicExport";

function buildOfficialImageUrl(iconPath: string | null): string | null {
  if (!iconPath) return null;
  if (iconPath.startsWith("http://") || iconPath.startsWith("https://")) {
    return iconPath;
  }
  return `${WARFRAME_PUBLIC_EXPORT_BASE}${iconPath}`;
}

async function fetchPrimaryWeapons(): Promise<WeaponSummary[]> {
  const res = await fetch(`${API_BASE_URL}/api/weapons/primary`, {
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Failed to fetch primary weapons", res.status, res.statusText);
    return [];
  }

  return (await res.json()) as WeaponSummary[];
}

async function fetchWeaponDetail(id: number): Promise<WeaponDetail | null> {
  const res = await fetch(`${API_BASE_URL}/api/weapons/${id}/detail`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as WeaponDetail;
}

async function fetchWeaponAttacks(id: number): Promise<WeaponAttackProfile[]> {
  const res = await fetch(`${API_BASE_URL}/api/weapons/${id}/attacks`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  return (await res.json()) as WeaponAttackProfile[];
}

function formatNumber(value: number | null, digits = 2): string {
  if (value === null || Number.isNaN(value)) return "-";
  return value.toLocaleString("ko-KR", {
    maximumFractionDigits: digits,
  });
}

function toPercentValue(value: number): number {
  // 데이터 소스마다 0.11(=11%) 또는 11(=11%) 형태가 섞일 수 있어 보정
  return value <= 1 ? value * 100 : value;
}

function formatPercent(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "-";
  return `${toPercentValue(value).toLocaleString("ko-KR", {
    maximumFractionDigits: 2,
  })}%`;
}

function getDamageTypeLabel(key: string): string {
  const map: Record<string, string> = {
    impact: "충격",
    puncture: "관통",
    slash: "베기",
    cold: "냉기",
    electricity: "전기",
    heat: "화염",
    toxin: "독성",
    blast: "폭발",
    corrosive: "부식",
    gas: "가스",
    magnetic: "자성",
    radiation: "방사능",
    viral: "바이러스",
    void: "보이드",
  };
  return map[key] ?? key;
}

const ATTACK_FIELD_ORDER: Array<keyof WeaponAttackProfile> = [
  "trigger",
  "shotType",
  "weaponClass",
  "slot",
  "fireRate",
  "multishot",
  "range",
  "falloffStart",
  "falloffEnd",
  "falloffReduction",
];

function getAttackFieldLabel(field: keyof WeaponAttackProfile): string {
  const labels: Record<keyof WeaponAttackProfile, string> = {
    source: "출처",
    attackName: "공격명",
    trigger: "발사 방식",
    totalDamage: "총 피해",
    critChance: "치명타 확률",
    critMultiplier: "치명타 배수",
    statusChance: "상태 이상 확률",
    multishot: "멀티샷",
    fireRate: "연사력",
    range: "사거리/폭발 범위",
    falloffStart: "피해 저하 시작 거리",
    falloffEnd: "피해 저하 종료 거리",
    falloffReduction: "피해 저하율",
    punchThrough: "관통",
    shotSpeed: "투사체 속도",
    forcedProcs: "강제 상태 이상",
    avgProcCount: "평균 상태 이상 수",
    avgProcPerSec: "초당 평균 상태 이상",
    slot: "슬롯",
    weaponClass: "무기 분류",
    shotType: "발사체 유형",
    damageBreakdown: "피해 구성",
    incarnon: "인카논",
  };
  return labels[field];
}

function translateAttackText(
  field: keyof WeaponAttackProfile,
  text: string
): string {
  const exactMap: Record<string, string> = {
    Auto: "자동",
    Semi: "반자동",
    Burst: "점사",
    Charge: "차지",
    Held: "유지",
    Projectile: "투사체",
    Hitscan: "히트스캔",
    AoE: "범위",
    Primary: "주무기",
    Secondary: "보조무기",
    Melee: "근접무기",
    Speargun: "창총",
    Rifle: "소총",
    Shotgun: "산탄총",
    Pistol: "권총",
    Launcher: "런처",
    Bow: "활",
    Beam: "빔",
    Explosion: "폭발",
    "Projectile Impact": "투사체 충돌",
    "Warframe Wiki Weapon Comparison CSV": "WARFRAME 위키 무기 비교 CSV",
  };

  if (exactMap[text]) return exactMap[text];

  if (field === "attackName") {
    const replacements: Array<[RegExp, string]> = [
      [/\bSpear Throw\b/gi, "창 투척"],
      [/\bThrow\b/gi, "투척"],
      [/\bThrown\b/gi, "투척"],
      [/\bAlt(\s|-)?Fire\b/gi, "보조 발사"],
      [/\bAlt\b/gi, "보조"],
      [/\bExplosion\b/gi, "폭발"],
      [/\bProjectile\b/gi, "투사체"],
      [/\bImpact\b/gi, "충돌"],
      [/\bRadial\b/gi, "범위"],
      [/\bIncarnon\b/gi, "인카논"],
    ];
    return replacements.reduce((acc, [regex, replacement]) => {
      return acc.replace(regex, replacement);
    }, text);
  }

  return text;
}

function formatAttackFieldValue(
  field: keyof WeaponAttackProfile,
  value: WeaponAttackProfile[keyof WeaponAttackProfile]
): string | null {
  if (value === null || value === undefined) return null;

  if (typeof value === "boolean") {
    return value ? "예" : "아니오";
  }

  if (typeof value === "string") {
    if (value.trim() === "") return null;
    return translateAttackText(field, value);
  }

  if (typeof value !== "number" || Number.isNaN(value)) {
    return null;
  }
  if (Math.abs(value) < 1e-9) return null;

  if (field === "critChance" || field === "statusChance" || field === "falloffReduction") {
    return formatPercent(value);
  }
  if (field === "critMultiplier") {
    return `${formatNumber(value, 2)}x`;
  }
  if (field === "range" || field === "falloffStart" || field === "falloffEnd") {
    return `${formatNumber(value, 2)}m`;
  }
  if (field === "totalDamage") {
    return formatNumber(value, 2);
  }
  if (field === "multishot") {
    return formatNumber(value, 2);
  }
  if (field === "fireRate") {
    return formatNumber(value, 2);
  }
  if (field === "shotSpeed") {
    return `${formatNumber(value, 2)}m/s`;
  }

  return formatNumber(value, 2);
}

export default function PrimaryWeaponsPage() {
  const [weapons, setWeapons] = useState<WeaponSummary[]>([]);
  const [selectedWeaponId, setSelectedWeaponId] = useState<number | null>(null);
  const [selectedWeaponDetail, setSelectedWeaponDetail] =
    useState<WeaponDetail | null>(null);
  const [selectedWeaponAttacks, setSelectedWeaponAttacks] = useState<
    WeaponAttackProfile[]
  >([]);
  const [showIncarnonAttacks, setShowIncarnonAttacks] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await fetchPrimaryWeapons();
      if (!mounted) return;
      setWeapons(data);
      setSelectedWeaponId(data[0]?.id ?? null);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedWeapon = useMemo(
    () => weapons.find((w) => w.id === selectedWeaponId) ?? null,
    [weapons, selectedWeaponId]
  );
  const selectedWeaponImageUrl = buildOfficialImageUrl(selectedWeapon?.icon ?? null);
  const hasIncarnonAttacks = useMemo(
    () => selectedWeaponAttacks.some((atk) => atk.incarnon),
    [selectedWeaponAttacks]
  );
  const additionalAttackRows = useMemo(
    () =>
      selectedWeaponAttacks.filter((atk) => showIncarnonAttacks || !atk.incarnon),
    [selectedWeaponAttacks, showIncarnonAttacks]
  );
  const damageEntries = useMemo(
    () =>
      Object.entries(selectedWeaponDetail?.damageBreakdown ?? {}).sort(
        (a, b) => b[1] - a[1]
      ),
    [selectedWeaponDetail]
  );

  useEffect(() => {
    if (selectedWeaponId === null) {
      return;
    }
    let mounted = true;
    (async () => {
      const detail = await fetchWeaponDetail(selectedWeaponId);
      const attacks = await fetchWeaponAttacks(selectedWeaponId);
      if (!mounted) return;
      setSelectedWeaponDetail(detail);
      setSelectedWeaponAttacks(attacks);
      setShowIncarnonAttacks(false);
    })();
    return () => {
      mounted = false;
    };
  }, [selectedWeaponId]);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          주무기
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          무기 이름을 클릭하면 공식 PublicExport 이미지 경로로 해당 무기 이미지를
          보여줍니다.
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">불러오는 중...</p>
      ) : weapons.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          표시할 주무기가 없습니다. (DB에 데이터가 없거나, 서버가 응답하지 않았을 수
          있습니다.)
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ol className="max-h-[70vh] space-y-1 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-700 dark:bg-zinc-900">
            {weapons.map((weapon) => {
              const isSelected = weapon.id === selectedWeaponId;
              return (
                <li key={weapon.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedWeaponId(weapon.id)}
                    className={`w-full rounded px-2 py-1 text-left ${
                      isSelected
                        ? "bg-zinc-200 font-semibold text-zinc-900 dark:bg-zinc-700 dark:text-zinc-50"
                        : "text-zinc-800 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                    aria-label={`${weapon.name ?? "이름 없음"} 이미지 보기`}
                  >
                    {weapon.name ?? "(이름 없음)"}
                  </button>
                </li>
              );
            })}
          </ol>

          <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
            <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {selectedWeapon?.name ?? "무기 선택"}
            </h2>
            {selectedWeaponImageUrl ? (
              <Image
                src={selectedWeaponImageUrl}
                alt={selectedWeapon?.name ?? "무기 이미지"}
                width={640}
                height={640}
                unoptimized
                className="h-auto max-h-[480px] w-full rounded border border-zinc-200 object-contain p-2 dark:border-zinc-700"
              />
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                선택한 무기의 아이콘 경로가 없습니다.
              </p>
            )}

            {selectedWeapon && (
              <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2 dark:border-zinc-700 dark:bg-zinc-800">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    무기 성능
                  </p>
                  {hasIncarnonAttacks && (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200">
                      <input
                        type="checkbox"
                        checked={showIncarnonAttacks}
                        onChange={(e) => setShowIncarnonAttacks(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300"
                        aria-label="인카논 공격 표시"
                      />
                      인카논 공격 포함
                    </label>
                  )}
                </div>

                <div className="max-h-[58vh] overflow-y-auto">
                  <table className="w-full text-sm">
                    <tbody>
                    <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                      <th
                        colSpan={2}
                        className="px-4 py-2 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                      >
                        기본 공격
                      </th>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="w-56 px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        발사체당 피해량(총계)
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatNumber(selectedWeaponDetail?.totalDamage ?? selectedWeapon.totalDamage, 1)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        연사력
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatNumber(selectedWeaponDetail?.fireRate ?? selectedWeapon.fireRate, 2)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        치명타 확률
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatPercent(selectedWeaponDetail?.criticalChance ?? selectedWeapon.criticalChance)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        치명타 배수
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {(selectedWeaponDetail?.criticalMultiplier ?? selectedWeapon.criticalMultiplier) === null
                          ? "-"
                          : `${formatNumber(selectedWeaponDetail?.criticalMultiplier ?? selectedWeapon.criticalMultiplier, 2)}x`}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        상태 이상 확률
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatPercent(selectedWeaponDetail?.procChance ?? selectedWeapon.procChance)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        재장전
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {(selectedWeaponDetail?.reloadTime ?? selectedWeapon.reloadTime) === null
                          ? "-"
                          : `${formatNumber(selectedWeaponDetail?.reloadTime ?? selectedWeapon.reloadTime, 2)}s`}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        탄창
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatNumber(selectedWeaponDetail?.magazineSize ?? selectedWeapon.magazineSize, 0)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        정확도
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatNumber(selectedWeaponDetail?.accuracy ?? selectedWeapon.accuracy, 2)}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        발사 방식
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {selectedWeaponDetail?.trigger ?? selectedWeapon.trigger ?? "-"}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        소음
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {selectedWeaponDetail?.noise ?? selectedWeapon.noise ?? "-"}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                        멀티샷
                      </th>
                      <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                        {formatNumber(selectedWeaponDetail?.multishot ?? selectedWeapon.multishot, 0)}
                      </td>
                    </tr>

                    <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                      <th
                        colSpan={2}
                        className="px-4 py-2 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                      >
                        기본 피해 유형
                      </th>
                    </tr>
                    {damageEntries.length > 0 ? (
                      damageEntries.map(([key, value]) => (
                          <tr key={key} className="border-b border-zinc-100 dark:border-zinc-800">
                            <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                              {getDamageTypeLabel(key)}
                            </th>
                            <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                              {formatNumber(value, 2)}
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td
                          colSpan={2}
                          className="px-4 py-2 text-sm text-zinc-500 dark:text-zinc-400"
                        >
                          속성 피해 데이터가 없습니다.
                        </td>
                      </tr>
                    )}

                    {(additionalAttackRows.length > 0 || hasIncarnonAttacks) && (
                      <>
                        <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                          <th
                            colSpan={2}
                            className="px-4 py-2 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                          >
                            추가 공격
                          </th>
                        </tr>
                        {additionalAttackRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={2}
                              className="px-4 py-2 text-sm text-zinc-500 dark:text-zinc-400"
                            >
                              인카논 공격 데이터가 있습니다. 상단 체크박스를 켜서
                              표시하세요.
                            </td>
                          </tr>
                        ) : (
                          (() => {
                            let previousModeKey = "";
                            const repeatedModeFields = new Set<keyof WeaponAttackProfile>([
                              "trigger",
                              "shotType",
                              "weaponClass",
                              "slot",
                              "fireRate",
                              "multishot",
                            ]);

                            return additionalAttackRows.flatMap((atk, idx) => {
                              const attackType = atk.attackName
                                ? translateAttackText("attackName", atk.attackName)
                                : "추가 공격";
                              const baseKey = `${atk.attackName ?? "attack"}-${idx}`;
                              const modeKey = [
                                atk.trigger ?? "",
                                atk.shotType ?? "",
                              ].join("|");
                              const isModeChanged = idx === 0 || modeKey !== previousModeKey;
                              previousModeKey = modeKey;

                              const detailRows = ATTACK_FIELD_ORDER.flatMap((field) => {
                                if (!isModeChanged && repeatedModeFields.has(field)) return [];

                                const formatted = formatAttackFieldValue(field, atk[field]);
                                if (formatted === null) return [];
                                return [{ label: getAttackFieldLabel(field), value: formatted }];
                              });

                              const tailRows: Array<{ label: string; value: string }> = [];
                              const critChanceText = formatAttackFieldValue(
                                "critChance",
                                atk.critChance
                              );
                              if (critChanceText) {
                                tailRows.push({ label: "치명타 확률", value: critChanceText });
                              }

                              const critMultiplierText = formatAttackFieldValue(
                                "critMultiplier",
                                atk.critMultiplier
                              );
                              if (critMultiplierText) {
                                tailRows.push({ label: "치명타 배수", value: critMultiplierText });
                              }

                              const statusChanceText = formatAttackFieldValue(
                                "statusChance",
                                atk.statusChance
                              );
                              if (statusChanceText) {
                                tailRows.push({
                                  label: "상태 이상 확률",
                                  value: statusChanceText,
                                });
                              }

                              const damageEntries = Object.entries(atk.damageBreakdown ?? {})
                                .filter(([, value]) => value !== null && Math.abs(value) > 1e-9)
                                .sort((a, b) => b[1] - a[1]);

                              for (const [key, value] of damageEntries) {
                                tailRows.push({
                                  label: getDamageTypeLabel(key),
                                  value: formatNumber(value, 2),
                                });
                              }

                              const totalDamageText = formatAttackFieldValue(
                                "totalDamage",
                                atk.totalDamage
                              );
                              if (totalDamageText) {
                                if (damageEntries.length > 1) {
                                  tailRows.push({
                                    label: "총 피해",
                                    value: totalDamageText,
                                  });
                                } else if (damageEntries.length === 0) {
                                  tailRows.push({
                                    label: "총 피해",
                                    value: totalDamageText,
                                  });
                                }
                              }

                              detailRows.push(...tailRows);

                              if (detailRows.length === 0) {
                                detailRows.push({
                                  label: "안내",
                                  value: "표시할 상세 데이터가 없습니다.",
                                });
                              }

                              return [
                                ...(idx > 0
                                  ? [
                                      <tr key={`${baseKey}-spacer`}>
                                        <td
                                          colSpan={2}
                                          className="h-3 bg-zinc-950/5 dark:bg-zinc-950/30"
                                        />
                                      </tr>,
                                    ]
                                  : []),
                                <tr
                                  key={`${baseKey}-title`}
                                  className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                  <th
                                    colSpan={2}
                                    className="px-4 py-2 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                                  >
                                    {attackType}
                                    {atk.incarnon ? " (인카논)" : ""}
                                  </th>
                                </tr>,
                                ...detailRows.map((row, rowIndex) => (
                                  <tr
                                    key={`${baseKey}-detail-${rowIndex}`}
                                    className="border-b border-zinc-100 dark:border-zinc-800"
                                  >
                                    <th className="px-4 py-2 text-left font-medium text-zinc-600 dark:text-zinc-300">
                                      {row.label}
                                    </th>
                                    <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                                      {row.value}
                                    </td>
                                  </tr>
                                )),
                              ];
                            });
                          })()
                        )}
                      </>
                    )}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-zinc-200 px-4 py-2 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
                  출처: 기본값은 공식 PublicExport + 특수 공격 수치는 위키 보강 데이터
                </div>
              </div>
            )}

            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              <p>
                데이터 사용 고지: 이 페이지의 특수 공격(보조/범위/인카논) 수치는
                커뮤니티 유지 데이터(WARFRAME Wiki Weapon Comparison CSV)를 보강
                출처로 사용합니다.
              </p>
              <p className="mt-1">
                정책/라이선스 확인:{" "}
                <a
                  href="https://wiki.warframe.com/w/WARFRAME_Wiki:Licensing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  위키 라이선스
                </a>
                {" | "}
                <a
                  href="https://www.warframe.com/contentpolicy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  DE 콘텐츠 정책
                </a>
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
