
 function postnews ( el ) {
  if ( window.updating ) return update( el )
       const data = {
        title: el.title.value,
        description: el.description.value,
        intro: el.intro.value,
        local: el.local.value,
        image: document.querySelector('input[type=file]').files[0]
       }
       const form = new FormData()
       Object.keys( data ).forEach( key =>{
         form.append( key, data[ key ])
       })
       fetch(location.href+'/setnews',{
        method: 'POST',body: form
       }).then( r =>{ if( !r.ok ) alert('Erro ao publicar o noticiario'); r.json() }).then( r=>{
        console.log( r )
        if ( !r ){
        alert( 'Noticiario publicado com sucesso!');
        getAllNews()
        el.reset()
        } else {
            alert('A sua sessao foi reiniciada por favor refca o seu login!')
            history.back()
        }
       })
   }

   function getMyData( ) {
      fetch(location.href+'/me', {
        method: 'POST'   
       }).then( r=> r.json() ).then( r => {
        window.channel = r.name
        document.querySelector('main.about').innerHTML = `
        <label for="image" class="image" style="background:url(${location.origin+'/cimage/'+r.channelid});background-size:100% 140%;"></label>
        <h1>${r.name}</h1>
         <div class="input"><input type="text" value="${r.name}" onchange="up( this )" id="name" name="name" placeholder="nome do canal" minlength="5" maxlength="50" required autofocus></div>
               <!-- <div class="input"><input onchange="up( this )" type="tel" id="tel" name="tel" placeholder="numero de telefone" minlength="9" maxlength="9" required></div>
                <div class="input"><input onchange="up( this )" type="password" id="password" name="password" placeholder="senha do canal" minlength="7" maxlength="14" required></div> -->
               <div class="none"><input type="file" id="image" onchange="
               if ( this.files[0].size/1024 > 500 ) { 
                alert('Selecione uma imagem com menos de 500kb');
                this.click()
                 } else {
                     //this.value = this.files[0];
                     upimage( this ); 
                    let d = document.querySelector('label.image').style; 
                    const r = new FileReader(); 
                    r.onload = e=>{
                       d.background = 'url('+e.target.result+') no-repeat';
                       e.backgroundSize='100% 100%';
                       };
                       r.readAsDataURL( this.files[0] );
}" id="image" name="image" title="imagem Thumbnail do canal" acept="image/*" required></div>
                <div class="input"><textarea lang="pt" onchange="up( this )" id="description" name="description" placeholder="descreve o canal" minlength="10" maxlength="500" required>${r.description}</textarea></div>
               
        `
        document.querySelectorAll('legend.channelname').forEach( l => {
          l.innerHTML = window.channel;
        })
       })

   }
function up ( el ) {
    const data = {
      column: el.name,
      data: el.value
    }
  fetch(location.origin+'/channel/update', { method: 'POST', headers:{ 'Content-Type': 'application/json' }, body: JSON.stringify( data ) }).then( r=>r.json() ).then(r=>{
    if( r && r.bug ) {
      alert('Erro ao actualizar o input: '+r.content)
    }
  })
}
function upimage( el ) {
  if ( !el.files[0] ) return ;
  const form = new FormData()
  form.append('image', el.files[0])
  fetch(location.origin+'/channel/upimage', { method: 'POST', body: form }).then( r=>r.json() ).then(r=>{
    if( r && r.bug ) {
      alert('Erro ao actualizar a imagem')
    }
  })
}
    function getAllNews( ) {
      fetch(location.href+'/news', {
        method: 'POST'   
       }).then( r=> r.json() ).then( r => {
        document.querySelector('main.newschannel .news').innerHTML = ''
        r.forEach( object => {
        document.querySelector('main.newschannel .news').innerHTML += InfoMenu(object) 
        });
       })
   }

   function delNews ( id ) {
     if ( confirm('Você deseja realmente excluir permanentemente está publicação da AppNews lite?') ){
       fetch( location.href+'/delnews/'+id, { method:'POST'} ).then( r=>r.json() ).then(r=>{
          if ( r.bug && !r.ok ) return alert('Notícia não encontrada na base de dados da AppNews lite. Por favor tente novamente.')
          alert('Noticia excluida com sucesso!')
        getAllNews()
       })
     }
   }
   function editNews ( id ) {
     if ( window.conf || confirm('Você deseja realmente alterar os dados deste noticiario?') ){
      window.conf = true
       fetch( location.href+'/news/'+id, { method:'POST'} ).then( r=>r.json() ).then(r=>{
          if ( !r ) return alert('Notícia não encontrada na base de dados da AppNews lite. Por favor tente novamente.')
          document.getElementById('postnews').checked = true;
          document.getElementById('title').value = r.title;
          document.getElementById('intro').value = r.intro;
          document.getElementById('description').value = r.info;
          document.getElementById('local').value = r.local;
          window.updating = id;
       })
     }
   }
   function update( el ){
    const data = {
        title: el.title.value,
        description: el.description.value,
        intro: el.intro.value,
        local: el.local.value,
        image: document.querySelector('input[type=file]').files[0]
       }
       const form = new FormData()
    Object.keys( data ).forEach( key =>{
         form.append( key, data[ key ])
       })
       fetch(location.href+'/update/'+window.updating,{
        method: 'POST',body: form
       }).then( r =>{ if( !r.ok ) alert('Erro ao publicar o noticiario'); return r.json() }).then( r=>{
        console.log( r )
        if ( !r.bug ){
        if( !window.inity )
        alert( 'Noticiario reditado com sucesso!');
        if( !window.inity ) window.inity = true
        document.getElementById('newsall').checked = true
        location.href+='#/updating'
        setTimeout( ()=>{
          getAllNews()
          history.back()
        }, 1000 )
        el.reset()
        delete window.updating
        } else {
            alert('A sua sessao foi reiniciada por favor refca o seu login!')
            history.back()
        }
       })
   }
    function getbestNews( ) {
      fetch('./bestnews', {
        method: 'POST'   
       }).then( r=> r.json() ).then( r => {
        document.querySelector('main.resume').innerHTML = JSON.stringify( r )
       })
   }

    function getNotes( ) {
      fetch('./notification', {
        method: 'POST'   
       }).then( r=> r.json() ).then( r => {
       // document.querySelector('main.about')?.innerHTML = JSON.stringify( r )
       })
   }
    function InfoMenu ( object ) {
    let { title, channel, day, srcImage, newsid, local } = object
    local = local != '*' ? local : 'municipio'
    channel = channel && typeof channel == 'number' ? channel : '...'
     const d = new Date( day )
    let time = processTime( d )
    return (`
        <menu tabindex="0" class="infomenu" id="news${ newsid }"><i class="image" STYLE="background:url(${location.origin+'/image/'+newsid});background-size:100% 100%;" ></i>
            <span>
                <p>${ title }</p>
                <legend class="channelname">${ window.channel }</legend>
                <time datetime="${ time }">${ time } <b>| ${ local } </b></time>
                <div class="opt">
                <button onclick="editNews(${newsid})">reeditar</button>
                <button onclick="delNews(${newsid})">deletar</button>
                </div>
            </span>
        </menu>
        `)
}
function processTime ( day ) {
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

   getMyData()
   getAllNews()