(() => {
  const ui=window.RapiflixUI||{}; const $=ui.$||((s,r=document)=>r.querySelector(s)); const app=$('#app');
  const IMG='https://image.tmdb.org/t/p/';
  const fallback=[
    {id:27205,type:'movie',title:'Inception',year:2010,rating:8.4,genres:['Science Fiction','Action'],runtime:'2h 28m',poster:'oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',backdrop:'s3TBrRGB1iav7gFOCNx3H31MoES.jpg',overview:'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.',cast:['Leonardo DiCaprio','Joseph Gordon-Levitt','Elliot Page'],budget:160000000,boxOffice:839000000},
    {id:157336,type:'movie',title:'Interstellar',year:2014,rating:8.7,genres:['Adventure','Drama','Science Fiction'],runtime:'2h 49m',poster:'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',backdrop:'rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg',overview:'A team of explorers travel through a wormhole in space in an attempt to ensure humanity’s survival.',cast:['Matthew McConaughey','Anne Hathaway','Jessica Chastain'],budget:165000000,boxOffice:731000000},
    {id:438631,type:'movie',title:'Dune',year:2021,rating:8.0,genres:['Science Fiction','Adventure'],runtime:'2h 35m',poster:'1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',backdrop:'jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg',overview:'Paul Atreides arrives on the most dangerous planet in the universe to ensure the future of his family and people.',cast:['Timothée Chalamet','Rebecca Ferguson','Oscar Isaac'],budget:165000000,boxOffice:402000000},
    {id:569094,type:'movie',title:'Spider-Man: Across the Spider-Verse',year:2023,rating:8.6,genres:['Animation','Action','Adventure'],runtime:'2h 20m',poster:'8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',backdrop:'4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',overview:'Miles Morales catapults across the multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',cast:['Shameik Moore','Hailee Steinfeld','Brian Tyree Henry'],budget:100000000,boxOffice:690000000},
    {id:414906,type:'movie',title:'The Batman',year:2022,rating:7.8,genres:['Crime','Mystery','Drama'],runtime:'2h 56m',poster:'74xTEgt7R36Fpooo50r9T25onhq.jpg',backdrop:'b0PlSFdDwbyK0cf5tUwetwpUd8.jpg',overview:'Batman ventures into Gotham City’s underworld when a sadistic killer leaves behind a trail of cryptic clues.',cast:['Robert Pattinson','Zoë Kravitz','Paul Dano'],budget:185000000,boxOffice:772000000},
    {id:329865,type:'movie',title:'Arrival',year:2016,rating:7.9,genres:['Drama','Science Fiction','Mystery'],runtime:'1h 56m',poster:'x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg',backdrop:'yIZejKrSYvTsj21szf1iiO0eyvg.jpg',overview:'A linguist works with the military to communicate with alien lifeforms after mysterious spacecraft appear around the world.',cast:['Amy Adams','Jeremy Renner','Forest Whitaker'],budget:47000000,boxOffice:203000000},
    {id:238,type:'movie',title:'The Godfather',year:1972,rating:8.7,genres:['Drama','Crime'],runtime:'2h 55m',poster:'3bhkrj58Vtu7enYsRolD1fZdja1.jpg',backdrop:'tmU7GeKVybMWFButWEGl2M4GeiP.jpg',overview:'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',cast:['Marlon Brando','Al Pacino','James Caan'],budget:6000000,boxOffice:250000000},
    {id:666277,type:'movie',title:'Past Lives',year:2023,rating:7.8,genres:['Drama','Romance'],runtime:'1h 46m',poster:'k3waqVXSnvCZWfJYNtdamTgTtTA.jpg',backdrop:'xUuHj3CgmZQ9P6L9L9h2f2z4nWc.jpg',overview:'Two childhood friends reunite in New York for one fateful week as they confront destiny, love and the choices that shape a life.',cast:['Greta Lee','Teo Yoo','John Magaro'],budget:12000000,boxOffice:42000000}
  ];
  const state={catalog:[...fallback], seriesCatalog:[], active:'home', query:'', streams:{}, cache:new Map(), favorites:new Set(JSON.parse(localStorage.getItem('rapiflix-favorites')||'[]')), categories:{}, searchResults:[], sortMode:'curated', movieRangeLoaded:false, movieRangePage:0, movieRangeTotal:1, seriesPage:0, seriesTotal:1, animePage:0, animeTotal:1, newMovies:[], newMoviesPage:0, newMoviesTotal:1, newSeries:[], newSeriesPage:0, newSeriesTotal:1};
  const img=(path,size='w780')=>path?(path.startsWith('http')?path:IMG+size+'/'+path):'';
  const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const money=n=>n?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n):'Not reported';
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function toast(message){const t=$('#toast');if(!t)return;t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
  async function api(path){if(state.cache.has(path))return state.cache.get(path);try{const r=await fetch('/api/tmdb/'+path);if(!r.ok)throw Error('unavailable');const data=await r.json();state.cache.set(path,data);return data}catch(_){return null}}
  async function loadStreams(){try{state.streams=await (await fetch('/streams.json')).json()}catch(_) {state.streams={movies:{},embedProviders:[]}}
  }
  function isHttpsUrl(value){try{return new URL(value).protocol==='https:'}catch(_){return false}}
  function isVidCoreSource(source){try{const host=new URL(source?.url||'').hostname.toLowerCase();return host==='vidcore.org'||host.endsWith('.vidcore.org')}catch(_){return false}}
  function configuredSource(id){const entry=(state.streams.movies||{})[id];const candidates=Array.isArray(entry)?entry:[entry];return candidates.find(x=>x&&typeof x.url==='string'&&isHttpsUrl(x.url))||null}
  function peerTubeSource(m){
    const config=state.streams.peerTube;
    if(!config||config.enabled!==true||!isHttpsUrl(config.instanceUrl))return null;
    const season=Math.max(1,Number(m.season)||1);
    const episode=Math.max(1,Number(m.episode)||1);
    const key=m.type==='tv'?`tv:${m.id}:${season}:${episode}`:`movie:${m.id}`;
    const raw=config.videos?.[key];
    const videoId=typeof raw==='string'?raw:raw?.uuid||raw?.id||'';
    if(!/^[A-Za-z0-9-]{8,80}$/.test(videoId))return null;
    try{
      const instance=new URL(config.instanceUrl);
      if(instance.protocol!=='https:'||instance.username||instance.password||instance.pathname!=='/'||instance.search||instance.hash)return null;
      const url=new URL('/videos/embed/'+encodeURIComponent(videoId),instance.origin);
      url.searchParams.set('api','1');
      url.searchParams.set('title','0');
      return {mode:'iframe',url:url.toString(),provider:'PeerTube',peerTube:true};
    }catch(_){return null}
  }
  function providerEmbed(m){const providers=Array.isArray(state.streams.embedProviders)?state.streams.embedProviders:[];const provider=providers.find(x=>x&&x.authorized===true&&x.mode==='iframe'&&x.provider==='VidCore');if(!provider)return null;const tv=m.type==='tv';const template=tv?provider.tvUrlTemplate:provider.movieUrlTemplate;if(typeof template!=='string'||!isHttpsUrl(template)||!isVidCoreSource({url:template}))return null;const season=Math.max(1,Number(m.season)||1);const episode=Math.max(1,Number(m.episode)||1);const url=template.replaceAll('{tmdb_id}',encodeURIComponent(String(m.id))).replaceAll('{season}',String(season)).replaceAll('{episode}',String(episode));return {mode:'iframe',url,provider:provider.label||provider.provider||'VidCore'};}
  function playbackSource(m){const peerTube=peerTubeSource(m);if(peerTube)return peerTube;const configured=configuredSource(m.id);if(configured&&isVidCoreSource(configured))return configured;return providerEmbed(m)||configured;}
  function normalize(item,type='movie'){return {id:Number(item.id),type,title:item.title||item.name||'Untitled',releaseDate:String(item.release_date||item.first_air_date||''),year:Number(String(item.release_date||item.first_air_date||'').slice(0,4))||0,rating:Number(item.vote_average||0),genres:(item.genre_names||item.genres||[]).map(g=>typeof g==='string'?g:g.name).filter(Boolean).slice(0,3),runtime:item.runtime?`${Math.floor(item.runtime/60)}h ${item.runtime%60}m`:type==='tv'?'Series':'Runtime unavailable',poster:item.poster||item.poster_path||'',backdrop:item.backdrop||item.backdrop_path||'',overview:item.overview||'No synopsis is available yet.',cast:item.cast||[],budget:item.budget||0,boxOffice:item.revenue||0,seasons:Array.isArray(item.seasons)?item.seasons:[]}}
  async function loadCollection(path,type='movie'){const data=await api(path);if(data?.results?.length){const remote=data.results.map(x=>normalize(x,type)).filter(x=>x.poster);state.catalog=[...remote,...fallback.filter(f=>!remote.some(x=>x.id===f.id))];return true}return false}
  async function loadMovieRange(page=1,append=false){const data=await api(`discover/movie?primary_release_date.gte=1995-01-01&primary_release_date.lte=2026-12-31&sort_by=popularity.desc&page=${page}`);if(!data?.results?.length)return false;const remote=data.results.filter(x=>!(x.original_language==='ja'&&(x.genre_ids||[]).includes(16))).map(x=>normalize(x,'movie')).filter(x=>x.poster);state.catalog=append?[...state.catalog,...remote.filter(x=>!state.catalog.some(y=>y.id===x.id))]:remote;state.movieRangeLoaded=true;state.movieRangePage=Number(data.page||page);state.movieRangeTotal=Math.min(Number(data.total_pages||1),500);return true}
  async function loadCategory(key,path,type='movie'){const data=await api(path);const items=(data?.results||[]).map(x=>normalize(x,type)).filter(x=>x.poster);if(items.length)state.categories[key]=items.slice(0,8);return items.length>0}
  async function loadSeriesPage(page=1,append=false){const data=await api(`discover/tv?sort_by=popularity.desc&page=${page}&include_adult=false`);if(!data?.results?.length)return false;const items=data.results.map(x=>normalize(x,'tv')).filter(x=>x.poster);state.seriesCatalog=append?[...state.seriesCatalog,...items.filter(x=>!state.seriesCatalog.some(y=>y.id===x.id))]:items;state.seriesPage=Number(data.page||page);state.seriesTotal=Math.min(Number(data.total_pages||1),500);return true}
  async function loadAnimePage(page=1,append=false){const data=await api(`discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=${page}&include_adult=false`);if(!data?.results?.length)return false;const items=data.results.map(x=>normalize(x,'movie')).filter(x=>x.poster);const existing=state.categories.anime||[];state.categories.anime=append?[...existing,...items.filter(x=>!existing.some(y=>y.id===x.id))]:items;state.animePage=Number(data.page||page);state.animeTotal=Math.min(Number(data.total_pages||1),500);return true}
  function releaseWindow(){const end=new Date();const start=new Date(end);start.setDate(start.getDate()-365);return {from:start.toISOString().slice(0,10),to:end.toISOString().slice(0,10)}}
  async function loadNewMoviesPage(page=1,append=false){const dates=releaseWindow();const data=await api(`discover/movie?primary_release_date.gte=${dates.from}&primary_release_date.lte=${dates.to}&sort_by=primary_release_date.desc&page=${page}&include_adult=false`);if(!data?.results)return false;const items=data.results.filter(x=>!(x.original_language==='ja'&&(x.genre_ids||[]).includes(16))).map(x=>normalize(x,'movie')).filter(x=>x.poster);const existing=append?state.newMovies:[];state.newMovies=[...existing,...items.filter(x=>!existing.some(y=>y.id===x.id))].sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate));state.newMoviesPage=Number(data.page||page);state.newMoviesTotal=Math.min(Number(data.total_pages||1),500);return true}
  async function loadNewSeriesPage(page=1,append=false){const dates=releaseWindow();const data=await api(`discover/tv?first_air_date.gte=${dates.from}&first_air_date.lte=${dates.to}&sort_by=first_air_date.desc&page=${page}&include_adult=false`);if(!data?.results)return false;const items=data.results.map(x=>normalize(x,'tv')).filter(x=>x.poster);const existing=append?state.newSeries:[];state.newSeries=[...existing,...items.filter(x=>!existing.some(y=>y.id===x.id))].sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate));state.newSeriesPage=Number(data.page||page);state.newSeriesTotal=Math.min(Number(data.total_pages||1),500);return true}
  async function searchCatalog(query){const q=String(query||'').trim();if(!q){state.searchResults=[];return []}const data=await api(`search/multi?query=${encodeURIComponent(q)}&include_adult=false&page=1`);const items=(data?.results||[]).filter(x=>x.media_type==='movie'||x.media_type==='tv').map(x=>normalize(x,x.media_type==='tv'?'tv':'movie')).filter(x=>x.poster);state.searchResults=items;return items}
  function route(){const p=location.pathname.replace(/\/+$/,'')||'/';const params=new URLSearchParams(location.search);if(p.startsWith('/title/'))return {page:'title',id:p.split('/')[2],type:params.get('type')||''};if(p.startsWith('/watch/'))return {page:'watch',id:p.split('/')[2],type:params.get('type')||''};if(p==='/movies')return {page:'movies',genre:params.get('genre')||''};if(p==='/series')return {page:'series'};if(p==='/anime')return {page:'anime'};if(p==='/new'||p==='/new-releases')return {page:'new'};if(p==='/search')return {page:'search',query:params.get('q')||''};return {page:'home'}}
  function go(path){history.pushState({},'',path);render()}
  function linkHandlers(){document.querySelectorAll('[data-link]').forEach(a=>a.onclick=e=>{if(a.origin===location.origin){e.preventDefault();go(a.getAttribute('href'))}})}
  function setActive(page){document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',(page==='home'&&a.dataset.nav==='home')||a.dataset.nav===page))}
  function card(m, i=0){const saved=state.favorites.has(String(m.id));return `<article class="movie-card" style="--delay:${Math.min(i,10)*55}ms" data-open="${m.id}" data-type="${m.type}"><button class="poster-tile" type="button" aria-label="Open ${esc(m.title)}"><img src="${esc(img(m.poster,'w500'))}" alt="" loading="lazy"><span class="poster-sheen"></span><span class="poster-play">▶</span><span class="poster-index">${String(i+1).padStart(2,'0')}</span></button><div class="card-info"><div><h3>${esc(m.title)}</h3><p>${m.year||'—'} · ${esc(m.genres.slice(0,2).join(' · ')||'Film')}</p></div><button class="save-mini ${saved?'saved':''}" data-save="${m.id}" aria-label="${saved?'Remove':'Save'} ${esc(m.title)}">${saved?'♥':'♡'}</button></div></article>`}
  function hero(m){return `<section class="hero" style="--hero-image:url('${esc(img(m.backdrop,'original'))}')"><div class="hero-copy"><span class="eyebrow">RAPIFLIX / DISCOVER</span><h1>Find your<br><em>next world.</em></h1><p>Discover films, series and animation worth giving your time to. Explore the story before you press play.</p><div class="hero-actions"><button class="primary-button" data-open="${m.id}">Explore title <span>↗</span></button><a class="ghost-button" href="/movies" data-link>Browse all movies</a></div><div class="hero-stats"><span><b>${state.catalog.length}+</b> handpicked worlds</span><span><b>0</b> injected ads</span></div></div><div class="hero-feature"><div class="feature-poster"><img src="${esc(img(m.poster,'w780'))}" alt="${esc(m.title)} poster"><span class="feature-orbit"></span></div><div class="feature-caption"><span>NOW IN FOCUS</span><strong>${esc(m.title)}</strong><small>${m.year} · ${esc(m.genres.slice(0,2).join(' · '))}</small></div></div></section>`}
  function categoryRail(key,label,kicker,items,href){const list=(items&&items.length?items:state.catalog).slice(0,5);return `<section class="category-rail"><div class="rail-head"><div><span class="eyebrow">${kicker}</span><strong>${label}</strong></div><a href="${href}" data-link>Watch all ${label.toLowerCase()} ↗</a></div><div class="movie-grid">${list.map(card).join('')}</div></section>`}
  function homeView(){const featured=state.catalog[0];const comedy=state.categories.comedy||state.catalog.filter(x=>x.genres.includes('Comedy'));const horror=state.categories.horror||state.catalog.filter(x=>x.genres.includes('Horror'));const anime=state.categories.anime||state.catalog.filter(x=>x.genres.includes('Animation'));return `${hero(featured)}<section class="content-wrap"><div class="section-intro"><div><span class="eyebrow">THE RAPIFLIX EDIT</span><h2>Less scrolling.<br><em>Better stories.</em></h2></div><p>Browse a few handpicked titles from every corner of Rapiflix, then open the full movie shelf for each category.</p></div>${categoryRail('trending','Trending','Fresh on the front row',state.categories.trending||state.catalog.slice(0,8),'/movies')} ${categoryRail('comedy','Comedy','For the lighter hours',comedy,'/movies?genre=comedy')} ${categoryRail('horror','Horror','For the darker hours',horror,'/movies?genre=horror')} ${categoryRail('anime','Anime Movies','Japanese animated features',anime,'/anime')}<div class="manifesto"><span class="eyebrow">A DIFFERENT KIND OF STREAMING SPACE</span><h2>Less noise.<br><em>More cinema.</em></h2><p>Every title gets its own room: story, cast, numbers, trailers, and the clearest path to watch.</p></div></section>`}
  function listingView(page,genre=''){let items=genre&&state.categories[genre]?state.categories[genre]:state.catalog;if(genre==='anime')items=state.categories.anime||[];if(page==='series')items=state.seriesCatalog;if(page==='anime')items=state.categories.anime||[];items=[...items].sort((a,b)=>state.sortMode==='rating'?(b.rating-a.rating)||(b.year-a.year):0);let more=page==='movies'&&state.movieRangePage<state.movieRangeTotal?`<button class="primary-button load-more" data-load-more>Load more movies · page ${state.movieRangePage+1}</button>`:'';if(page==='series'&&state.seriesPage<state.seriesTotal)more=`<button class="primary-button load-more" data-load-more-series>Load more series · page ${state.seriesPage+1}</button>`;if(page==='anime'&&state.animePage<state.animeTotal)more=`<button class="primary-button load-more" data-load-more-anime>Load more anime movies · page ${state.animePage+1}</button>`;const heading=genre?genre.charAt(0).toUpperCase()+genre.slice(1):page==='movies'?'The feature reel':page==='series'?'TV series':'Anime movies';return `<section class="listing-page"><div class="page-heading"><span class="eyebrow">RAPIFLIX / ${page.toUpperCase()}</span><h1>${heading}</h1><p>${page==='movies'?'Big swings, quiet films, cult classics and the movies everyone keeps talking about.':page==='series'?'Browse television series, with more results available as you continue.':'Japanese animated feature films, kept in their own shelf.'}</p></div><div class="filter-row"><span>${items.length} titles in this cut</span><button class="filter-pill ${state.sortMode==='curated'?'active':''}" data-sort="curated">Curated view</button><button class="filter-pill ${state.sortMode==='rating'?'active':''}" data-sort="rating">Highest rated</button></div><div class="movie-grid">${items.map(card).join('')}</div>${more}</section>`}
  function newReleasesView(){const movieMore=state.newMoviesPage<state.newMoviesTotal?`<button class="primary-button load-more" data-load-more-new-movies>Load more new movies · page ${state.newMoviesPage+1}</button>`:'';const seriesMore=state.newSeriesPage<state.newSeriesTotal?`<button class="primary-button load-more" data-load-more-new-series>Load more new series · page ${state.newSeriesPage+1}</button>`:'';return `<section class="listing-page new-releases-page"><div class="page-heading"><span class="eyebrow">RAPIFLIX / JUST RELEASED</span><h1>New movies<br><em>&amp; series.</em></h1><p>Recently released films and newly aired series from the last 12 months, ordered by release date. Updated from the TMDB catalogue.</p></div><section class="new-release-shelf"><div class="rail-head"><div><span class="eyebrow">THE LATEST FILMS</span><strong>New movies</strong></div><span>${state.newMovies.length} loaded</span></div><div class="movie-grid">${state.newMovies.length?state.newMovies.map(card).join(''):'<p class="release-empty">No recent movie releases could be loaded. Try refreshing in a moment.</p>'}</div>${movieMore}</section><section class="new-release-shelf"><div class="rail-head"><div><span class="eyebrow">FRESH EPISODIC STORIES</span><strong>New series</strong></div><span>${state.newSeries.length} loaded</span></div><div class="movie-grid">${state.newSeries.length?state.newSeries.map(card).join(''):'<p class="release-empty">No recent series releases could be loaded. Try refreshing in a moment.</p>'}</div>${seriesMore}</section></section>`}
  function searchView(q){const items=state.searchResults||[];return `<section class="listing-page"><div class="page-heading"><span class="eyebrow">SEARCH / ${esc(q||'ALL TITLES')}</span><h1>${q?`Results for “${esc(q)}”`:'Find a new favourite.'}</h1><p>${items.length?`${items.length} titles surfaced from the movie and TV index.`:'Nothing matched yet. Try a title, genre, or year.'}</p></div><div class="filter-row"><span>${items.length} search results</span><button class="filter-pill ${state.sortMode==='curated'?'active':''}" data-sort="curated">Curated view</button><button class="filter-pill ${state.sortMode==='rating'?'active':''}" data-sort="rating">Highest rated</button></div><div class="movie-grid">${[...items].sort((a,b)=>state.sortMode==='rating'?(b.rating-a.rating)||(b.year-a.year):0).map(card).join('')}</div></section>`}
  async function titleData(id,requestedType=''){
    const rawId=String(id??'');
    if(!/^[1-9][0-9]{0,19}$/.test(rawId))return null;
    const local=state.catalog.find(x=>String(x.id)===rawId)
      ||state.seriesCatalog.find(x=>String(x.id)===rawId)
      ||state.newMovies.find(x=>String(x.id)===rawId)
      ||state.newSeries.find(x=>String(x.id)===rawId)
      ||Object.values(state.categories).flat().find(x=>String(x.id)===rawId)
      ||state.searchResults.find(x=>String(x.id)===rawId)
      ||fallback.find(x=>String(x.id)===rawId);
    const preferred=requestedType==='tv'?'tv':requestedType==='movie'?'movie':local?.type;
    const candidates=preferred?[preferred]:['movie','tv'];
    let type=candidates[0],detail=null;
    for(const candidate of candidates){
      const result=await api(`${candidate}/${rawId}?language=en-US`);
      if(result&&typeof result==='object'&&result.id){detail=result;type=candidate;break}
    }
    if(!detail)return local||null;
    const [credits,videos,providers]=await Promise.all([
      api(`${type}/${rawId}/credits?language=en-US`),
      api(`${type}/${rawId}/videos?language=en-US`),
      api(`${type}/${rawId}/watch/providers`)
    ]);
    const normalized=normalize({
      ...detail,
      poster_path:detail.poster_path||local?.poster,
      backdrop_path:detail.backdrop_path||local?.backdrop
    },type);
    return {
      ...(local||{}),
      ...normalized,
      type,
      seasons:detail.seasons||local?.seasons||[],
      cast:(credits?.cast||((local?.cast||[]).map(name=>({name,character:'Cast'})))).slice(0,10),
      crew:(credits?.crew||[]).filter(x=>['Director','Writer','Screenplay'].includes(x.job)).slice(0,5),
      trailer:(videos?.results||[]).find(v=>v.site==='YouTube'&&(v.type==='Trailer'||v.type==='Teaser')),
      providers:providers?.results||{}
    };
  }
  function titleView(m){const saved=state.favorites.has(String(m.id));const cast=m.cast||[];const seasons=(m.seasons||[]).filter(s=>Number(s.season_number)>=0);return `<section class="detail-page" style="--detail-image:url('${esc(img(m.backdrop||m.poster,'original'))}')"><div class="detail-top"><a href="/" data-link>← Back to the reel</a><span>RAPIFLIX / TITLE ROOM</span></div><div class="detail-hero"><div class="detail-poster"><img src="${esc(img(m.poster,'w780'))}" alt="${esc(m.title)} poster"></div><div class="detail-copy"><span class="eyebrow">${m.type==='tv'?'SERIES':'FEATURE'} / ${m.year||'YEAR UNKNOWN'}</span><h1>${esc(m.title)}</h1><div class="meta-row"><span>★ ${m.rating?m.rating.toFixed(1):'—'}</span><span>${esc(m.runtime)}</span><span>${esc(m.genres.join(' · '))}</span></div><p>${esc(m.overview)}</p><div class="detail-actions"><a class="primary-button" href="/watch/${m.id}?type=${m.type}" data-link>▶ Watch room</a><button class="ghost-button ${saved?'saved':''}" data-save="${m.id}">${saved?'♥ Saved':'♡ Save title'}</button>${m.trailer?`<a class="ghost-button" rel="noreferrer" href="https://www.youtube-nocookie.com/embed/${m.trailer.key}">Watch trailer ↗</a>`:''}</div></div></div><div class="detail-grid"><section class="info-panel"><span class="eyebrow">THE NUMBERS</span><h2>What shaped it.</h2><div class="fact-grid"><div><small>Budget</small><strong>${money(m.budget)}</strong></div><div><small>Box office</small><strong>${money(m.boxOffice)}</strong></div><div><small>Format</small><strong>${m.type==='tv'?'Series':'Feature film'}</strong></div><div><small>Release</small><strong>${m.year||'Not reported'}</strong></div></div></section><section class="info-panel"><span class="eyebrow">THE CAST</span><h2>Faces in the frame.</h2><div class="cast-list">${cast.map((c,i)=>`<div class="cast-row"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(c.name||c)}</strong><small>${esc(c.character||'Cast')}</small></div>`).join('')}</div></section></div>${m.type==='tv'?`<section class="season-browser"><div class="season-browser-head"><span class="eyebrow">EPISODE GUIDE</span><h2>Pick up where the story goes.</h2><p>Choose a season to load its episodes, then open the selected episode in the watch room.</p></div><label class="season-select-label" for="seasonSelect">Season<select id="seasonSelect" data-series-id="${m.id}">${seasons.map(s=>`<option value="${s.season_number}">${esc(s.name||`Season ${s.season_number}`)}${s.episode_count?` · ${s.episode_count} episodes`:''}</option>`).join('')}</select></label><div id="seasonEpisodes" class="season-episodes" aria-live="polite"><p class="season-loading">Loading episode guide…</p></div></section>`:''}<section class="watch-note"><div><span class="eyebrow">VIEWING NOTE</span><h2>One room for the story.</h2><p>Rapiflix does not insert ads. Playback is available only when an authorized source is configured; otherwise we show official viewing options instead of pretending a catalogue card is a free stream.</p></div><a class="primary-button" href="/watch/${m.id}?type=${m.type}" data-link>Open watch room ↗</a></section></section>`}
  async function setupSeasonBrowser(m){const select=$('#seasonSelect'),container=$('#seasonEpisodes');if(!select||!container)return;const load=async()=>{const season=Number(select.value||0);container.innerHTML='<p class="season-loading">Loading episodes…</p>';const data=await api(`tv/${m.id}/season/${season}?language=en-US`);const episodes=data?.episodes||[];if(!episodes.length){container.innerHTML='<p class="season-loading">No episode details are available for this season.</p>';return}container.innerHTML=episodes.map(ep=>`<article class="episode-card"><div class="episode-number">E${String(ep.episode_number).padStart(2,'0')}</div><div class="episode-copy"><strong>${esc(ep.name||`Episode ${ep.episode_number}`)}</strong><p>${esc(ep.overview||'Episode synopsis is not available.')}</p><small>${ep.runtime?esc(String(ep.runtime)+' min'):'Runtime unavailable'}${ep.air_date?' · '+esc(ep.air_date):''}</small></div><button type="button" class="episode-watch" data-watch-season="${season}" data-watch-episode="${ep.episode_number}">Watch episode ↗</button></article>`).join('');container.querySelectorAll('[data-watch-season]').forEach(button=>button.addEventListener('click',()=>go(`/watch/${m.id}?type=tv&season=${button.dataset.watchSeason}&episode=${button.dataset.watchEpisode}`)))};select.addEventListener('change',load);if(select.options.length)await load();else container.innerHTML='<p class="season-loading">Season information is not available for this series.</p>'}
  function watchView(m){
    const source=playbackSource(m);
    const peerTubeStatus=source?.peerTube?'<div class="peer-tube-status" id="providerPlaybackStatus" role="status" aria-live="polite">Connecting to PeerTube…</div>':'';
    const playerMarkup=source?.url
      ?source.type==='hls'
        ?`<video id="video" controls playsinline poster="${esc(img(m.backdrop||m.poster,'original'))}"></video>`
        :source.mode==='iframe'
          ?`<iframe sandbox="allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock allow-orientation-lock" referrerpolicy="strict-origin-when-cross-origin" ${source.peerTube?'data-peer-tube-player="true" ':''}src="${esc(source.url)}" title="${esc(m.title)} player" loading="eager" allow="autoplay; encrypted-media; fullscreen *; picture-in-picture" allowfullscreen></iframe>${peerTubeStatus}`
          :`<video id="video" controls playsinline poster="${esc(img(m.backdrop||m.poster,'original'))}" src="${esc(source.url)}"></video>`
      :`<div class="no-source"><span class="play-orb">▶</span><span class="eyebrow">OFFICIAL VIEWING ONLY</span><h1>${esc(m.title)}</h1><p>Playback is available when an authorized source is configured for this title.</p><a class="primary-button" rel="noreferrer" href="https://www.themoviedb.org/${m.type==='tv'?'tv':'movie'}/${m.id}/watch">Find official options ↗</a></div>`;
    const fullscreenButton=source?.url?'<button class="player-fullscreen" id="playerFullscreen" type="button" aria-label="Open RapiFlix fullscreen" title="Open RapiFlix fullscreen"><span aria-hidden="true">⛶</span><span class="player-fullscreen-label">Fullscreen</span></button>':'';
    return `<section class="watch-page"><div class="watch-top"><a href="/title/${m.id}?type=${m.type}" data-link>← Back to ${esc(m.title)}</a><span>RAPIFLIX / WATCH ROOM</span></div><div class="watch-layout"><div class="player-stage" id="playerStage">${playerMarkup}${fullscreenButton}</div><aside class="watch-sidebar"><span class="eyebrow">NOW PLAYING</span><h1>${esc(m.title)}</h1><p>${esc(m.overview)}</p><div class="watch-sidebar-facts"><span><small>Year</small><b>${m.year||'—'}</b></span><span><small>Rating</small><b>★ ${m.rating?m.rating.toFixed(1):'—'}</b></span><span><small>Length</small><b>${esc(m.runtime)}</b></span></div><a class="ghost-button" href="/title/${m.id}?type=${m.type}" data-link>See full details ↗</a><a class="ghost-button" href="https://www.themoviedb.org/${m.type==='tv'?'tv':'movie'}/${m.id}/watch" rel="noreferrer">Official viewing options ↗</a></aside></div></section>`;
  }
  async function render(){const r=route();state.active=r.page;setActive(r.page);document.body.dataset.page=r.page;if(r.page==='movies'&&!state.movieRangeLoaded)await loadMovieRange();if(r.page==='series'&&!state.seriesPage)await loadSeriesPage();if(r.page==='anime'&&!state.animePage)await loadAnimePage();if(r.page==='new'&&(!state.newMoviesPage||!state.newSeriesPage))await Promise.all([state.newMoviesPage?Promise.resolve(true):loadNewMoviesPage(),state.newSeriesPage?Promise.resolve(true):loadNewSeriesPage()]);if(r.page==='search')await searchCatalog(r.query);let html='',m=null;if(r.page==='home')html=homeView();else if(['movies','series','anime'].includes(r.page))html=listingView(r.page,r.genre);else if(r.page==='new')html=newReleasesView();else if(r.page==='search')html=searchView(r.query);else {m=await titleData(r.id,r.type);if(m&&r.page==='watch'){const params=new URLSearchParams(location.search);m.season=Number(params.get('season')||1);m.episode=Number(params.get('episode')||1)}html=m?(r.page==='title'?titleView(m):watchView(m)):`<section class="error-page"><span class="eyebrow">404 / STORY NOT FOUND</span><h1>That reel is missing.</h1><a class="primary-button" href="/" data-link>Return home</a></section>`}app.innerHTML=html;document.title=r.page==='home'?'Rapiflix — Stay for the story':`Rapiflix — ${r.page==='title'||r.page==='watch'?(html.match(/<h1>(.*?)<\/h1>/)?.[1]||'Title') : r.page}`;linkHandlers();bindCards();if(r.page==='watch'&&m)setupPlayer(m);if(r.page==='title'&&m?.type==='tv')setupSeasonBrowser(m);app.focus({preventScroll:true});updateBackdrop()}
  function bindCards(){document.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',e=>{if(e.target.closest('[data-save]'))return;go(`/title/${el.dataset.open}?type=${el.dataset.type||'movie'}`)}));document.querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const id=String(b.dataset.save);state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);localStorage.setItem('rapiflix-favorites',JSON.stringify([...state.favorites]));toast(state.favorites.has(id)?'Saved to your list':'Removed from your list');render()}));document.querySelectorAll('[data-sort]').forEach(button=>button.addEventListener('click',()=>{state.sortMode=button.dataset.sort==='rating'?'rating':'curated';render()}));$('#app').querySelector('[data-load-more]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;await loadMovieRange(state.movieRangePage+1,true);render()});$('#app').querySelector('[data-load-more-series]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;await loadSeriesPage(state.seriesPage+1,true);render()});$('#app').querySelector('[data-load-more-anime]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;await loadAnimePage(state.animePage+1,true);render()});$('#app').querySelector('[data-load-more-new-movies]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;await loadNewMoviesPage(state.newMoviesPage+1,true);render()});$('#app').querySelector('[data-load-more-new-series]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;await loadNewSeriesPage(state.newSeriesPage+1,true);render()})}
  function loadPeerTubeEmbedApi(){
    if(window.PeerTubePlayer)return Promise.resolve();
    if(window.__rapiflixPeerTubeApi)return window.__rapiflixPeerTubeApi;
    window.__rapiflixPeerTubeApi=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://unpkg.com/@peertube/embed-api/build/player.min.js';
      script.async=true;
      script.onload=()=>window.PeerTubePlayer?resolve():reject(new Error('PeerTube player API did not initialize'));
      script.onerror=()=>reject(new Error('PeerTube player API could not be downloaded'));
      document.head.appendChild(script);
    });
    return window.__rapiflixPeerTubeApi;
  }
  function setupPlayerFullscreen(){
    const stage=$('#playerStage');
    const button=$('#playerFullscreen');
    if(!stage||!button)return;
    const frame=stage.querySelector('iframe');
    const update=()=>{
      const active=document.fullscreenElement===stage||document.webkitFullscreenElement===stage||document.fullscreenElement===frame||document.webkitFullscreenElement===frame;
      button.innerHTML=active?'<span aria-hidden="true">⤢</span><span class="player-fullscreen-label">Exit fullscreen</span>':'<span aria-hidden="true">⛶</span><span class="player-fullscreen-label">Fullscreen</span>';
      button.setAttribute('aria-label',active?'Exit fullscreen':'Open RapiFlix fullscreen');
      button.title=active?'Exit fullscreen':'Open RapiFlix fullscreen';
    };
    const toggle=async()=>{
      try{
        if(document.fullscreenElement||document.webkitFullscreenElement){
          if(document.exitFullscreen)await document.exitFullscreen();
          else if(document.webkitExitFullscreen)document.webkitExitFullscreen();
          return;
        }
        // Fullscreen the RapiFlix stage, not the provider's internal player.
        // This bypasses providers that disable their own embedded fullscreen control.
        if(stage.requestFullscreen){
          await stage.requestFullscreen({navigationUI:'hide'});
          return;
        }
        if(stage.webkitRequestFullscreen){
          stage.webkitRequestFullscreen();
          return;
        }
        if(frame?.requestFullscreen){
          await frame.requestFullscreen({navigationUI:'hide'});
          return;
        }
        const video=stage.querySelector('video');
        if(video?.webkitEnterFullscreen){
          video.webkitEnterFullscreen();
          return;
        }
        throw new Error('Fullscreen API unavailable');
      }catch(error){
        // Some browsers reject fullscreen on a wrapper but permit it on the iframe.
        try{
          if(frame?.requestFullscreen){await frame.requestFullscreen({navigationUI:'hide'});return;}
          const video=stage.querySelector('video');
          if(video?.webkitEnterFullscreen){video.webkitEnterFullscreen();return;}
        }catch(_){}
        toast('Your browser blocked fullscreen for this stream. Try opening the stream in a new tab.');
      }
    };
    button.addEventListener('click',toggle);
    document.onfullscreenchange=update;
    document.onwebkitfullscreenchange=update;
    update();
  }
  async function setupPlayer(m){
    setupPlayerFullscreen();
    const source=playbackSource(m);
    const video=$('#video');
    if(video&&source?.type==='hls'){
      if(video.canPlayType('application/vnd.apple.mpegurl')){
        video.src=source.url;
      }else if(window.Hls?.isSupported()){
        const hls=new window.Hls();
        hls.loadSource(source.url);
        hls.attachMedia(video);
      }else{
        const message=document.createElement('p');
        message.className='player-error';
        message.textContent='This browser cannot play the configured HLS stream.';
        $('#playerStage')?.append(message);
      }
    }
    const frame=$('#playerStage iframe');
    if(source?.peerTube&&frame){
      const status=$('#providerPlaybackStatus');
      const setStatus=value=>{if(status)status.textContent=value};
      try{
        await Promise.race([
          loadPeerTubeEmbedApi(),
          new Promise((_,reject)=>setTimeout(()=>reject(new Error('PeerTube API timeout')),12000))
        ]);
        const player=new window.PeerTubePlayer(frame);
        await Promise.race([
          player.ready,
          new Promise((_,reject)=>setTimeout(()=>reject(new Error('PeerTube player timeout')),15000))
        ]);
        setStatus('PeerTube player connected. Press play to verify the stream.');
        player.addEventListener('playbackStatusUpdate',event=>{
          if(event?.playbackState==='playing')setStatus('Playback confirmed · PeerTube is streaming');
          else if(event?.playbackState==='paused')setStatus('PeerTube connected · playback paused');
          else if(event?.playbackState==='ended')setStatus('Playback finished');
        });
      }catch(_){
        setStatus('PeerTube could not initialize this video. Check its public status and embed permissions.');
      }
    }
  }
  function updateBackdrop(){const a=state.catalog[0],b=state.catalog[1];const root=document.documentElement;if(a?.backdrop)root.style.setProperty('--back-a',`url('${img(a.backdrop,'w1280')}')`);if(b?.backdrop)root.style.setProperty('--back-b',`url('${img(b.backdrop,'w1280')}')`)}
  function suggestionMarkup(items){const box=$('#searchSuggestions');if(!box)return;box.innerHTML=items.map((m,i)=>`<button class="search-suggestion" type="button" role="option" data-suggestion-index="${i}" data-suggestion-id="${m.id}" data-suggestion-type="${m.type}"><img src="${esc(img(m.poster,'w92'))}" alt=""><span><strong>${esc(m.title)}</strong><small>${m.type==='tv'?'Series':'Movie'}${m.year?` · ${m.year}`:''}</small></span><b>↗</b></button>`).join('');box.hidden=!items.length;box.querySelectorAll('[data-suggestion-id]').forEach(button=>button.addEventListener('click',()=>{const item=items[Number(button.dataset.suggestionIndex)];if(item&&!state.searchResults.some(x=>String(x.id)===String(item.id)))state.searchResults.push(item);box.hidden=true;go(`/title/${item.id}?type=${item.type}`)}));}
  async function updateSuggestions(query){const q=String(query||'').trim();const box=$('#searchSuggestions');if(!box)return;if(q.length<2){box.hidden=true;box.innerHTML='';return}const local=[...state.catalog,...fallback].filter((m,i,a)=>m.title.toLowerCase().includes(q.toLowerCase())&&a.findIndex(x=>x.id===m.id)===i).slice(0,5);suggestionMarkup(local);const data=await api(`search/multi?query=${encodeURIComponent(q)}&include_adult=false&page=1`);const remote=(data?.results||[]).filter(x=>x.media_type==='movie'||x.media_type==='tv').map(x=>normalize(x,x.media_type==='tv'?'tv':'movie')).filter(x=>x.poster);const merged=[...local,...remote].filter((m,i,a)=>a.findIndex(x=>x.id===m.id)===i).slice(0,6);suggestionMarkup(merged);}
  async function init(){
    updateBackdrop();
    $('#themeToggle')?.addEventListener('click',()=>{
      const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
      document.documentElement.dataset.theme=next;
      try{localStorage.setItem('rapiflix-theme',next)}catch(_){}
    });
    $('#menuButton')?.addEventListener('click',()=>document.querySelector('.main-nav')?.classList.toggle('open'));
    const search=$('#searchInput');
    let suggestTimer=0;
    search?.addEventListener('input',()=>{
      clearTimeout(suggestTimer);
      suggestTimer=setTimeout(()=>updateSuggestions(search.value),180);
    });
    search?.addEventListener('keydown',e=>{
      if(e.key==='Escape')$('#searchSuggestions').hidden=true;
      if(e.key==='Enter'&&search.value.trim()){
        e.preventDefault();
        $('#searchSuggestions').hidden=true;
        go('/search?q='+encodeURIComponent(search.value.trim()));
      }
    });
    document.addEventListener('click',e=>{
      if(!e.target.closest('.search-box-wrap'))$('#searchSuggestions')?.setAttribute('hidden','');
    });
    addEventListener('popstate',render);

    // Paint the local catalogue immediately; network data enriches it afterward.
    render();
    loadStreams().then(()=>{
      if(route().page==='watch')render();
    });
    Promise.all([
      loadCollection('trending/movie/week').then(()=>{
        state.categories.trending=state.catalog.slice(0,8);
      }),
      loadCategory('comedy','discover/movie?with_genres=35&sort_by=popularity.desc'),
      loadCategory('horror','discover/movie?with_genres=27&sort_by=popularity.desc'),
      loadAnimePage(1,false)
    ]).then(()=>{
      updateBackdrop();
      if(route().page==='home')render();
    });
  }
  addEventListener('DOMContentLoaded',init);
})();
