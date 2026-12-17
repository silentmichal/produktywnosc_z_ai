from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from base64 import b64encode
import json,re,shutil
W=Path(__file__).resolve().parent
O=W/'dist'
O.mkdir(parents=True,exist_ok=True)
def text(f):return (W/f).read_text()
def data(f,t):return 'data:'+t+';base64,'+b64encode((W/f).read_bytes()).decode()
def js(v):return json.dumps(v,ensure_ascii=False).replace('</','<\\/')
fonts=''
for n,wt in [(1,400),(3,600),(5,800),(0,500)]:
 fonts+='@font-face{font-family:'+('Manrope' if n else 'Lora')+';font-weight:'+str(wt)+';font-style:'+('normal' if n else 'italic')+';font-display:swap;src:url('+data(f'../static/navi/f{n}.ttf' if n else 'assets/f0.ttf','font/ttf')+') format("truetype")}\n'
css=fonts+text('style.css')+'\n'+text('../static/studies.css')
studies=text('../static/studies.js')
pics=[3,4,8,9,12]
photos={str(i):data('../static/navi/p9.jpg' if i==9 else 'assets/p%d.jpg'%i,'image/jpeg') for i in pics}
credits='Zdjęcia • Unsplash License • https://unsplash.com/license\n'+'\n'.join(['https://images.unsplash.com/photo-'+text('photos').splitlines()[j] for j in pics])+'\n\nManrope\n'+text('../static/navi/manrope.txt')+'\nLora\n'+text('assets/lora.txt')
src=json.loads(text('../static/content/default.json'))
src={k:src[k] for k in ['toolbox','live','foundation','exercises','delegation']}
src['human']=[x for x in json.loads(text('../static/content/evidence.json'))['studies'] if x['group']=='Człowiek i AI' or x['id']=='lee-2025']
for g in src['toolbox']['groups']:
 for tool in g['tools']:
  if tool['id']=='raci':
   tool['description']='Ustal, kto wykonuje pracę, odpowiada za wynik, doradza i otrzymuje informację.'
   tool['steps'][-1]='Do każdego zadania przypisz jedną osobę ostatecznie odpowiedzialną za wynik (A).'
  for k,v in tool.get('sampleData',{}).items():tool['sampleData'][k]=v.replace('; ',', ')
for code in ['lessons','runtime','base','course','practice','card','ui']:
 assert '</script' not in text(code+'.js').lower()
code=studies+'\n'+'\n'.join(text(f+'.js') for f in ['lessons','runtime','base','course','practice','card','ui'])
root='<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>NAVI · Odzyskaj uwagę</title>'
body='<div id="app"></div><dialog id="panel" aria-labelledby="panelTitle"></dialog><div id="toast" hidden role="status"></div><noscript>Włącz JavaScript, aby przejść kurs.</noscript>'
instructions="""NAVI  /  ODZYSKAJ UWAGĘ
Produktywność z AI • instrukcja dla administratora i prowadzącego

IMPORT
Wybierz jedną paczkę ZIP. Dla Moodle użyj SCORM 1.2. W systemie zgodnym z SCORM 2004 4th Edition możesz wybrać drugi wariant. Wgraj cały plik jako aktywność SCORM. Nie rozpakowuj go i nie zagnieżdżaj w kolejnym archiwum. Zasób ma jeden SCO, uruchamiany przez index.html. Otwórz go w dużym oknie lub w pełnej szerokości. Jeśli platforma narzuca dodatkową nawigację, warto ją ukryć. Zezwól na obsługę JavaScript, pamięć przeglądarki i pobieranie plików z ramki kursu. Kurs nie potrzebuje konta u dostawcy AI. Linki w bibliografii są opcjonalne.

PRZYKŁADY
Wybierz „Przykłady krok po kroku” i postać. Pokaz używa danych symulowanych. Aby zapisać własny wynik, wybierz „Wróć do własnych danych”. Scenariusz prowadzącego znajduje się w pliku studia.md w pakiecie.

ZALICZENIE
Test na ekranie 30 ma 10 pytań po 10 punktów. Próg wynosi 80/100. Ćwiczenia, kolejność ekranów i przeglądy po 7 i 30 dniach są dobrowolne. Próby w obrębie kursu można ponawiać. Liczy się najwyższy wynik. Do raportowania zaliczenia w LMS wybierz status „passed” lub próg 80%, nie sam fakt ukończenia. W wersji 1.2 raportowany jest lesson_status incomplete / failed / passed. W wersji 2004 wysłanie testu kończy podejście (completed), a success_status rozróżnia failed i passed. W przeglądzie lub podglądzie LMS wynik nie jest nadpisywany. Nowa próba uruchomiona przez LMS może mieć własny stan.

PRÓBA ODBIORCZA
1. Uruchom kurs jako uczestnik. Na dole w trybie LMS powinien pojawić się napis SCORM i wersja. Tryb lokalny oznacza brak połączenia z platformą.
2. Wybierz kilka odpowiedzi na ekranie 30, zakończ sesję przez menu „?” i wznów to samo podejście. Sprawdź ekran i odpowiedzi.
3. Prześlij wynik poniżej 80%, a następnie popraw go. Zweryfikuj wynik w dzienniku ocen i zachowanie statusu. Sprawdź również pobranie karty i pliku kalendarza na koncie kursanta.
4. Kurs przekazuje wynik całego testu. Odpowiedzi są częścią stanu wznowienia, bez osobnych raportów cmi.interactions. Sesja mierzy czas od uruchomienia kursu do zakończenia. Przy wznawianiu po zaliczeniu obowiązują ustawienia LMS.

PRYWATNOŚĆ I MATERIAŁY
Notatki i pomiary pozostają w pamięci lokalnej danej przeglądarki i nie są przenoszone przez SCORM. Na urządzeniu współdzielonym użyj danych fikcyjnych, pobierz kartę do prywatnego miejsca i wyczyść notatki w menu „?”. Jeśli przeglądarka blokuje pamięć, zapisz kartę przed zamknięciem. Karta zawiera wpisy w postaci niezaszyfrowanej. Przeglądy po 7 i 30 dniach można wykonać w karcie poza platformą. Otwórz plik w przeglądarce i zapisz nową kopię po wpisaniu wyników. Zmiany w karcie nie są przesyłane do LMS. Plik ICS dodaje dwa wydarzenia po imporcie do kalendarza. Kurs nie wysyła przypomnień i nie łączy się sam z AI.

WARSZTAT Z GRUPĄ • 105 MINUT
0–10 min · Każdy wybiera jeden proces. Zbierz wskazania grupy ustnie albo przez ankietę w LMS. Ustal, co liczy się jako błąd.
10–25 min · Aukcja uwagi. Poproś o omówienie w parach jednej różnicy, bez ujawniania prywatnych szczegółów. Wykonaj pierwszy krok.
25–40 min · Wybierz WOOP i jedno z pozostałych ćwiczeń planowania. Zapytaj, co stanie się w trudniejszym dniu.
40–55 min · Pokaż fikcyjne zapytanie i zbuduj z grupą polecenie. Wskaż osobę, która może zatwierdzić wynik.
55–75 min · Podziel grupę na pięć zespołów, po jednym na przypadek. Każdy wskazuje błąd, źródło i korektę. Porównajcie wnioski.
75–90 min · Wybierzcie formularz, policzcie bilans czasu i zapiszcie warunek zatrzymania próby.
90–105 min · Test, omówienie błędów, pobranie karty i wpisanie terminów. Spotkanie kontrolne po tygodniu zaplanuj osobno. Zapytaj o czas netto, jakość i jedną decyzję. Po miesiącu porównaj dwa podobne tygodnie. Nie zbieraj prywatnych kart bez uzasadnienia.

EDYCJA
W paczce znajdują się czytelne pliki kursu HTML, CSS oraz JavaScript. Treści po polsku znajdują się w lessons.js, base.js, course.js i practice.js oraz w pliku source.js. Po edycji zachowaj strukturę archiwum i zweryfikuj klucz testu. Wdrożenie zmienionego kursu dla trwających podejść może wymagać aktualizacji stanu wznowienia.
"""
(O/'NAVI-instrukcja.txt').write_text(instructions)
def manifest(old,files):
 cp='http://www.imsproject.org/xsd/imscp_rootv1p1p2' if old else 'http://www.imsglobal.org/xsd/imscp_v1p1'
 adl='http://www.adlnet.org/xsd/adlcp_'+('rootv1p2' if old else 'v1p3')
 loc=f'{cp} {cp.split("/")[-1]}.xsd {adl} {adl.split("/")[-1]}.xsd'
 extra='' if old else ' xmlns:imsss="http://www.imsglobal.org/xsd/imsss" xmlns:adlseq="http://www.adlnet.org/xsd/adlseq_v1p3" xmlns:adlnav="http://www.adlnet.org/xsd/adlnav_v1p3"'
 if not old:loc+=' http://www.imsglobal.org/xsd/imsss imsss_v1p0.xsd http://www.adlnet.org/xsd/adlseq_v1p3 adlseq_v1p3.xsd http://www.adlnet.org/xsd/adlnav_v1p3 adlnav_v1p3.xsd'
 threshold='<adlcp:masteryscore>80</adlcp:masteryscore>' if old else '<imsss:sequencing><imsss:objectives><imsss:primaryObjective objectiveID="NAVI_PASS" satisfiedByMeasure="true"><imsss:minNormalizedMeasure>0.8</imsss:minNormalizedMeasure></imsss:primaryObjective></imsss:objectives></imsss:sequencing>'
 xml=f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="NAVI_AI_{"12" if old else "2004"}_PL" version="1.0" xmlns="{cp}" xmlns:adlcp="{adl}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"{extra} xsi:schemaLocation="{loc}">
 <metadata><schema>ADL SCORM</schema><schemaversion>{"1.2" if old else "2004 4th Edition"}</schemaversion></metadata>
 <organizations default="ORG_NAVI">
 <organization identifier="ORG_NAVI"><title>NAVI – Odzyskaj uwagę. Produktywność z AI</title>
 <item identifier="ITEM_NAVI" identifierref="RES_NAVI"><title>Odzyskaj uwagę</title>{threshold}</item>
 </organization></organizations>
 <resources><resource identifier="RES_NAVI" type="webcontent" adlcp:{"scormtype" if old else "scormType"}="sco" href="index.html">
 '''+'\n '.join('<file href="'+k+'"/>' for k in files)+'''
 </resource></resources>
</manifest>'''
 return xml
def start(ver):return '"use strict";\nconst edition="'+ver+'";\n'
for old in [True,False]:
 ver='1.2' if old else '2004'
 folder=W/('scorm'+ver)
 folder.mkdir(exist_ok=True)
 schemas=W/('x12' if old else 'x04')
 shutil.copytree(schemas,folder,dirs_exist_ok=True)
 parts=['source.js','lessons.js','runtime.js','base.js','course.js','practice.js','card.js','ui.js']
 web=root+'<link rel="stylesheet" href="style.css"></head><body>'+body+''.join(f'<script src="{x}"></script>' for x in parts)+'</body></html>'
 files={'index.html':web,'style.css':css,'source.js':start(ver)+studies+'\n'+'const photos='+js(photos)+',credits='+js(credits)+';\nconst source='+json.dumps(src,indent=2,ensure_ascii=False)+';','licences.txt':credits,'instrukcja.txt':instructions,'studia.md':text('../docs/STUDIA_PRZYPADKOW.md')}
 for k in parts[1:]:files[k]=text(k)
 files['imsmanifest.xml']=manifest(old,files.keys())
 for f,v in files.items():(folder/f).write_text(v)
 name='NAVI-SCORM-'+ver+('' if old else '-4ed')+'.zip'
 with ZipFile(O/name,'w',ZIP_DEFLATED,compresslevel=7) as z:
  for f in sorted(folder.rglob('*')):
   if f.is_file():z.write(f,str(f.relative_to(folder)))
 print(name,(O/name).stat().st_size)
web=root+'<style>'+css+'</style></head><body>'+body+'<script>'+start('web')+'const photos='+js(photos)+',credits='+js(credits)+',source='+js(src)+';\n'+code+'</script></body></html>'
(O/'NAVI-kurs.html').write_text(web)
print(O)

