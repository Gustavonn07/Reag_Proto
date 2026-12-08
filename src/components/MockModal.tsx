import { useState, type FormEvent } from "react";
import { Field, FieldKey, FieldType, isValidIdentifier, Table, Value } from "@/algebra";
import { Icon } from "./Icon";

type ColumnDraft = {
  name: string;
  type: FieldType;
  key: "" | FieldKey;
};

const presets: { label: string; name: string; table: Table }[] = [
  {
    label: "Produtos",
    name: "produtos",
    table: {
      fields: [
        ["id", "int", "primary"],
        ["nome", "texto"],
        ["categoria", "texto"],
        ["preco", "decimal"],
      ],
      rows: [
        [1, "Teclado Mecânico", "Periféricos", 320.0],
        [2, "Monitor 24p", "Monitores", 890.5],
        [3, "Mouse Sem Fio", "Periféricos", 145.0],
        [4, "Cabo HDMI", "Acessórios", 35.9],
      ],
    },
  },
  {
    label: "Funcionários",
    name: "funcionarios",
    table: {
      fields: [
        ["id", "int", "primary"],
        ["nome", "texto"],
        ["setor", "texto"],
        ["salario", "decimal"],
      ],
      rows: [
        [1, "Carla Mendes", "Engenharia", 6800.0],
        [2, "Rafael Souza", "Produto", 5400.0],
        [3, "Bianca Alves", "Engenharia", 7200.0],
        [4, "Thiago Rocha", "Suporte", 3100.0],
      ],
    },
  },
  {
    label: "Livros",
    name: "livros",
    table: {
      fields: [
        ["isbn", "texto", "primary"],
        ["titulo", "texto"],
        ["ano", "int"],
      ],
      rows: [
        ["978-01", "Sistemas de Banco de Dados", 2019],
        ["978-02", "Estruturas de Dados", 2021],
        ["978-03", "Compiladores", 2016],
      ],
    },
  },
];

function generateSampleRows(fields: Field[], count: number): Value[][] {
  const sampleNames = ["Item Alpha", "Item Beta", "Item Gamma", "Item Delta"];
  return Array.from({ length: count }, (_, rIdx) =>
    fields.map(([colName, type, key]) => {
      if (type === "int") return key === "primary" ? rIdx + 1 : (rIdx + 1) * 10;
      if (type === "decimal") return Number(((rIdx + 1) * 12.5).toFixed(1));
      if (colName.includes("nome") || colName.includes("titulo")) return sampleNames[rIdx % sampleNames.length];
      return `${colName}_${rIdx + 1}`;
    }),
  );
}

export function MockModal({
  existingNames,
  onClose,
  onCreate,
}: {
  existingNames: string[];
  onClose: () => void;
  onCreate: (name: string, table: Table) => void;
}) {
  const [tableName, setTableName] = useState("");
  const [columns, setColumns] = useState<ColumnDraft[]>([
    { name: "id", type: "int", key: "primary" },
    { name: "nome", type: "texto", key: "" },
    { name: "valor", type: "decimal", key: "" },
  ]);
  const [sampleCount, setSampleCount] = useState(3);
  const [error, setError] = useState("");

  function applyPreset(preset: (typeof presets)[number]) {
    let candidate = preset.name;
    let suffix = 2;
    while (existingNames.includes(candidate)) {
      candidate = `${preset.name}_${suffix++}`;
    }
    onCreate(candidate, {
      fields: [...preset.table.fields],
      rows: preset.table.rows.map((r) => [...r]),
    });
  }

  function updateColumn(index: number, patch: Partial<ColumnDraft>) {
    setColumns((prev) => prev.map((col, i) => (i === index ? { ...col, ...patch } : col)));
    setError("");
  }

  function addColumn() {
    setColumns((prev) => [
      ...prev,
      { name: `coluna_${prev.length + 1}`, type: "texto", key: "" },
    ]);
  }

  function removeColumn(index: number) {
    if (columns.length <= 1) return;
    setColumns((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = tableName.trim().toLowerCase();
    if (!isValidIdentifier(cleanName)) {
      setError("Use apenas letras, números e _ no nome da tabela (iniciando por letra).");
      return;
    }
    if (existingNames.includes(cleanName)) {
      setError(`A tabela "${cleanName}" já existe no sandbox.`);
      return;
    }
    const seen = new Set<string>();
    const fields: Field[] = [];
    for (const col of columns) {
      const colClean = col.name.trim().toLowerCase();
      if (!isValidIdentifier(colClean)) {
        setError(`Nome de coluna inválido: "${col.name || "vazio"}".`);
        return;
      }
      if (seen.has(colClean)) {
        setError(`Coluna duplicada: "${colClean}".`);
        return;
      }
      seen.add(colClean);
      fields.push(col.key ? [colClean, col.type, col.key] : [colClean, col.type]);
    }
    onCreate(cleanName, {
      fields,
      rows: generateSampleRows(fields, sampleCount),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mock-modal-title">
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <p className="micro accent">Sandbox</p>
            <h2 id="mock-modal-title">Novo modelo mock</h2>
          </div>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Fechar janela"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="preset-strip">
          <span className="micro">Modelos prontos:</span>
          <div className="preset-buttons">
            {presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="mini-button"
                onClick={() => applyPreset(preset)}
              >
                <Icon name="plus" />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-row-top">
            <label className="field-input flex-1">
              <span className="mono small">Nome da tabela</span>
              <input
                type="text"
                placeholder="ex: clientes"
                value={tableName}
                onChange={(e) => {
                  setTableName(e.target.value);
                  setError("");
                }}
                autoFocus
              />
            </label>
            <label className="field-input sample-select">
              <span className="mono small">Linhas iniciais</span>
              <select
                value={sampleCount}
                onChange={(e) => setSampleCount(Number(e.target.value))}
              >
                <option value={0}>0 (vazia)</option>
                <option value={3}>3 registros</option>
                <option value={4}>4 registros</option>
              </select>
            </label>
          </div>

          <div className="columns-editor">
            <div className="columns-editor-head">
              <span className="mono small">Atributos</span>
              <button type="button" className="mini-button" onClick={addColumn}>
                <Icon name="plus" />
                Coluna
              </button>
            </div>
            <div className="columns-list">
              {columns.map((col, idx) => (
                <div key={idx} className="column-row">
                  <input
                    type="text"
                    placeholder="nome_coluna"
                    value={col.name}
                    onChange={(e) => updateColumn(idx, { name: e.target.value })}
                    aria-label={`Nome da coluna ${idx + 1}`}
                  />
                  <select
                    value={col.type}
                    onChange={(e) => updateColumn(idx, { type: e.target.value as FieldType })}
                    aria-label={`Tipo da coluna ${idx + 1}`}
                  >
                    <option value="int">int</option>
                    <option value="texto">texto</option>
                    <option value="decimal">decimal</option>
                  </select>
                  <select
                    value={col.key}
                    onChange={(e) => updateColumn(idx, { key: e.target.value as "" | FieldKey })}
                    aria-label={`Chave da coluna ${idx + 1}`}
                  >
                    <option value="">comum</option>
                    <option value="primary">PK</option>
                    <option value="foreign">FK</option>
                  </select>
                  <button
                    type="button"
                    className="row-delete"
                    onClick={() => removeColumn(idx)}
                    disabled={columns.length <= 1}
                    aria-label="Remover coluna"
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="modal-error mono small">{error}</p>}

          <div className="modal-foot">
            <button type="button" className="mini-button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="mini-button accent-btn">
              Criar tabela
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
