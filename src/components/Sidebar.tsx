import { useState } from "react";
import { Icon } from "./Icon";
import { Schema } from "@/algebra";
import { exampleGroups } from "@/utils/constants";

function Sidebar({
  tables,
  customTables,
  selectedTable,
  onSelectTable,
  onOpenMockModal,
  onResetSandbox,
  load,
  active,
}: {
  tables: Schema;
  customTables: string[];
  selectedTable: string | null;
  onSelectTable: (name: string) => void;
  onOpenMockModal: () => void;
  onResetSandbox: () => void;
  load: (source: string) => void;
  active: string;
}) {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const tableEntries = Object.entries(tables);

  return (
    <aside
      className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
      aria-label="Banco de dados e exemplos"
    >
      <button
        className="sidebar-toggle"
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="sidebar-content"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Icon name="table" /> Banco de dados e exemplos <Icon name="chevron" />
      </button>
      <div id="sidebar-content" className="sidebar-content">
        <div className="sidebar-intro">
          <div className="sidebar-header-row">
            <h2 className="micro">Banco de dados</h2>
            <div className="sidebar-header-actions">
              {customTables.length > 0 && (
                <button
                  type="button"
                  className="sidebar-icon-btn"
                  onClick={onResetSandbox}
                  title="Restaurar tabelas originais"
                  aria-label="Restaurar tabelas originais"
                >
                  <Icon name="reset" />
                </button>
              )}
              <button
                type="button"
                className="sidebar-add-btn mono small"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenMockModal();
                }}
                title="Criar tabela mock"
              >
                <Icon name="plus" />
                Mock
              </button>
            </div>
          </div>
          <p className="sandbox">
            <span /> Sandbox acadêmico
          </p>
          <p className="mono small muted">
            {tableEntries.length} {tableEntries.length === 1 ? "tabela" : "tabelas"} · clique para ver dados
          </p>
        </div>

        <div className="schema">
          {tableEntries.map(([name, table]) => {
            const open = !collapsed.includes(name);
            const inspecting = selectedTable === name;
            return (
              <section className="relation" key={name}>
                <div className={`relation-row ${inspecting ? "is-inspecting" : ""}`}>
                  <button
                    className="relation-toggle"
                    type="button"
                    aria-expanded={open}
                    aria-controls={`schema-${name}`}
                    onClick={() =>
                      setCollapsed(
                        open
                          ? [...collapsed, name]
                          : collapsed.filter((item) => item !== name),
                      )
                    }
                  >
                    <Icon
                      name="chevron"
                      className={open ? "chevron" : "chevron closed"}
                    />
                    <Icon name="table" className="accent" />
                    <span className="relation-name">{name}</span>
                    <span className="relation-count mono">{table.rows.length}</span>
                  </button>
                  <button
                    type="button"
                    className={`relation-inspect ${inspecting ? "active" : ""}`}
                    onClick={() => {
                      setMobileOpen(false);
                      onSelectTable(name);
                    }}
                    title={`Visualizar registros de ${name}`}
                    aria-label={`Visualizar registros de ${name}`}
                    aria-pressed={inspecting}
                  >
                    <Icon name="eye" />
                  </button>
                </div>
                <ul
                  className="relations-fields"
                  id={`schema-${name}`}
                  hidden={!open}
                >
                  {table.fields.map(([field, type, key]) => (
                    <li key={field}>
                      <span className={key === "primary" ? "accent" : "muted"}>
                        {key && (
                          <>
                            <Icon name={key === "primary" ? "key" : "link"} />
                            <span className="sr-only">
                              {key === "primary"
                                ? "Chave primária"
                                : "Chave estrangeira"}
                            </span>
                          </>
                        )}
                      </span>
                      <span>{field}</span>
                      <span className="field-type">{type}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="sidebar-examples">
          <h2 className="micro">Exemplos</h2>
          {exampleGroups.map(({ title, items }, i) => (
            <section className="example-group" key={title}>
              <h3>
                <Icon className={i === 0 ? "accent" : ""} name="note" />
                {title}
              </h3>
              <ul>
                {items.map(({ symbol, title, expression }) => (
                  <li key={title}>
                    <button
                      type="button"
                      aria-pressed={active === expression}
                      onClick={() => {
                        setMobileOpen(false);
                        load(expression);
                      }}
                    >
                      <span aria-hidden="true">{symbol}</span>
                      {title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="sidebar-version micro">Sandbox local · v1.1</p>
      </div>
    </aside>
  );
}

export { Sidebar };
