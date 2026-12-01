export function formatINR(n) {
  return '\u20B9' + n.toLocaleString('en-IN');
}

export function buildWhatsAppMessage(fields) {
  const lines = ['Hi Digital Veda! I want to grow my business.'];
  if (fields.name) lines.push('Name: ' + fields.name);
  if (fields.business) lines.push('Business: ' + fields.business);
  if (fields.city) lines.push('City: ' + fields.city);
  if (fields.needs && fields.needs.length) lines.push('Needs: ' + fields.needs.join(', '));
  return lines.join('\n');
}

export function buildWhatsAppUrl(fields, phone) {
  return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(buildWhatsAppMessage(fields));
}
