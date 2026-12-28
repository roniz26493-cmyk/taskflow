// Small helpers shared by the services

// Creates an Error that carries an HTTP status code (the error middleware in server.js uses it)
export function httpError(status, message) {
    var err = new Error(message)
    err.status = status
    return err
}

// A Mongo ObjectId is exactly 24 hex chars. (ObjectId.isValid also accepts any 12-char string, so we don't use it)
export function isValidId(id) {
    return typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id)
}

export function isString(val) {
    return typeof val === 'string'
}

// true for {} but false for arrays, null and primitives
export function isObject(val) {
    return typeof val === 'object' && val !== null && !Array.isArray(val)
}
