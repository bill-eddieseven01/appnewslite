self.addEventListener('sync', e =>{
    fetch('http://localhost:3000/sync',{method:'POST'}).then(r=>r.json()).then(newss=>{
        newss.forEach( news => {
            self.registration.showNotification( news.title, {
                body: news.intro,
                icon: 'http://localhost:3000/image/'+news.newsid
            })
        });
    })
})

self.addEventListener('push', e =>{
    fetch('http://localhost:3000/sync',{method:'POST'}).then(r=>r.json()).then(newss=>{
        newss.forEach( news => {
            self.registration.showNotification( news.title, {
                body: news.intro,
                icon: 'http://localhost:3000/image/'+news.newsid
            })
        });
    })
})