def clean_response(response):
  """Remove ResponseMetadata e retorna apenas os dados úteis."""
  if isinstance(response, dict):
    response.pop("ResponseMetadata", None)
    return response
  return response

