from pathlib import Path
from zipfile import ZipFile
from lxml import etree as et
O=Path(__file__).resolve().parent/'dist'
class Resolver(et.Resolver):
 def resolve(self,url,pubid,cont):
  if url.endswith('xml.xsd') and url.startswith('http'):return self.resolve_filename(str((p/'xml.xsd').resolve()),cont)
parser=et.XMLParser(no_network=True)
parser.resolvers.add(Resolver())
for zipfile in O.glob('*.zip'):
 p=Path('tested'+('12' if '1.2' in zipfile.name else '04'))
 with ZipFile(zipfile) as z:
  assert z.testzip()==None
  z.extractall(p)
  doc=et.parse(str(p/'imsmanifest.xml'),parser)
  for i in doc.findall('.//*[@href]'):assert i.get('href') in z.namelist()
  schemas=doc.getroot().get('{http://www.w3.org/2001/XMLSchema-instance}schemaLocation').split()
  s='<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">'+''.join('<xs:import namespace="'+ns+'" schemaLocation="'+str((p/f).resolve())+'"/>' for ns,f in zip(schemas[::2],schemas[1::2]))+'</xs:schema>'
  try:
   schema=et.XMLSchema(et.fromstring(s.encode(),parser))
   schema.assertValid(doc); print(zipfile.name, "OK")
  except et.XMLSchemaParseError as e:raise

