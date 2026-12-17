"use client";
import { useId, useRef, type ReactNode } from "react";

export function ConfirmButton({children, message, className="cms-button cms-button-danger", disabled}:{
  children:ReactNode; message:string; className?:string; disabled?:boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  return <>
    <button className={className} type="button" disabled={disabled} onClick={()=>dialog.current?.showModal()}>{children}</button>
    <dialog aria-labelledby={title} className="confirm-dialog" ref={dialog}>
      <h2 id={title}>{message}</h2>
      <div>
        <button className="cms-button cms-button-secondary" type="button" onClick={()=>dialog.current?.close()}>Cancel</button>
        <button className={className} disabled={disabled} type="submit" onClick={()=>dialog.current?.close()}>{children}</button>
      </div>
    </dialog>
  </>;
}
