/****************************************** Shared utilities ******************************************/

/* Default headers shared across all API requests. */
var DEFAULT_HEADERS = { "Access-Control-Allow-Origin": "*" };

/*
 * Thin wrapper around $.ajax that applies the JSON defaults and shared
 * headers used by every request in this app. Any option can be overridden
 * by the caller.
 */
function apiRequest(options) {
    return $.ajax($.extend({
        datatype: "json",
        headers: DEFAULT_HEADERS
    }, options));
}

/* Format a raw price value into a display string. */
function formatPrice(price) {
    return "$" + price;
}
