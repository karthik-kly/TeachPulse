/**
 * Standard API response envelopes. Every endpoint must use these so that
 * frontend and integration modules can rely on one shape.
 *
 *   success: { success: true,  message, data }
 *   failure: { success: false, message }
 */

export function sendSuccess(res, data = {}, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendFailure(res, message = 'Something went wrong', statusCode = 500) {
  return res.status(statusCode).json({
    success: false,
    message,
  });
}
