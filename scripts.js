/* Galería: filtros, búsqueda, lazy-load e lightbox accesible */
document.addEventListener('DOMContentLoaded',()=>{
	const filters = Array.from(document.querySelectorAll('.filter'));
	const cards = Array.from(document.querySelectorAll('.card'));
	const search = document.getElementById('search');

	// Lazy-load básico con IntersectionObserver
	const imgs = Array.from(document.querySelectorAll('.card img'));
	if('IntersectionObserver' in window){
		const io = new IntersectionObserver((entries,obs)=>{
			entries.forEach(e=>{
				if(e.isIntersecting){
					const img = e.target;
					const src = img.dataset.src;
					if(src){img.src = src; img.removeAttribute('data-src')}
					obs.unobserve(img);
				}
			});
		},{rootMargin:'100px'});
		imgs.forEach(i=>io.observe(i));
	} else { imgs.forEach(i=>{ if(i.dataset.src) i.src=i.dataset.src }) }

	// Filtros
	filters.forEach(btn=>btn.addEventListener('click',()=>{
		filters.forEach(b=>b.classList.remove('active'));
		btn.classList.add('active');
		const cat = btn.dataset.filter;
		applyFilter(cat, search.value.trim());
	}));

	// Búsqueda
	search.addEventListener('input',()=>{
		const activeBtn = document.querySelector('.filter.active');
		const cat = activeBtn ? activeBtn.dataset.filter : 'all';
		applyFilter(cat, search.value.trim());
	});

	function applyFilter(category, query){
		const q = query.toLowerCase();
		cards.forEach(card=>{
			const cat = card.dataset.category;
			const title = (card.dataset.title||'').toLowerCase();
			const matchCat = (category==='all') || (cat===category);
			const matchQuery = !q || title.includes(q);
			card.style.display = (matchCat && matchQuery) ? '' : 'none';
		});
	}

	// Lightbox
	const lightbox = document.getElementById('lightbox');
	const lbImage = document.getElementById('lightbox-image');
	const lbCaption = document.getElementById('lightbox-caption');
	const closeBtn = document.querySelector('.lightbox-close');
	const nextBtn = document.querySelector('.lightbox-next');
	const prevBtn = document.querySelector('.lightbox-prev');

	let visibleCards = []; let currentIndex = -1;

	function refreshVisible(){ visibleCards = cards.filter(c=>c.style.display!=='none') }
	refreshVisible();

	function openLightbox(index){
		refreshVisible();
		if(visibleCards.length===0) return;
		const card = visibleCards[index];
		if(!card) return;
		const img = card.querySelector('img');
		lbImage.src = img.src || img.dataset.src || img.getAttribute('src');
		lbImage.alt = img.alt || '';
		lbCaption.textContent = card.dataset.title || '';
		currentIndex = index;
		lightbox.setAttribute('aria-hidden','false');
		document.body.style.overflow = 'hidden';
		closeBtn.focus();
	}

	function closeLightbox(){
		lightbox.setAttribute('aria-hidden','true');
		document.body.style.overflow = '';
		lbImage.src = '';
		currentIndex = -1;
	}

	function showNext(){ if(visibleCards.length===0) return; currentIndex=(currentIndex+1)%visibleCards.length; openLightbox(currentIndex) }
	function showPrev(){ if(visibleCards.length===0) return; currentIndex=(currentIndex-1+visibleCards.length)%visibleCards.length; openLightbox(currentIndex) }

	// Abrir al click en cualquier card
	cards.forEach(card=>{
		const btn = card.querySelector('.card-btn');
		btn.addEventListener('click',()=>{
			refreshVisible();
			const idx = visibleCards.indexOf(card);
			if(idx>=0) openLightbox(idx);
		});
	});

	// Controles
	closeBtn.addEventListener('click',closeLightbox);
	nextBtn.addEventListener('click',()=>{ showNext() });
	prevBtn.addEventListener('click',()=>{ showPrev() });

	// Teclado
	document.addEventListener('keydown',e=>{
		if(lightbox.getAttribute('aria-hidden')==='false'){
			if(e.key==='Escape'){ closeLightbox() }
			if(e.key==='ArrowRight'){ showNext() }
			if(e.key==='ArrowLeft'){ showPrev() }
		}
	});

});

