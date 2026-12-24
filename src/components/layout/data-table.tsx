"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpDown, Columns3, Download, Search } from "lucide-react";
import { readPreference, savePreference } from "@/lib/dashboard-preferences";
export type DeskRow = { id: string; href: string; values: string[] };
export function DataTable({
  title,
  headers,
  rows,
  exportable = false,
  initial = "",
  filters = [],
}: {
  title: string;
  headers: string[];
  rows: DeskRow[];
  exportable?: boolean;
  initial?: string;
  filters?: number[];
}) {
  const [query, set] = useState(initial),
    [sort, order] = useState(0),
    [reverse, flip] = useState(false),
    [hidden, hide] = useState<number[]>([]),
    [selected, select] = useState<string[]>([]),
    [page, go] = useState(0),
    [where, filter] = useState<Record<number, string>>({}),
    [notice, say] = useState("");
  const key = "desk-" + title;
  const [dates, setDates] = useState(["", ""]);
  const date = headers.findIndex((h) =>
    ["Date", "Publication", "Submitted", "End"].includes(h),
  );
  const matches = rows
    .filter(
      (r) =>
        r.values.join(" ").toLowerCase().includes(query.trim().toLowerCase()) &&
        (date < 0 ||
          ((!dates[0] || r.values[date] >= dates[0]) &&
            (!dates[1] || r.values[date] <= dates[1]))) &&
        filters.every((i) => !where[i] || r.values[i] === where[i]),
    )
    .sort(
      (a, b) =>
        a.values[sort].localeCompare(b.values[sort], "en", { numeric: true }) *
        (reverse ? -1 : 1),
    );
  const visible = headers.map((_, i) => i).filter((i) => !hidden.includes(i)),
    shown = matches.slice(page * 12, page * 12 + 12);
  function exportFile(xml = false) {
    const matrix = [
      headers,
      ...matches
        .filter((r) => !selected.length || selected.includes(r.id))
        .map((r) => r.values),
    ].map((row) => visible.map((i) => row[i]));
    const content = xml
      ? '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Records"><Table>' +
        matrix
          .map(
            (row) =>
              "<Row>" +
              row
                .map(
                  (v) =>
                    '<Cell><Data ss:Type="String">' +
                    v
                      .replaceAll("&", "&amp;")
                      .replaceAll("<", "&lt;")
                      .replaceAll(">", "&gt;") +
                    "</Data></Cell>",
                )
                .join("") +
              "</Row>",
          )
          .join("") +
        "</Table></Worksheet></Workbook>"
      : matrix
          .map((row) =>
            row
              .map(
                (v) =>
                  '"' +
                  (/^\s*[-+=@]/.test(v) ? "'" : "") +
                  v.replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          )
          .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], {
        type: xml ? "application/xml" : "text/csv;charset=utf-8",
      }),
    );
    a.download = title + (xml ? ".xml" : ".csv");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  return (
    <section className="sheet stack">
      <div className="line">
        <h2>
          {title} · {matches.length}
        </h2>
        <small role="status">{notice}</small>
      </div>
      <div className="tools">
        <Search size={17} />
        <input
          type="search"
          value={query}
          aria-label={"Search " + title}
          placeholder="Search records"
          onChange={(e) => {
            set(e.target.value);
            go(0);
            select([]);
          }}
        />
        {date >= 0 &&
          ["from", "to"].map((label, i) => (
            <label key={label}>
              {headers[date]} {label}
              <input
                type="date"
                value={dates[i]}
                onChange={(e) => {
                  setDates(dates.map((d, j) => (i === j ? e.target.value : d)));
                  go(0);
                  select([]);
                }}
              />
            </label>
          ))}
        {filters.map((i) => (
          <select
            key={i}
            value={where[i] || ""}
            aria-label={headers[i]}
            onChange={(e) => {
              filter({ ...where, [i]: e.target.value });
              go(0);
              select([]);
            }}
          >
            <option value="">{headers[i]} · All</option>
            {[...new Set(rows.map((r) => r.values[i]))].sort().map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => order(+e.target.value)}
        >
          {headers.map((h, i) => (
            <option key={h} value={i}>
              Sort by {h}
            </option>
          ))}
        </select>
        <button aria-label="Reverse order" onClick={() => flip(!reverse)}>
          <ArrowUpDown size={16} />
        </button>
        <button
          onClick={() => {
            savePreference(
              key,
              JSON.stringify({ sort, reverse, hidden, where }),
            );
            say("View saved on this device");
          }}
        >
          Save view
        </button>
        <button
          onClick={() => {
            try {
              const v = JSON.parse(readPreference(key) || "null");
              if (!v || !headers[v.sort] || !Array.isArray(v.hidden))
                throw Error();
              order(v.sort);
              flip(v.reverse);
              hide(v.hidden);
              filter(v.where || {});
              go(0);
              select([]);
              say("View restored");
            } catch {
              say("No saved view");
            }
          }}
        >
          Restore
        </button>
      </div>
      <details>
        <summary>
          <Columns3 size={15} style={{ display: "inline" }} /> Columns
        </summary>
        <div className="tools">
          {headers.map((h, i) => (
            <label key={h}>
              <input
                type="checkbox"
                checked={!hidden.includes(i)}
                disabled={i === 0}
                onChange={() =>
                  hide(
                    hidden.includes(i)
                      ? hidden.filter((x) => x !== i)
                      : [...hidden, i],
                  )
                }
              />
              {h}
            </label>
          ))}
        </div>
      </details>
      {exportable && (
        <div className="tools">
          <button onClick={() => exportFile()}>
            <Download size={15} /> CSV
          </button>
          <button onClick={() => exportFile(true)}>Excel XML</button>
          <small>
            {selected.length
              ? selected.length + " selected"
              : "All filtered rows"}
          </small>
        </div>
      )}
      {shown.length ? (
        <div className="scroll">
          <table aria-label={title}>
            <thead>
              <tr>
                {exportable && (
                  <th>
                    <input
                      aria-label="Select page"
                      type="checkbox"
                      checked={shown.every((r) => selected.includes(r.id))}
                      onChange={(e) =>
                        select(
                          e.target.checked
                            ? [
                                ...new Set([
                                  ...selected,
                                  ...shown.map((r) => r.id),
                                ]),
                              ]
                            : selected.filter(
                                (id) => !shown.some((r) => r.id === id),
                              ),
                        )
                      }
                    />
                  </th>
                )}
                {visible.map((i) => (
                  <th
                    key={i}
                    aria-sort={
                      sort === i
                        ? reverse
                          ? "descending"
                          : "ascending"
                        : "none"
                    }
                  >
                    <button
                      onClick={() => {
                        order(i);
                        flip(sort === i && !reverse);
                      }}
                    >
                      {headers[i]} {sort === i ? (reverse ? "↓" : "↑") : ""}
                    </button>
                  </th>
                ))}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  {exportable && (
                    <td data-label="Select">
                      <input
                        type="checkbox"
                        aria-label={"Select " + r.values[0]}
                        checked={selected.includes(r.id)}
                        onChange={(e) =>
                          select(
                            e.target.checked
                              ? [...selected, r.id]
                              : selected.filter((id) => id !== r.id),
                          )
                        }
                      />
                    </td>
                  )}
                  {visible.map((i) => (
                    <td key={i} data-label={headers[i]}>
                      {headers[i] === "Status" ? (
                        <span
                          className="pill"
                          data-tone={
                            /Approved|Active|Selected|Verified|Prequalified|Open/.test(
                              r.values[i],
                            )
                              ? "good"
                              : /Failed|Cancelled|Suspended|Rejected/.test(
                                    r.values[i],
                                  )
                                ? "bad"
                                : "warn"
                          }
                        >
                          {r.values[i]}
                        </span>
                      ) : (
                        r.values[i]
                      )}
                    </td>
                  ))}
                  <td data-label="Action">
                    <Link href={r.href}>Open →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty">
          No matching records. Try another search or filter.
        </p>
      )}
      {matches.length > 12 && (
        <div className="line">
          <button disabled={!page} onClick={() => go(page - 1)}>
            Previous
          </button>
          Page {page + 1} of {Math.ceil(matches.length / 12)}
          <button
            disabled={(page + 1) * 12 >= matches.length}
            onClick={() => go(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
