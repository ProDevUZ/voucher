"use client";

import { useActionState } from "react";

import { type VoucherFormState, createVoucherAction } from "@/app/actions/merchant";

const initialState: VoucherFormState = {};

function defaultExpiry() {
  const date = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function VoucherCreateForm() {
  const [state, action, pending] = useActionState(createVoucherAction, initialState);

  return (
    <form action={action} className="card stack-lg">
      <div>
        <p className="eyebrow">New voucher batch</p>
        <h2>Create redeemable vouchers in one step</h2>
      </div>

      <div className="field">
        <label htmlFor="amount">Amount</label>
        <input id="amount" name="amount" type="number" min="1" step="0.01" placeholder="25.00" />
      </div>

      <div className="field">
        <label htmlFor="expiresAt">Expiry</label>
        <input id="expiresAt" name="expiresAt" type="datetime-local" defaultValue={defaultExpiry()} />
      </div>

      <div className="field">
        <label htmlFor="quantity">Quantity</label>
        <input id="quantity" name="quantity" type="number" min="1" max="100" defaultValue="10" />
      </div>

      {state.error ? <p className="form-error">{state.error}</p> : null}

      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Generating..." : "Create vouchers"}
      </button>
    </form>
  );
}
