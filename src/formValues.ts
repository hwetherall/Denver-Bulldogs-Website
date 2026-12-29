export function formValues(form: HTMLFormElement) {
  return Object.fromEntries(
    Array.from(new FormData(form).entries()).map(([key, v]) => [key, String(v).trim()]),
  ) as Record<string, string>
}
