window.Banner = function Banner ( object , arg ) {
 let { title, local, day, channel, newsid } = object;
 local = local == '*' ? '| municipio': local
 console.log('DATE: ', day )
 const d = new Date( day )
 console.log('DATE[ object ]: ', d.getDay() )
 let time = processTime( d )
    return (`
        <aside class="banner" style="background:linear-gradient(to bottom,rgba(0, 0, 0, 0.301) 90%,white), url('${ location.origin+'/image/'+newsid }') center;background-size: 130% 100%;">
        <p lang="pt">${ title }</p>
        <legend class="channel" id="channel${ channel }">${ channel }</legend>
        <footer><time datetime="${ time }">${ time }</time><output id="local">${ local }</output></footer>
    </aside>
    <aside class="content"></aside>
        `)
}
window.Intro = function Intro ( content ) {
    return (`<p class="intro" lang="pt">${ content }</p>`)
}

window.bImage = function Image ( srcImage, alt ) {
    return (`
        <i class="image" style="background-color:#ddd;background:url('${ srcImage }');background-size: 100% 100%;"></i>
        ${ !alt ? '' : '<em class="alt" lang="pt">' + alt + '</em>' }
        `)
}

window.Paragraph = function Paragraph ( text ) {
    return (`
       <p class="paragraph" lang="pt">${ text }</p>
        `)
}

window.Summary = function Summary ( text ) {
   return (`
       <summary>${ text }</summary>
        `)
}

window.Voice = function Voice ( text ) {
    return (`
       <p class="voice">${ text }</p>
        `)
}
window.processTime = ( day ) => {
    let d = day.getDate()
    let m = day.getUTCMonth()
    let y = day.getFullYear()
    let nd = new Date().getDate()
    let nm = new Date().getUTCMonth()
    let ny = new Date().getFullYear()
    window.dia = day
    if ( d == nd && m == nm && y == ny )  {
        let min = day.getMinutes()
        let nmin = new Date().getMinutes()
        if ( min == nmin && day.getUTCHours() == new Date().getUTCHours() ) return `ainda agora`
        else if ( day.getUTCHours() == new Date().getUTCHours() ) return `ha ${ nmin - min } minutos`
         min = day.getUTCHours()
        nmin = new Date().getUTCHours()
        if ( 10 > (nmin - min) > 1 )
        return `ha ${ nmin - min } horas atraz`
        else return `publicado as ${ day.getUTCHours() }h:${ day.getMinutes() }min`
    }
     else if ( nd-1 == d && m == nm && y == ny ) return `ainda ontém`
     else if ( nd-2 == d && m == nm && y == ny ) return `antes de ontém`
     else if ( m == nm && y == ny ) return `${ nd - d } dias atraz`
     else if ( m == nm-1 && y == ny ) return `mês passado`
     else if ( m == nm-2 && y == ny ) return `mês ante-passado`
     else if ( y == ny-1 ) return `ano passado`
     else if ( y == ny-2 ) return `ano ante-passado`
     else return `${ (''+d).length == 1 ? '0'+d : d }/${ m+1 }/${ y }`
}