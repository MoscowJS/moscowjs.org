import{a as e,f as t,i as n,n as r,o as i,p as a,r as o,t as s,u as c}from"./useDatabaseList.C1SMOVpe.js";import{a as l,t as u}from"./react.DE3pp14G.js";import{Ht as d}from"./config.DlDl3-1T.js";var f=l(u()),p=(e,t)=>{let n=(t.votes||0)-(e.votes||0);return n===0?(t.created||0)-(e.created||0):n},m=e=>{let t=f.useContext(c),[n,r]=s(t?`questions/${t}`:null);return t?[(n||[]).map(e=>({...e.val(),id:e.key??void 0})).filter(t=>t.talk===e&&t.hasContacts&&t.published).sort(p),r]:[[],!1]},h=d(),g=a.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${t(1)};

    &:last-child {
      margin: 0;
    }
  }
`,_=a.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`,v=a.span`
  display: inline-flex;
  align-items: center;
  gap: ${t(.25)};
`,y=a.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,b=({talkKey:a})=>{let[s,c]=m(a);return c?h.jsx(`p`,{role:`status`,children:`Загрузка...`}):s.length?h.jsx(g,{children:s.map(a=>h.jsx(`li`,{children:h.jsxs(n,{children:[h.jsxs(_,{children:[h.jsx(o,{title:a.author||`Анонимно`,Icon:e,children:h.jsx(`p`,{children:r(a.created)})}),h.jsxs(v,{children:[h.jsx(y,{children:`Голосов: `}),a.votes||0,` `,h.jsx(i,{size:t(.6),"aria-hidden":`true`,focusable:`false`})]})]}),h.jsx(`p`,{children:a.question})]})},a.id))}):h.jsx(`p`,{role:`status`,children:`Пока нет вопросов с контактами.`})};function x({sessionId:e,talkKey:t}){return h.jsx(c.Provider,{value:e,children:h.jsx(b,{talkKey:t})})}export{x as default};