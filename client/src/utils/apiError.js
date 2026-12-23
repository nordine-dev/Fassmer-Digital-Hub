/** Turns an Axios error into a readable message plus messages per form field. */
export function readApiError(error) {
  const body = error.response?.data?.error;
  if (!body) return { message: 'Der Server ist nicht erreichbar. Bitte versuchen Sie es erneut.', fields: {} };
  return {
    message: body.message,
    fields: Object.fromEntries((body.details ?? []).map(({ field, message }) => [field, message])),
  };
}
