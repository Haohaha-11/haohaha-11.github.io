$(function () {
    $('.lazy').Lazy({
        scrollDirection: 'vertical',
        effect: 'fadeIn',
        effectTime: 300,
        visibleOnly: true,
        placeholder: "",
        onError: function(element) {
            console.log('[lazyload] Error loading ' + element.data('src'));
        }
    })
    $('[data-toggle="tooltip"]').tooltip()
})

/* Language button in the top bar. Both languages are in the page; CSS shows one. */
document.querySelectorAll('[data-lang-switch]').forEach(function (b) {
    b.addEventListener('click', function () {
        var root = document.documentElement, lang = root.getAttribute('data-lang') === 'zh' ? 'en' : 'zh';
        // keep what the reader is looking at in place: the two languages differ in length
        var mark = null, top = 0;
        if (scrollY > 80) mark = [].find.call(document.querySelectorAll('.container h5, .container h6, .container h2, .container li, .container .media-body > div'), function (e) {
            var r = e.getBoundingClientRect(); return r.height && r.top > 70;
        });
        if (mark) top = mark.getBoundingClientRect().top;
        setLang(lang, true);
        if (mark) scrollBy(0, mark.getBoundingClientRect().top - top);
        // a ?lang= link should not undo the choice on reload
        if (/[?&]lang=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
    });
});
