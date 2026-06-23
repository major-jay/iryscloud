"use strict";

let last_scroll = window.scrollY;
let header_shown = true;
const header = document.querySelector('.main-header');
window.addEventListener('scroll', e => {
	if(header_shown && last_scroll < window.scrollY) {
		header.classList.add('main-header--hidden');
		header_shown = false;
	} else if(!header_shown && (window.scrollY <= 0 || last_scroll > window.scrollY)) {
		header.classList.remove('main-header--hidden');
		header_shown = true;
	}
	last_scroll = window.scrollY;
});

document.querySelectorAll('.back-to-top').forEach(btt => btt.addEventListener('click', () => {
	document.body.scrollIntoView( { behavior: 'smooth' } );
}));

/**
 * Mobile menu
 */

const menu_activator = document.querySelector('.menu-activator');
if(menu_activator) menu_activator.addEventListener('click', e => {
	e.preventDefault();
	if(header.classList.contains('main-header--menu-open')) {
		header.classList.remove('main-header--menu-open');

		document.querySelectorAll('.menu-item-has-children').forEach(item => item.classList.remove('menu-item-has-children--open'));
	} else {
		header.classList.add('main-header--menu-open');
	}
});

document.querySelectorAll('.menu-item-has-children').forEach(item => item.addEventListener('click', e => {
	if(e.target.classList.contains('menu-item-has-children')) {
		e.target.classList.toggle('menu-item-has-children--open');
	}
}));

/**
 * Activate on view
 */

const activate_on_view_observer = new IntersectionObserver( entries => {
	entries.forEach( entry => {
		if(entry.intersectionRatio > 0) {
			entry.target.classList.add('activate-on-view--active');
			activate_on_view_observer.unobserve(entry.target);
		}
	});
}, {
	root: null,
	rootMargin: "0px 0px",
	threshold: [0.5],
});

document.querySelectorAll(".activate-on-view").forEach(target => activate_on_view_observer.observe(target));

/**
 * Play video on view
 */

const play_on_view_observer = new IntersectionObserver( entries => {
	entries.forEach( entry => {
		if(entry.intersectionRatio > 0) {
			entry.target.play();
			play_on_view_observer.unobserve(entry.target);
		}
	});
}, {
	root: null,
	rootMargin: "0px 0px",
	threshold: [0.5],
});

document.querySelectorAll("video[playonview]").forEach(target => play_on_view_observer.observe(target));


/**
 * Sliders
 */

///// AWARDS SLIDER //////
let awardsSliderInterval = false;

document.querySelectorAll('.awards-slider__nav-link').forEach(link => link.addEventListener('click', e => {
	const index = Number(e.target.style.getPropertyValue('--index'));
	if(isNaN(index)) return;

	const container = e.target.closest('.awards-slider__wrapper');

	if(awardsSliderInterval) clearInterval(awardsSliderInterval);

	container.style.setProperty('--slide', index);
	launch_awards_slider(container);
}));

function next_award_slide(target) {
	if(window.innerWidth <= 900) return;
	let slide = Number(target.style.getPropertyValue('--slide'));
	if(slide >= target.querySelectorAll('.awards-slider__slide').length - 1) slide = 0;
	else slide++;

	target.style.setProperty('--slide', slide);
}

function launch_awards_slider(target) {
	let timeout = Number(target.getAttribute('data-timeout')) * 1000;
	if(isNaN(timeout) || timeout <= 0) return;

	awardsSliderInterval = setInterval(() => {
		next_award_slide(target);
	}, timeout);
}

const awards_slider_observer = new IntersectionObserver( entries => {
	entries.forEach( entry => {
		if(entry.intersectionRatio > 0) {
			launch_awards_slider(entry.target);

			awards_slider_observer.unobserve(entry.target);
		}
	});
}, {
	root: null,
	rootMargin: "0px 0px",
	threshold: [0.3],
});

document.querySelectorAll(".awards-slider__wrapper").forEach(target => awards_slider_observer.observe(target));


////// TEAM SLIDER //////
const team_slider_buttons = document.querySelectorAll('.team-slider__control');
team_slider_buttons.forEach(team_slider_button => team_slider_button.addEventListener('click', e => {
	const slider = e.target.closest('.team-slider');
	if(!slider) return;

	let slide_index = Number(slider.style.getPropertyValue('--slide'));
	if(isNaN(slide_index)) return;

	const max_slides = slider.querySelectorAll('.team-member').length;
	if(max_slides == 0) return;
	

	if(e.target.closest('.team-slider__control--prev')) {
		if(slide_index > 0) slide_index--;
	} else {
		if(slide_index < max_slides - 1) slide_index++;
	}

	if(slide_index == 0) slider.classList.add('team-slider--start');
	else slider.classList.remove('team-slider--start');

	if(slide_index + 1 >= max_slides) slider.classList.add('team-slider--end');
	else slider.classList.remove('team-slider--end');

	slider.style.setProperty('--slide', slide_index);
}));


////// CONTENT SLIDER //////
document.querySelectorAll('.content-slider:not(.content-slider--full) .content-slider__tab').forEach(slider_tab => slider_tab.addEventListener('click', e => {
	const tab = e.target.closest('.content-slider__tab');
	const slider = e.target.closest('.content-slider');
	
	slider.querySelector('.content-slider__tab--active').classList.remove('content-slider__tab--active');
	tab.classList.add('content-slider__tab--active');
	
	const index = tab.style.getPropertyValue('--index');
	slider.style.setProperty('--slide', index);
}));


/**
 * Blog filter
 */
async function filter_blog(e, paged = false) {
	const category = document.querySelector('.posts-filter__button input:checked').value;
	const sort = posts_sort.value;
	const grid = document.querySelector('.post-grid');
	grid.classList.add('post-grid--loading');
	
	const formData = new FormData();
	formData.append( '_ajax_nonce', 'theme.ajax_nonce' );
	formData.append( 'action', 'get_posts' );
	formData.append( 'category', category );
	formData.append( 'sort', sort );

	if(paged !== false) {
		formData.append( 'paged', paged );
	}

	const response = await fetch( theme.ajax_url, {
		method: 'POST',
		body: formData,
	} );

	const data = await response.json();

	if(paged !== false) {
		grid.innerHTML += data.posts;
	} else {
		grid.innerHTML = data.posts;
	}

	const pagination = grid.closest('.page-section').querySelector('.post-grid__pagination');
	if(data.more) {
		pagination.classList.remove('post-grid__pagination--hidden');
	} else {
		pagination.querySelector('.button--load-more').setAttribute('data-page', 1);
		pagination.classList.add('post-grid__pagination--hidden');
	}

	window.dispatchEvent(new Event('resize'));

	grid.classList.remove('post-grid--loading');
}

const posts_sort = document.querySelector('#posts-sort');
if(posts_sort) posts_sort.addEventListener('change', filter_blog);

document.querySelectorAll('.posts-filter__button input').forEach(input => input.addEventListener( 'click', filter_blog ));

window.addEventListener('click', e => {
	if(e.target.classList.contains('button--load-more')) {
		let paged = Number(e.target.getAttribute('data-page'));
		if(isNaN(paged)) return;

		paged++;

		e.target.setAttribute('data-page', paged);
		filter_blog(e, paged);
	}
});

/**
 * Copy current URL
 */
document.querySelectorAll('.copy-current-url').forEach(copy => copy.addEventListener('click', e => {
	e.preventDefault();

	navigator.clipboard.writeText(window.location.href);
	const copy_link = e.target.closest('.copy-current-url');

	copy_link.classList.add('copy-current-url--copied');
	setTimeout(() => {
		copy_link.classList.remove('copy-current-url--copied');
	}, 2000);
}));

/**
 * Auto close details
 */
document.querySelectorAll('.details-group summary').forEach(summary => summary.addEventListener('click', e => {
	const open_now = e.target.closest('.details-group').querySelector('[open]');
	if(open_now) open_now.removeAttribute('open');
}));

/**
 * Subscription forms
 */

// document.querySelectorAll('.subscription-form').forEach(form => form.addEventListener('submit', async e => {
// 	e.preventDefault();
// 	const form = e.target;
// 	const formData = new FormData(form);

// 	const response = await fetch( form.getAttribute('action'), {
// 		method: 'POST',
// 		mode: 'cors',
// 		body: formData,
// 	} );

// 	const html = await response.text();

// 	const regex = /errorText">(.*?)<\//gi;
// 	const errors = regex.exec(html);
// 	if(errors && typeof errors[1] != 'undefined') {
// 		alert(errors[1]);
// 	} else {
// 		alert("success");
// 	}
// }));