import "./templates/index.js"
window.m = []
if ( location.href.split('#')[1] )
location.href=location.origin
window.backend = ()=>{
    getNews()
    location.href+='#/news';
   /* if ( navigator.serviceWorker ){
        navigator.serviceWorker.register('../service-worker.js')
        .then(r=>{
            navigator.serviceWorker.ready.then( sw => {
                sw.sync.register('sync-news')
            })
            console.log('service worker registrado...', r)})
        .catch(err=>console.log('service worker com erro...', err))
    } */
}

  function getNews ( ) {
   fetch('./news',{method: 'POST'}).then( r=>r.json() ).then( array=>{
    for (let i = 0; i < array.length; i++) {
        if ( ([0,4,8,12,16,20]).indexOf( i ) >= 0 ){
             setTimeout(()=>Insert( Brand( array[i] ) ), 100 )
        } else {
        let a = []
        if ( array[i] ) a.push( array[i] )
        if ( array[i+1] ) a.push( array[i+1] )
        if ( array[i+2] ) a.push( array[i+2] )
        setTimeout(()=>inList( a ), 100 )
        i = i+2;
        }
    }
   })
}

function Enter ( id ) {
    location.href+='/srcnews/'+id
    fetch('./news/'+id,{method: 'POST'}).then( r=>r.json() ).then( a=>{
    layout( 'info' )
    Insert( Banner( a[0] ), '.info:last-child' )
    setTimeout(()=>{
        Insert( Intro ( a[0]?.intro ), '.info:last-child .content' )
        Insert( Content ( a[0]?.info ), '.info:last-child .content' )
        Insert( `<div class="process"><i></i></div>`, '.info:last-child' )
        const layo = document.querySelector('.info:last-child')
        let n = false;
        layo.onscroll = ()=>{
        if ( layo.scrollTop == layo.scrollHeight-window.innerHeight && n == false ){
            n=!n;
            setTimeout(()=>{
        if ( layo.scrollTop == layo.scrollHeight-window.innerHeight ){ setTimeout(()=>{fetch('./bnews',{method:'POST'}).then( r=>r.json()).then(array=>{(inList(array,'.info .list .channel'),'.info');})}, 1000 )
        } else n=!n }, 1000 )
        }}
    }, 500 )
   })
}

window.addEventListener('hashchange',e=>{
    window.m.push( e.oldURL )
    if ( e.oldURL.length > e.newURL.length ){
        document.querySelector('#layout:last-child').style.animation = 'loaddown 0.5s linear'
        document.getElementById('news'+(e.oldURL.split('/')[6])).focus()
        setTimeout( ()=>document.querySelector('#layout:last-child').remove(), 460 )
    }
})
window.Enter = Enter;