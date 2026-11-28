// CloudFront Function (runtime cloudfront-js-2.0), viewer-request event.
// 1. www.<domain>          -> 301 to the bare domain, same path.
// 2. /                     -> 302 to /en/ or /fr/ from the first Accept-Language entry.
// 3. path ending with /    -> serve <path>index.html from S3.
//    path without extension -> 301 to <path>/ (static directory output).

function redirect(statusCode, statusDescription, location, extraHeaders) {
  // HSTS here too: function-generated redirects bypass the response headers policy,
  // and the preload list requires the header on the redirect from the bare domain.
  var headers = {
    location: { value: location },
    'strict-transport-security': { value: 'max-age=63072000; includeSubDomains; preload' },
  };
  if (extraHeaders) {
    for (var name in extraHeaders) headers[name] = extraHeaders[name];
  }
  return { statusCode: statusCode, statusDescription: statusDescription, headers: headers };
}

function queryString(querystring) {
  var parts = [];
  for (var key in querystring) {
    var entry = querystring[key];
    if (entry.multiValue) {
      for (var i = 0; i < entry.multiValue.length; i++) {
        parts.push(key + '=' + entry.multiValue[i].value);
      }
    } else {
      parts.push(entry.value === '' ? key : key + '=' + entry.value);
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}

function preferredLanguage(headers) {
  var header = headers['accept-language'];
  if (!header || !header.value) return 'fr';
  var first = header.value.split(',')[0].trim().toLowerCase();
  return first.indexOf('en') === 0 ? 'en' : 'fr';
}

function handler(event) {
  var request = event.request;
  var headers = request.headers;
  var uri = request.uri;
  var query = queryString(request.querystring || {});

  var host = headers.host ? headers.host.value : '';
  if (host.indexOf('www.') === 0) {
    return redirect(301, 'Moved Permanently', 'https://' + host.slice(4) + uri + query);
  }

  if (uri === '/') {
    return redirect(302, 'Found', '/' + preferredLanguage(headers) + '/' + query, {
      vary: { value: 'accept-language' },
      'cache-control': { value: 'private, no-cache' },
    });
  }

  if (uri.charAt(uri.length - 1) === '/') {
    request.uri = uri + 'index.html';
    return request;
  }

  var lastSegment = uri.slice(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    return redirect(301, 'Moved Permanently', uri + '/' + query);
  }

  return request;
}

if (typeof module !== 'undefined') module.exports = { handler };
