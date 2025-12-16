import "./info.js"
import "./main.js"
function show ( ) {
    const p = document.querySelector('body .show p')
    if ( p ) {
        let i = 0;
        const text = (`App de noticias locais para belas`)
        window.inter = setInterval(()=>{
            if ( i == text.length ){ 
            const show = document.querySelector('body .show')
            document.querySelector('body .show .point').remove()
            show.innerHTML += `<button onclick="start();" class="start">iniciar sessão</button>`
                return clearInterval( window.inter )
            }
            p.innerHTML+=text[i]
            ++i
        }, 50 )
    }
}
setTimeout( show, 1000 )

function start () {
    layout()
    window.backend()
}
function layout( className ){
    let lay = document.querySelector('nav#layout:last-child')
    if ( lay && lay != 'main' ){
    return document.body.innerHTML += `<nav id="layout" class="${ className }"></nav>`
    }
    //lay.className = ( className ? className : 'main' )
    document.body.innerHTML = `<nav id="layout" class="main"></nav>`
}

function Insert ( el, place ) {
    if ( !place ) place = 'nav#layout'
    document.querySelector( place ).innerHTML+= el;
}

function inList ( array, l ) {
    let code = '';
    array.forEach( el=> {
    if ( el )
    code+= InfoMenu( el );
    })
    document.querySelector( l ? '.info:last-child' : 'nav#layout:last-child').innerHTML+=`<div class="list">${ code.replaceAll('undefined','') }</div>`
}

function Content ( text ) {
     text = text.replace(/\nimage:\s?([https?:\/\/]?[^\s]+.*?\s)\s?#(.*?)#/g, (a, e, alt, al )=>{
        return `</p><img class="image" src="${ e }"/><span class="alt">${ alt }</span><p class="paragraph">`
    })
     text = text.replace(/\video:\s?([https?:\/\/]?[^\s]+.*?\s)\s?#(.*?)#/g, (a, e, alt, al )=>{
        return `</p><video controls src="${ e }"/><span class="alt">${ alt }</span><p class="paragraph">`
    })
    text = text.replace(/\s([https?:\/\/]?[^\s]+)\s*#(.*?)#/g, (a, e, alt, al )=>{
        return `<a href="${ e }" target="_blank">${ alt ? alt : 'link de acesso' }</a> `
    })
     text = text.replace(/\*(.*?)\*/g, (a, e )=>{
        return `<b>${ e }</b>`
    })
     text = text.replace(/\`\`\`(.*?)\`\`\`/g, (a, e )=>{
        return `<u>${ e }</u>`
    })
     text = text.replace(/#(.*?)#/g, (a, e )=>{
        return `<em>${ e }</em>`
    })
     text = text.replace(/[.|\n|]\_(.*?)\_./g, (a, e )=>{
        return `<ins>${ e }</ins>`
    })
    return Paragraph( text )
}
window.start = start
window.Content = Content
window.Insert = Insert
window.inList = inList
window.layout = layout