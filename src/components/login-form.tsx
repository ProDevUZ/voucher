"use client";

import { useActionState } from "react";

import { type FormState, loginAction } from "@/app/actions/auth";

const initialState: FormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="stack-lg">
      <div className="field">
        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="text" placeholder="+998900000002" autoComplete="username" />
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" placeholder="••••••••" autoComplete="current-password" />
      </div>

      {state.error ? <p className="form-error">{state.error}</p> : null}

      <button className="button button-primary button-block" type="submit" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
