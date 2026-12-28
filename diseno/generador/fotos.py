# Seleccion de Diego. id: (archivo original en "research n stuff/PH", lugar, con quien, anio)
# Leyenda unica en todo el sitio: SickBoy@Lugar w/Nombre, Nombre (Anio)
MDP='Mar del Plata';G='Delirium, Gap, '+MDP;M='Metro 95.1, Arena Beach, '+MDP;MS='Metro 95.1 Main Stage, Arena Beach, '+MDP
RB='Red Bull Thre3Style, ';BA=RB+'CABA';CO=RB+'Córdoba'
FOTOS={
'hero-1':('HERO/PH-1.jpeg',BA,'',2016),'hero-2':('HERO/PH-2.jpeg',G,'',2016),'hero-3':('HERO/PH-3.jpeg','Delirium','',''),'hero-4':('HERO/PH-4.jpeg','Gap, '+MDP,'',2016),
'bio-1-1':('BIO/bio-1-PH1.jpg','Sobremonte, '+MDP,'',2010),'bio-1-2':('BIO/bio-1-PH2.jpg','+160, Bahrein, CABA','',2009),
'bio-2-1':('BIO/bio-2-PH1.jpg',M,'',2014),
'bio-3-1':('BIO/bio-3-PH1.jpg',CO,'',2013),'bio-3-2':('BIO/bio-3-PH2.jpg',BA,'',2016),'bio-3-3':('BIO/bio-3-PH3.jpg',BA,'',2016),
'bio-4-2':('BIO/bio-4-PH2.jpg',G,'',2016),
'media-01':('MEDIA/Red Bull ThreeStyle 3 - CABA 2016.jpg',BA,'',2016),
'media-02':('MEDIA/Main Stage Arenabeach Metro 95.1 - Mar del Plata 2013.jpg',MS,'',2013),
'media-03':('MEDIA/Delirium - Gap Mar del Plata 2016 8.jpg',G,'',2016),
'media-04':('MEDIA/w alex capranos (franz ferdinand) Metro Arena beach 2012.jpg',M,'Alex Kapranos',2012),
'media-05':('MEDIA/Delirium flyer - Gap Mar del Plata 2016.jpg',G,'Victor Ruiz, Any Mello',2016),
'media-06':('MEDIA/Red Bull ThreeStyle 2 - Cordoba 2013.jpg',CO,'',2013),
'media-07':('MEDIA/Arenabeach Metro 95.1 (w: Matias Martin) - Mar del Plata 2011.jpg',M,'Matias Martin',2011),
'media-08':('MEDIA/Delirium - Gap Mar del Plata 2016.jpg',G,'',2016),
'media-09':('MEDIA/Main Stage Arenabeach Metro 95.1 - Mar del Plata 2014.jpg',MS,'',2014),
'media-10':('MEDIA/Red Bull ThreeStyle flyer - CABA 2016.jpg',BA,'Juaneke, Lautaro Palenque, Rob Steady, DJ Stuart',2016),
'media-11':('MEDIA/w: Zuker Metro Arena Beach - 2014.jpg',M,'Zuker',2014),
'media-12':('MEDIA/media-SickBoy - Gap, Mar del Plata - 2016.jpg','Gap, '+MDP,'',2016),
'media-13':('MEDIA/Largada Rally Dakar Mar del Plata 2012.jpg','Rally Dakar, '+MDP,'',2012),
'media-14':('MEDIA/Red Bull ThreeStyle 2 - CABA 2016.jpg',BA,'',2016),
'media-15':('MEDIA/Flyer - Gap Mar del Plata 2016.jpg','Gap, '+MDP,'Babasónicos, Enjambre, Luz París, Bad Boy Orange',2015),
'media-16':('MEDIA/Arenabeach Metro 95.1 (w: Zuker - Festa Bros - Lemonade - Martin Garcia - Luciano Banchero) - Mar del Plata 2014.jpg',M,'Zuker, Festa Bros, Lemonade, Martin Garcia, Luciano Banchero',2014),
'media-17':('MEDIA/Delirium- Mar del Plata 2019.jpg','Delirium, La Caseta, '+MDP,'Mano Le Tough, DJ Tennis, May Malaspina',2019),
'media-18':('MEDIA/Red Bull ThreeStyle - Cordoba 2011.jpg',CO,'',2011),
'media-19':('MEDIA/Delirium - Gap Mar del Plata 2016 2.jpg',G,'',2016),
'media-20':('MEDIA/Arenabeach Metro 95.1 Summer - Mar del Plata 2012.jpg',M,'',2012),
'media-21':('MEDIA/Red Bull ThreeStyle - CABA 2016.jpg',BA,'',2016),
'media-22':('MEDIA/Delirium flyer - Mar del Plata 2018.jpg','Delirium, Only Club, '+MDP,'Yotto, Matteo Gritti',2018),
'media-23':('MEDIA/media-silvercity arenabeach 2013.jpg','Arena Beach, '+MDP,'Silver City',2013),
'media-24':('MEDIA/Bad Boy Orange & SickBoy - Gap, Mar del Plata - 2016.jpg','Gap, '+MDP,'Bad Boy Orange',2016),
'media-25':('MEDIA/Red Bull ThreeStyle 2 - Cordoba 2013 2.jpg',CO,'',2013),
'media-26':('MEDIA/Delirium flyer - Gap Mar del Plata 2016 2.jpg','Delirium, Sethai, '+MDP,'Alex Stein, Esposito Brothers, Nacho Miranda, Maxwell, Federico Primo',2017),
'media-27':('MEDIA/media-Zuker Festa SickBoy - ArenaBeach 2013.jpg','Arena Beach, '+MDP,'Zuker, Festa Bros',2013),
'media-28':('MEDIA/Arenabeach Metro 95.1 Summer - Mar del Plata 2014.jpg',M,'',2014),
}
HERO=['hero-1','hero-2','hero-3','hero-4']
# las que estan repetidas en BIO y MEDIA usan el mismo archivo
POL=[['bio-1-1','bio-1-2','media-24'],['bio-2-1','media-20','media-09'],['bio-3-1','bio-3-2','bio-3-3'],['media-19','bio-4-2']]
MEDIA=[k for k in FOTOS if k.startswith('media')]
# texto propio de una foto en la Bio, pedido por Diego
EN_BIO={'media-24':'SickBoy + Bad Boy Orange'}
def leyenda(k,bio=False):
    if bio and k in EN_BIO: return EN_BIO[k]
    _,l,w,a=FOTOS[k];return 'SickBoy'+('@'+l if l else '')+(' w/'+w if w else '')+(f' ({a})' if a else '')
