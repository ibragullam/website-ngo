"use client";

import { useState } from "react";
import {
  currentJobFields,
  dates,
  keys,
  labels,
  limit,
  multiline,
  type Profile,
} from "@/features/recruitment/profile";

export function ProfileFields({ details }: { details: Profile }) {
  const [employment, setEmployment] = useState(details.employed);
  return (
    <>
      {keys.map((k) => {
        const disabled = employment === "no" && currentJobFields.has(k);
        return (
          <label key={k}>
            {labels[k][0]}
            {k === "employed" ? (
              <select
                name={k}
                value={employment}
                onChange={(event) => setEmployment(event.target.value)}
              >
                <option value="">—</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            ) : k === "currentTo" && employment === "yes" ? (
              <input key="present" name={k} readOnly value="Present" />
            ) : multiline.has(k) ? (
              <textarea
                name={k}
                maxLength={limit(k)}
                disabled={disabled}
                defaultValue={
                  details.employed === "no" && currentJobFields.has(k)
                    ? ""
                    : details[k]
                }
              />
            ) : (
              <input
                name={k}
                readOnly={k === "email"}
                required={k === "firstName" || k === "lastName"}
                type={dates.has(k) ? "date" : "text"}
                maxLength={limit(k)}
                disabled={disabled}
                defaultValue={
                  details.employed === "no" && currentJobFields.has(k)
                    ? ""
                    : details[k]
                }
              />
            )}
          </label>
        );
      })}
    </>
  );
}
