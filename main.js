function initMobileNav() {
	var nav = document.getElementById('colorlib-main-nav');
	var toggle = document.querySelector('.js-colorlib-nav-toggle');
	if (!nav) return [];

	var links = Array.from(nav.querySelectorAll('a[href^="#"]'));

	if (toggle) {
		toggle.addEventListener('click', function (e) {
			e.preventDefault();
			nav.classList.toggle('is-open');
			toggle.classList.toggle('active');
		});
	}

	links.forEach(function (link) {
		link.addEventListener('click', function () {
			nav.classList.remove('is-open');
			if (toggle) toggle.classList.remove('active');

			links.forEach(function (a) { a.classList.remove('is-active'); });
			link.classList.add('is-active');
		});
	});

	window.addEventListener('resize', function () {
		if (window.innerWidth > 768) {
			nav.classList.remove('is-open');
			if (toggle) toggle.classList.remove('active');
		}
	});

	return links;
}

function initScrollSpy(links) {
	if (!links || !links.length) return;

	var sections = links
		.map(function (a) { return document.querySelector(a.getAttribute('href')); })
		.filter(Boolean);

	function setActive(id) {
		links.forEach(function (a) {
			a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
		});
	}

	var observer = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (entry.isIntersecting) setActive(entry.target.id);
		});
	}, {
		rootMargin: '-25% 0px -65% 0px',
		threshold: 0
	});

	sections.forEach(function (sec) { observer.observe(sec); });
}

function parseMiniMarkdown(text) {
	if (!text) return '';
	return text
		.split(/\n\n+/)
		.map(function (para) {
			var html = para
				.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
				.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
				.replace(/\*([^*]+)\*/g, '<em>$1</em>')
				.replace(/\n/g, '<br>');
			return '<p>' + html + '</p>';
		})
		.join('');
}

function renderCards(containerId, items) {
	var container = document.getElementById(containerId);
	if (!container || !Array.isArray(items)) return;

	container.innerHTML = items.map(function (item) {
		var altText = item.alt || item.title || '';
		return (
			'<div class="col-md-4 col-sm-6">' +
				'<div class="article">' +
					'<img class="img-responsive" src="' + item.img + '" alt="' + altText + '" loading="lazy">' +
					'<div class="desc">' +
						'<span class="meta">' + item.time + '</span>' +
						'<h2>' + item.title + '</h2>' +
						parseMiniMarkdown(item.content) +
					'</div>' +
				'</div>' +
			'</div>'
		);
	}).join('');
}

function loadPortfolioData() {
	fetch('./data.json')
		.then(function (res) {
			if (!res.ok) throw new Error('Không tải được data.json');
			return res.json();
		})
		.then(function (data) {
			renderCards('projects-grid', data.projects);
			renderCards('blog-grid', data.blog);
		})
		.catch(function (err) {
			console.error(err);
		});
}

document.addEventListener('DOMContentLoaded', function () {
	var links = initMobileNav();
	initScrollSpy(links);
	loadPortfolioData();
});