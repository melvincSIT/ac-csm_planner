(function () {
  var t = localStorage.getItem('csm-planner-theme');
  document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  if (localStorage.getItem('csm-planner-fullscreen') === 'true') {
    document.documentElement.setAttribute('data-fullscreen', 'true');
  }
})();
