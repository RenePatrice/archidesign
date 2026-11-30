import { startTransition, type FormEvent } from "react";

/**
 * React 19 resets uncontrolled fields after a `<form action>` completes, which
 * would wipe the user's input on a validation error. Dispatching from
 * onSubmit inside a transition keeps the values.
 */
export function submitNoReset(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
