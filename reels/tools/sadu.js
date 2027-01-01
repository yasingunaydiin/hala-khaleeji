// Sadu strip like the site's: red diamonds with cream centres and gold dots on near-black, gold rule on the inner edge
for (const el of document.querySelectorAll('.sadu')) {
  const top = el.classList.contains('t');
  let s = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="44" viewBox="0 0 1080 44"><rect width="1080" height="44" fill="#1b1414"/>';
  for (let x = -20; x < 1110; x += 44) {
    s += `<polygon points="${x},6 ${x+16},22 ${x},38 ${x-16},22" fill="#c0352b"/><polygon points="${x},14 ${x+8},22 ${x},30 ${x-8},22" fill="#f6efe3"/><circle cx="${x+22}" cy="22" r="4" fill="#f0a81c"/>`;
  }
  s += `<rect x="0" y="${top ? 40 : 0}" width="1080" height="4" fill="#e9a21b"/></svg>`;
  el.innerHTML = s;
}
