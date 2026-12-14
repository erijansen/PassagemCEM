'use strict';
(async function () {
  const $ = id => document.getElementById(id);
  const map = L.map('map', {zoomControl: false, preferCanvas: true}).setView([-6.8, -37.2], 6);
  L.control.zoom({position: 'topright'}).addTo(map);
  map.createPane('territories'); map.getPane('territories').style.zIndex = 350;
  map.createPane('estates'); map.getPane('estates').style.zIndex = 450;
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  }).addTo(map);
  let tileErrors = 0;
  tiles.on('tileerror', () => { if (++tileErrors >= 3) $('tile-status').hidden = false; });
  tiles.on('tileload', () => { tileErrors = 0; $('tile-status').hidden = true; });
  $('panel-toggle').onclick = () => {
    const open = $('panel-toggle').getAttribute('aria-expanded') !== 'true';
    $('panel-toggle').setAttribute('aria-expanded', String(open)); $('panel-content').hidden = !open;
  };
  if (matchMedia('(max-width:600px)').matches) $('panel-toggle').click();
  const child = (el, name) => Array.from(el.children).find(x => x.localName === name);
  const all = (el, name) => Array.from(el.getElementsByTagNameNS('*', name));
  const text = (el, name) => child(el, name)?.textContent.trim() || '';
  const color = (value, fallback) => /^[a-f\d]{8}$/i.test(value) ? {
    color: '#' + value.slice(6, 8) + value.slice(4, 6) + value.slice(2, 4), opacity: parseInt(value.slice(0, 2), 16) / 255
  } : {color: fallback, opacity: 1};
  const entries = [], folders = []; let xmlText;
  try {
    const response = await fetch('arquivos/mapas/tombos-completo.kml.gz');
    if (!response.ok) throw new Error('Não foi possível carregar os dados.');
    const bytes = new Uint8Array(await response.arrayBuffer());
    // Some hosts transparently decode gzip; accept either representation.
    xmlText = bytes[0] === 31 && bytes[1] === 139
      ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
      : new TextDecoder().decode(bytes);
    const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (all(xml, 'parsererror').length) throw new Error('Arquivo cartográfico inválido.');
    const styles = new Map(all(xml, 'Style').filter(x => x.getAttribute('id')).map(x => [x.getAttribute('id'), x]));
    const styleMaps = new Map(all(xml, 'StyleMap').map(x => [x.getAttribute('id'), x]));
    function styleFor(pm) {
      let id = text(pm, 'styleUrl').replace(/^#/, '');
      const styleMap = styleMaps.get(id);
      if (styleMap) {
        const normal = Array.from(styleMap.children).find(x => x.localName === 'Pair' && text(x, 'key') === 'normal');
        id = normal ? text(normal, 'styleUrl').replace(/^#/, '') : id;
      }
      return child(pm, 'Style') || styles.get(id);
    }
    function paint(pm, estate) {
      const s = styleFor(pm), line = s && child(s, 'LineStyle'), poly = s && child(s, 'PolyStyle'), icon = s && child(s, 'IconStyle');
      const stroke = color(line ? text(line, 'color') : '', '#345c79');
      const fill = color(poly ? text(poly, 'color') : '', '#7eabd0');
      return {color: stroke.color, opacity: stroke.opacity, weight: Math.min(5, Math.max(.6, Number(line && text(line, 'width')) || 1)),
        fillColor: fill.color, fillOpacity: poly && text(poly, 'fill') === '0' ? 0 : fill.opacity,
        stroke: !(poly && text(poly, 'outline') === '0'), pane: estate ? 'estates' : 'territories',
        pinColor: color(icon ? text(icon, 'color') : '', '#176fa8').color};
    }
    function coordinates(el) {
      return el.textContent.trim().split(/\s+/).filter(Boolean).map(s => {
        const n = s.split(',').map(Number); if (!Number.isFinite(n[0]) || !Number.isFinite(n[1])) throw new Error('Coordenada inválida.');
        return [n[1], n[0], ...(n.length > 2 ? [n[2]] : [])];
      });
    }
    const geomTypes = new Set(['Point', 'Polygon', 'LineString', 'MultiGeometry']);
    function geometry(el, options) {
      if (el.localName === 'MultiGeometry') return L.featureGroup(Array.from(el.children).filter(x => geomTypes.has(x.localName)).map(x => geometry(x, options)));
      if (el.localName === 'Point') {
        return L.marker(coordinates(all(el, 'coordinates')[0])[0], {icon: L.divIcon({className: 'tombo-marker',
          html: '<span class="tombo-pin" style="--pin-color:' + options.pinColor + '"></span>', iconSize: [26, 32], iconAnchor: [12, 30]}), keyboard: true, riseOnHover: true});
      }
      if (el.localName === 'LineString') return L.polyline(coordinates(all(el, 'coordinates')[0]), options);
      const outer = child(el, 'outerBoundaryIs');
      const holes = Array.from(el.children).filter(x => x.localName === 'innerBoundaryIs');
      return L.polygon([coordinates(all(outer, 'coordinates')[0]), ...holes.map(h => coordinates(all(h, 'coordinates')[0]))], options);
    }
    function popup(pm, folderName) {
      const container = document.createElement('div'), heading = document.createElement('h2'), origin = document.createElement('p');
      heading.textContent = text(pm, 'name') || 'Sem nome'; origin.textContent = folderName; origin.className = 'popup-data'; container.append(heading, origin);
      const description = text(pm, 'description');
      if (description) {
        // Treat the source as content: discard markup, scripts, and embedded profile/media requests.
        const doc = new DOMParser().parseFromString(description.replace(/<br\s*\/?\s*>/gi, '\n'), 'text/html');
        doc.querySelectorAll('script,style,iframe,object').forEach(x => x.remove());
        const plain = doc.body.textContent.trim();
        if (plain) {const p = document.createElement('p'); p.className = 'popup-description'; p.textContent = plain; container.append(p);}
      }
      for (const data of all(pm, 'Data')) {
        const value = text(data, 'value');
        if (!value || data.getAttribute('name') === 'gx_media_links') continue;
        const p = document.createElement('p'); p.className = 'popup-data'; p.textContent = data.getAttribute('name') + ': ' + value; container.append(p);
      }
      return container;
    }
    for (const folder of all(xml, 'Folder')) {
      const name = text(folder, 'name'), estate = name.startsWith('TOMBOS '), group = L.featureGroup();
      const records = Array.from(folder.children).filter(x => x.localName === 'Placemark');
      let firstPaint;
      for (const pm of records) {
        const ge = Array.from(pm.children).find(x => geomTypes.has(x.localName));
        if (!ge) throw new Error('Registro sem geometria: ' + text(pm, 'name'));
        const options = paint(pm, estate); firstPaint ||= options;
        const layer = geometry(ge, options); layer.bindPopup(() => popup(pm, name));
        const point = ge.localName === 'Point', label = text(pm, 'name') || 'Sem nome';
        if (point) {layer.bindTooltip(label); layer.options.title = label; layer.options.alt = label;}
        group.addLayer(layer); entries.push({name: label, folder: name, group, layer, point});
      }
      folders.push({name, estate, group, count: records.length, color: estate ? firstPaint?.pinColor : firstPaint?.fillColor});
    }
    // Every source record must be rendered; fail visibly instead of silently omitting a layer.
    if (entries.length !== all(xml, 'Placemark').length) throw new Error('Há registros fora das camadas reconhecidas.');
    const display = [...folders.filter(f => f.estate), ...folders.filter(f => !f.estate)];
    const bounds = L.latLngBounds([]), regionalBounds = L.latLngBounds([]);
    folders.forEach(f => {
      f.group.addTo(map);
      // Broad maritime jurisdiction polygons extend far beyond the tombos.
      if (f.estate) bounds.extend(f.group.getBounds());
      if (['CE', 'AL', 'PB'].includes(f.name)) regionalBounds.extend(f.group.getBounds());
    });
    for (const f of display) {
      const row = document.createElement('label'); row.className = 'layer';
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = true;
      checkbox.setAttribute('aria-label', f.name); f.checkbox = checkbox;
      checkbox.onchange = () => {if (checkbox.checked) f.group.addTo(map); else map.removeLayer(f.group); updateStatus();};
      const swatch = document.createElement('span'); swatch.className = 'swatch'; swatch.style.background = f.color || '#42678b';
      const name = document.createElement('span'); name.textContent = f.name;
      const count = document.createElement('small'); count.textContent = f.count;
      row.append(checkbox, swatch, name, count); $('layers').append(row);
    }
    function fit(target = bounds) {
      map.invalidateSize();
      const side = $('panel-content').hidden ? 0 : Math.min(290, innerWidth * .4);
      map.fitBounds(target, {paddingTopLeft: [side + 20, 30], paddingBottomRight: [35, 35], maxZoom: 8});
    }
    function updateStatus() {
      const visible = folders.filter(f => map.hasLayer(f.group));
      $('status').textContent = visible.length + ' de ' + folders.length + ' camadas · ' + visible.reduce((s, f) => s + f.count, 0).toLocaleString('pt-BR') + ' registros ativos';
    }
    const points = entries.filter(e => e.point);
    function search() {
      const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const q = normalize($('search').value); $('results').replaceChildren();
      const found = points.filter(e => normalize(e.name + ' ' + e.folder).includes(q));
      for (const e of found) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'result';
        const label = document.createElement('span'); label.textContent = e.name;
        const hint = document.createElement('small'); hint.textContent = e.folder; button.append(label, hint);
        button.onclick = () => {
          const folder = folders.find(f => f.group === e.group); folder.checkbox.checked = true; e.group.addTo(map); updateStatus();
          if (innerWidth < 600 && !$('panel-content').hidden) $('panel-toggle').click();
          const latlng = e.layer.getLatLng(); map.setView(latlng, 17); e.layer.openPopup();
        }; $('results').append(button);
      }
      if (!found.length) $('results').textContent = 'Nenhum tombo encontrado.';
    }
    $('show-all').onclick = () => {folders.forEach(f => {f.checkbox.checked = true; f.group.addTo(map);}); updateStatus(); fit();};
    $('fit').onclick = () => fit(); $('search').oninput = search;
    $('download').onclick = () => {
      const url = URL.createObjectURL(new Blob([xmlText], {type: 'application/vnd.google-earth.kml+xml;charset=utf-8'}));
      const a = document.createElement('a'); a.href = url; a.download = 'TOMBOS-COM3DN-completo.kml'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    };
    for (const id of ['show-all', 'fit', 'search', 'download']) $(id).disabled = false;
    updateStatus(); search(); fit(regionalBounds.isValid() ? regionalBounds : bounds);
    window.addEventListener('resize', () => map.invalidateSize());
    document.documentElement.dataset.mapReady = 'true';
    document.documentElement.dataset.sourceRecords = String(entries.length);
    document.documentElement.dataset.pointRecords = String(points.length);
  } catch (error) {
    $('status').textContent = 'Não foi possível abrir o mapa completo. Recarregue a página para tentar novamente.';
    $('status').setAttribute('role', 'alert'); console.error('Mapa dos tombos:', error);
  }
})();
