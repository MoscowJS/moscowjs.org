import{a as e,c as t,d as n,f as r,i,l as a,n as o,o as s,r as c,t as l}from"./useDatabaseList.DzNehSPX.js";import{i as u,t as d}from"./react.DB6kNST-.js";var f=u(d()),p=(e,t)=>{let n=(t.votes||0)-(e.votes||0);return n===0?(t.created||0)-(e.created||0):n},m=e=>{let n=f.useContext(t),[r,i]=l(n?`questions/${n}`:null);return n?[(r||[]).map(e=>({...e.val(),id:e.key??void 0})).filter(t=>t.talk===e&&t.hasContacts&&t.published).sort(p),i]:[[],!1]},h=a(),g=r.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${n(1)};

    &:last-child {
      margin: 0;
    }
  }
`,_=r.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`,v=r.span`
  display: inline-flex;
  align-items: center;
  gap: ${n(.25)};
`,y=r.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,b=({talkKey:t})=>{let[r,a]=m(t);return a?h.jsx(`p`,{role:`status`,children:`Загрузка...`}):r.length?h.jsx(g,{children:r.map(t=>h.jsx(`li`,{children:h.jsxs(i,{children:[h.jsxs(_,{children:[h.jsx(c,{title:t.author||`Анонимно`,Icon:e,children:h.jsx(`p`,{children:o(t.created)})}),h.jsxs(v,{children:[h.jsx(y,{children:`Голосов: `}),t.votes||0,` `,h.jsx(s,{size:n(.6),"aria-hidden":`true`,focusable:`false`})]})]}),h.jsx(`p`,{children:t.question})]})},t.id))}):h.jsx(`p`,{role:`status`,children:`Пока нет вопросов с контактами.`})};function x({sessionId:e,talkKey:n}){return h.jsx(t.Provider,{value:e,children:h.jsx(b,{talkKey:n})})}export{x as default};