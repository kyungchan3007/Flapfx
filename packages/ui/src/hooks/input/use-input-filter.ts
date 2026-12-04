// 한도를 넘는 입력은 통째로 받지 않고(붙여 넣기도 자르지 않음) 안내 글을 냄 — 같은 안내는 글이 안 바뀌어 낭독기가 한 번만 읽음
// 입력칸에 걸러내기를 붙임 (작업 0463) — 값이 바뀔 때마다(치기 · 붙여 넣기 · 자동 완성) 칸 글을 먼저 고친 뒤 원래 onChange 를 부름
//   한글 조합 중에는 거르지 않고 끝난 뒤 한 번 정리 · 숫자 칸은 조합 중인 글을 상태에 올리지 않음(오류 · 알림이 늘지 않게) · 검색칸은 올림(조합 중에도 제안)
import { type ChangeEvent, type CompositionEvent, useRef, useState } from "react";
import { type InputRule, filterInput, limitNote, overLimit } from "../../lib/input/input-filter";

export function useInputFilter() {
  const composing = useRef(false);
  const [draft, setDraft] = useState<{ key: string; text: string } | null>(null);

  const [blocked, setBlocked] = useState<{ key: string; text: string } | null>(null);

  const bind = (value: string, onChange: (e: ChangeEvent<HTMLInputElement>) => void, rule: InputRule, key = "") => {
    const apply = (e: ChangeEvent<HTMLInputElement>, forwardDelete: boolean) => {
      const el = e.target;
      const limit = rule === "no-digits" ? null : overLimit(el.value, rule);
      if (rule !== "no-digits" && limit) {
        const back = Math.max(0, (el.selectionStart ?? el.value.length) - Math.max(0, el.value.length - value.length));
        el.value = value;
        el.setSelectionRange(back, back);
        setBlocked({ key, text: limitNote(rule, limit) });
        return;
      }
      setBlocked(null);
      const next = filterInput(el.value, el.selectionStart ?? el.value.length, rule);
      if (el.value !== next.value) {
        el.value = next.value;
        // 쉼표만 지웠다가 다시 붙은 경우(Delete) — 커서를 쉼표 뒤로 넘겨 다음 글자를 지울 수 있게
        const caret = forwardDelete && next.value === value ? next.caret + 1 : next.caret;
        el.setSelectionRange(caret, caret);
      }
      if (next.value !== value) onChange(e);
    };
    return {
      value: draft?.key === key ? draft.text : value,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        if (!composing.current) return apply(e, (e.nativeEvent as InputEvent).inputType === "deleteContentForward");
        if (rule === "no-digits") onChange(e);
        else setDraft({ key, text: e.target.value });
      },
      onCompositionStart: () => {
        composing.current = true;
      },
      onCompositionEnd: (e: CompositionEvent<HTMLInputElement>) => {
        composing.current = false;
        setDraft(null);
        const el = e.currentTarget;
        // 검색칸은 조합 중 글이 이미 상태에 있으니, 지울 숫자가 있을 때만 다시 알림
        if (rule === "no-digits" && filterInput(el.value, 0, rule).value === el.value) return;
        apply({ target: el, currentTarget: el } as ChangeEvent<HTMLInputElement>, false);
      },
    };
  };
  /** 그 칸의 막힘 안내 — 없으면 null */
  const note = (key = "") => (blocked?.key === key ? blocked.text : null);
  return { bind, note, announce: blocked?.text ?? "" };
}
