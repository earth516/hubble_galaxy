// 은하 사진 주소를 위키백과에서 가져옵니다. img가 지정된 은하는 그대로 사용합니다.
async function loadImages(list) {
  const need = list.filter(g => !g.img);
  // 위키백과는 한 번에 50개까지만 알려 주므로 나눠서 요청합니다.
  for (let i = 0; i < need.length; i += 50) await loadBatch(need.slice(i, i + 50));
  return list;
}

async function loadBatch(need) {
  const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
    "&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=800&pilimit=50&titles=" +
    encodeURIComponent(need.map(g => g.wiki).join("|"));
  const res = await fetch(url);
  if (!res.ok) throw new Error("image api " + res.status);
  const q = (await res.json()).query;
  const moved = {};
  [...(q.normalized || []), ...(q.redirects || [])].forEach(r => moved[r.from] = r.to);
  const pages = {};
  Object.values(q.pages).forEach(p => pages[p.title] = p);
  need.forEach(g => {
    let t = g.wiki;
    for (let i = 0; i < 3 && moved[t]; i++) t = moved[t];
    const p = pages[t];
    if (p && p.thumbnail) {
      g.img = p.thumbnail.source;
      g.credit = "https://en.wikipedia.org/wiki/File:" + encodeURIComponent(p.pageimage);
    }
  });
}
