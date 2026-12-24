import{r as e}from"./rolldown-runtime.BLXQ4ufn.js";import{a as t,c as n,i as r,n as i,o as a,r as o,t as s}from"./index.esm.B-iu4Ysc.js";import{t as c}from"./react.Dp0twPaS.js";import{n as l,r as u}from"./typography.BF8VYMaZ.js";import{n as d}from"./firebase.CgpNosvA.js";import{t as f}from"./jsx-runtime.D6-ELvFf.js";var p=e(c()),m=(e,t)=>{let n=(t.votes||0)-(e.votes||0);return n===0?(t.created||0)-(e.created||0):n},h=e=>{let t=p.useContext(n),r=d().ref(`questions/`+(t||`__none__`)),[i,a]=s(r);return t?[(i||[]).map(e=>({...e.val(),id:e.key??void 0})).filter(t=>t.talk===e&&t.hasContacts&&t.published).sort(m),a]:[[],!1]},g=f(),_=u.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${l(1)};

    &:last-child {
      margin: 0;
    }
  }
`,v=u.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`,y=u.span`
  display: inline-flex;
  align-items: center;
  gap: ${l(.25)};
`,b=u.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,x=({talkKey:e})=>{let[n,s]=h(e);return s?g.jsx(`p`,{role:`status`,children:`Загрузка...`}):n.length?g.jsx(_,{children:n.map(e=>g.jsx(`li`,{children:g.jsxs(r,{children:[g.jsxs(v,{children:[g.jsx(o,{title:e.author||`Анонимно`,Icon:t,children:g.jsx(`p`,{children:i(e.created)})}),g.jsxs(y,{children:[g.jsx(b,{children:`Голосов: `}),e.votes||0,` `,g.jsx(a,{size:l(.6),"aria-hidden":`true`,focusable:`false`})]})]}),g.jsx(`p`,{children:e.question})]})},e.id))}):g.jsx(`p`,{role:`status`,children:`Пока нет вопросов с контактами.`})};function S({sessionId:e,talkKey:t}){return g.jsx(n.Provider,{value:e,children:g.jsx(x,{talkKey:t})})}export{S as default};