import { useState, type FormEvent } from "react";
import { Field, Table, Value } from "@/algebra";
import { Icon } from "./Icon";

function defaultInputFor(field: Field, rows: Value[][], index: number): string {
  const [name, type, key] = field;
  if (type === "int") {
    if (key === "primary") {
      const nums = rows
        .map((r) => Number(r[index]))
        .filter((n) => Number.isFinite(n));
      return String((nums.length ? Math.max(...nums) : 0) + 1);
    }
    return "1";
  }
  if (type === "decimal") return "7.5";
  return `${name}_${rows.length + 1}`;
}

export function TableInspector({
  name,
  table,
  isCustom,
  onClose,
  onInsert,
  onAddRow,
  onRemoveRow,
  onDeleteTable,
}: {
  name: string;
  table: Table;
  isCustom: boolean;
  onClose: () => void;
  onInsert: (expression: string) => void;
  onAddRow: (tableName: string, row: Value[]) => void;
  onRemoveRow: (tableName: string, rowIndex: number) => void;
  onDeleteTable: (tableName: string) => void;
}) {
  const [draft, setDraft] = useState<string[]>(() =>
    table.fields.map((field, idx) => defaultInputFor(field, table.rows, idx)),
  );
  const [adding, setAdding] = useState(false);

  function openAddForm() {
    setDraft(table.fields.map((field, idx) => defaultInputFor(field, table.rows, idx)));
    setAdding(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const row: Value[] = table.fields.map(([, type], i) => {
      const raw = (draft[i] ?? "").trim();
      if (type === "int") {
        const parsed = parseInt(raw, 10);
        return Number.isFinite(parsed) ? parsed : 0;
      }
      if (type === "decimal") {
        const parsed = parseFloat(raw.replace(",", "."));
        return Number.isFinite(parsed) ? parsed : 0;
      }
      return raw || "—";
    });
    onAddRow(name, row);
    setAdding(false);
  }

  return (
    <section className="panel inspector-panel" aria-labelledby="inspector-title">
      <div className="panel-head inspector-head">
        <div className="inspector-heading">
          <Icon name="table" className="accent" />
          <h2 id="inspector-title" className="mono">
            {name}
          </h2>
          <span className="badge mono small">
            {table.rows.length} {table.rows.length === 1 ? "registro" : "registros"}
          </span>
        </div>
        <div className="inspector-actions">
          <button
            type="button"
            className="mini-button accent-btn"
            onClick={() => onInsert(name)}
            title="Consultar esta tabela no editor"
          >
            <Icon name="play" />
            Consultar
          </button>
          <button
            type="button"
            className="mini-button"
            onClick={() => (adding ? setAdding(false) : openAddForm())}
          >
            <Icon name="plus" />
            Linha
          </button>
          {isCustom && (
            <button
              type="button"
              className="mini-button danger-btn"
              onClick={() => onDeleteTable(name)}
              title="Remover modelo mock"
            >
              <Icon name="trash" />
            </button>
          )}
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Fechar visualização da tabela"
            title="Fechar"
          >
            <Icon name="close" />
          </button>
        </div>
      </div>

      <div className="inspector-body">
        {adding && (
          <form className="row-builder" onSubmit={handleSubmit}>
            <div className="row-builder-fields">
              {table.fields.map(([fieldName, fieldType], idx) => (
                <label key={fieldName} className="field-input">
                  <span className="mono small">
                    {fieldName} <em className="muted">({fieldType})</em>
                  </span>
                  <input
                    type={fieldType === "texto" ? "text" : "number"}
                    step={fieldType === "decimal" ? "0.1" : "1"}
                    value={draft[idx] ?? ""}
                    onChange={(e) => {
                      const next = [...draft];
                      next[idx] = e.target.value;
                      setDraft(next);
                    }}
                    required
                  />
                </label>
              ))}
            </div>
            <div className="row-builder-actions">
              <button type="submit" className="mini-button accent-btn">
                Adicionar
              </button>
              <button
                type="button"
                className="mini-button"
                onClick={() => setAdding(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className="table-wrap">
          <table aria-label={`Dados da tabela ${name}`}>
            <thead>
              <tr>
                <th className="row-index" scope="col">
                  #
                </th>
                {table.fields.map(([fieldName, fieldType, key]) => (
                  <th key={fieldName} scope="col">
                    <span className="th-col">
                      {key === "primary" && <Icon name="key" className="accent" />}
                      {key === "foreign" && <Icon name="link" className="muted" />}
                      <span>{fieldName}</span>
                      <span className="th-type">{fieldType}</span>
                    </span>
                  </th>
                ))}
                <th className="row-action-col" scope="col" aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {table.rows.length === 0 ? (
                <tr>
                  <td colSpan={table.fields.length + 2} className="empty-table-cell muted">
                    Tabela vazia. Clique em “+ Linha” para inserir registros de teste.
                  </td>
                </tr>
              ) : (
                table.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className="row-index">{rIdx + 1}</td>
                    {row.map((val, cIdx) => (
                      <td key={cIdx}>{val}</td>
                    ))}
                    <td className="row-action-cell">
                      <button
                        type="button"
                        className="row-delete"
                        onClick={() => onRemoveRow(name, rIdx)}
                        title="Remover linha"
                        aria-label={`Remover linha ${rIdx + 1}`}
                      >
                        <Icon name="trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
