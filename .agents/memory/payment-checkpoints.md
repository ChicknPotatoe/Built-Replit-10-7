---
name: Payment checkpoints
description: Rules for quote-backed, server-authoritative buyer payment scheduling.
---

Payment state is held in server-authoritative checkpoints generated from an accepted quote. Each checkpoint has one Stripe PaymentIntent, exact server-calculated cents, and a recorded paid state confirmed by a signed Stripe webhook or server-side Stripe retrieval.

**Why:** Build lifecycle status cannot prove payment, and client-supplied amounts or repeated payment intents permit inaccurate schedules and charging errors.

**How to apply:** Only the buyer may prepare a ready checkpoint. Derive the amount from the accepted quote, reuse an in-flight intent, and block work from starting until the deposit checkpoint is paid. Do not use an unaccepted quote as a payment schedule.