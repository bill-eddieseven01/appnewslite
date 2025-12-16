
window.Brand = function Brand ( object ) {
    let { newsid, channel, title, day, local, srcImage } = object
    const d = new Date( day )
    let time = processTime( d )
    local = local == '*' ? 'municipio': local
    return (`
        <aside tabindex="0" class="brand" onclick="Enter(${ newsid })" id="news${ newsid }" STYLE="background:url(${location.origin+'/image/'+newsid});background-size:100% 100%;">
        <article>
            <legend class="channel">${ channel }</legend>
            <p lang="pt">${ title }</p>
            <footer>
                <time datetime="${ time }">${ time }</time>
                <output id="local">| ${ local }</output>
            </footer>
        </article>
    </aside>
    `)
}

window.InfoMenu = function InfoMenu ( object ) {
    let { title, channel, day, srcImage, newsid } = object
     const d = new Date( day )
    let time = processTime( d )
    return (`
        <menu tabindex="0" class="infomenu" onclick="Enter(${ newsid })" id="news${ newsid }"><i class="image" STYLE="background:url(${location.origin+'/image/'+newsid});background-size:100% 100%;"></i>
            <span>
                <p lang="pt">${ title }</p>
                <legend class="channel">${ channel }</legend>
                <time datetime="${ time }">${ time }</time>
            </span>
        </menu>
        `)
}

window.Theme = function Theme ( text ) {
    return (`
        <legend class="theme">${ text }</legend>
        `)
}

window.Publicity = function Publicity ( object ) {
    const { pubid, title, link, srcImage, description } = object;
    return (`
        <aside onclick="window.open('${ link }')" class="publicity" id="pub${ pubid }">
        <i class="image" ></i>
        <span>
            <legend class="channel">${ title }</legend>
            <p lang="pt">${ description }</p>
        </span>
    </aside>
        `)
}