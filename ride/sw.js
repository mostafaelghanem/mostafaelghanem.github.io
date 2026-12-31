var C = 'ride-v3';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var u = new URL(req.url);
  if(u.origin !== location.origin) return;
  var isDoc = req.mode === 'navigate' || /\.html?$/.test(u.pathname) || u.pathname.slice(-1) === '/';
  if(isDoc){
    // network first, so a new version shows up; cache is the offline fallback
    e.respondWith(fetch(req).then(function(res){
      var cp = res.clone();
      caches.open(C).then(function(c){ c.put(req, cp); });
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit || fetch(req).then(function(res){
      var cp = res.clone();
      caches.open(C).then(function(c){ c.put(req, cp); });
      return res;
    });
  }));
});
