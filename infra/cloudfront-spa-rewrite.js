// Reference source for the inline CloudFront Function in infra/template.yaml
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.startsWith("/api/")) {
    return request;
  }
  if (uri.endsWith("/")) {
    request.uri += "index.html";
  } else if (!uri.includes(".")) {
    request.uri = "/index.html";
  }
  return request;
}
