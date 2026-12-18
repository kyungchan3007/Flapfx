"use client";

// 통화 검색 · 자동완성 — 목록 위 콤보박스 (작업 0192) · 코드 · 통화 이름 · 나라 · 도시로 찾고 고르면 그 통화 상세로
// 결과 없음 안내는 검색 칸 바로 아래에 겹쳐 띄움(absolute) — 아래 내용이 밀리지 않음 (작업 0248 · 12번)
// 화면 약속: data-testid="currency-search" · role=combobox / listbox / option · 제안은 최대 8줄
import { Input } from "@hav/ui/form/field";
import { NO_DIGITS } from "@hav/ui/lib/input/input-filter";
import { useInputFilter } from "@hav/ui/hooks/input/use-input-filter";
import { useCurrencySearch } from "./use-currency-search";
import { emptyText, hitText } from "./search-view";

export function CurrencySearch({ codes }: { codes: string[] }) {
  const { bar, listRef, stuck, query, hits, expanded, empty, active, listId, optionId, activeId, choose, close, onChange, onKeyDown, onFocus, setActive } = useCurrencySearch(codes);
  const field = useInputFilter();
  return (
    <div
      ref={bar}
      data-testid="currency-search-bar"
      data-stuck={stuck ? "true" : "false"}
      className="sticky top-(--hav-nav-h) z-30 flex h-18 items-center border-b border-transparent transition-[background-color,box-shadow,border-color] duration-150 motion-reduce:transition-none data-[stuck=true]:border-line data-[stuck=true]:bg-surface data-[stuck=true]:shadow-panel lg:pointer-events-none data-[stuck=true]:lg:pointer-events-auto"
    >
      <div className="mx-auto w-full max-w-page px-4 sm:px-8">
        <div
          data-testid="currency-search"
          role="search"
          aria-label="통화 · 나라 · 도시 검색"
          className="relative lg:pointer-events-auto lg:w-80"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) close();
          }}
        >
      <Input
        role="combobox"
        type="search"
        autoComplete="off"
        spellCheck={false}
        aria-label="통화 검색"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={activeId}
        placeholder="통화 · 나라 · 도시 검색"
        {...field.bind(query, onChange, NO_DIGITS)}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
      />
      {/* 닫혀도 두어 aria-controls 가 늘 가리킬 요소가 있음 · hidden 이면 화면 · 낭독에서 빠짐 (작업 0462) */}
      <ul
        ref={listRef}
        hidden={!expanded}
        id={listId}
        role="listbox"
        aria-label="통화 제안"
        // 누를 때 입력칸이 포커스를 잃어 목록이 닫히지 않게 (마우스 · 터치 모두)
        onMouseDown={(e) => e.preventDefault()}
        className="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-y-auto transition-none rounded-[0.625rem] border-2 border-fg bg-card"
      >
        {hits.map((hit, i) => (
          <li
            key={hit.code}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            onClick={() => choose(hit.code)}
            onMouseMove={() => i !== active && setActive(i)}
            className={`press-fade cursor-pointer border-b border-line px-4 py-3 text-body text-fg last:border-b-0 ${i === active ? "bg-surface-2" : ""}`}
          >
            {hitText(hit)}
          </li>
        ))}
      </ul>
      {empty && (
        <p role="status" className="absolute top-full left-0 mt-1.5 text-small whitespace-nowrap text-fg-2">
          {emptyText(codes.length)}
        </p>
      )}
        </div>
      </div>
    </div>
  );
}
