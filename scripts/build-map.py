"""Generate the local mainland US outline from Natural Earth public-domain data."""
import json
import sys
import urllib.request
from pathlib import Path

source = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson'
if len(sys.argv) > 1:
    collection = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
else:
    with urllib.request.urlopen(source) as response:
        collection = json.load(response)
country = next(feature for feature in collection['features'] if feature['properties']['ADM0_A3'] == 'USA')
rings = [polygon[0] for polygon in country['geometry']['coordinates']]
mainland = next(ring for ring in rings if all(-130 < point[0] < -60 and 20 < point[1] < 55 for point in ring))
points = [f'{(longitude + 125) / 59 * 1000:.2f},{(50 - latitude) / 26 * 560:.2f}' for longitude, latitude in mainland]
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560"><title>Contiguous United States outline, made with Natural Earth</title><path fill="#dde6e3" stroke="#b9ccc6" stroke-width="2" d="M' + ' L'.join(points) + ' Z"/></svg>\n'
(Path(__file__).resolve().parent.parent / 'us-outline.svg').write_text(svg, encoding='utf-8')
