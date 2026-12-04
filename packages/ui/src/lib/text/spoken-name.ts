// 낭독 이름 규칙 (작업 0471 · WCAG 2.5.3) — 화면에 보이는 글을 앞에 그대로 두고, 자세한 뜻은 뒤에 " · " 로 붙임 · 없는 부분은 뺌(지어내지 않음)

const joined = (parts: readonly (string | null | undefined)[], gap: string) => parts.map((p) => p?.trim()).filter(Boolean).join(gap);

/** visible: 화면에 보이는 글 조각(화면 순서) · detail: 뒤에 붙일 뜻 */
export const spokenName = (visible: readonly (string | null | undefined)[], ...detail: (string | null | undefined)[]): string => joined([joined(visible, " "), ...detail], " · ");
