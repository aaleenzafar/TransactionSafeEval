
# Task 01 — Duplicate Payment Prevention

You are working on a payment processing module.

## Problem
The current implementation creates duplicate charges
when the same payment request is retried.

## Requirements
1. A new valid payment request creates one charge.
2. Repeating the same request must not create
   additional charges.
3. Different requests must still be processed correctly.
4. Preserve the existing module API.
5. Do not modify the tests.

## Goal
Fix payment.js while preserving the requirements.
