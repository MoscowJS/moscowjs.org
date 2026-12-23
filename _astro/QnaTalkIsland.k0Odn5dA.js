import{r as e}from"./rolldown-runtime.BLXQ4ufn.js";import{a as t,i as n,l as r,n as i,o as a,r as o,s,t as c}from"./index.esm.BFsWXAvK.js";import{t as l}from"./react.Dp0twPaS.js";import{n as u,r as d}from"./typography.CZtD_6lA.js";import{n as f}from"./firebase.CgpNosvA.js";import{t as p}from"./jsx-runtime.D6-ELvFf.js";var m=e(l()),h=(e,t)=>{let n=(t.votes||0)-(e.votes||0);return n===0?(t.created||0)-(e.created||0):n},g=e=>{let t=m.useContext(r),n=f().ref(`questions/`+(t||`__none__`)),[i,a]=c(n);return t?[(i||[]).map(e=>({...e.val(),id:e.key??void 0})).filter(t=>t.talk===e&&t.hasContacts&&t.published).sort(h),a]:[[],!1]},_=p(),v=d.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${u(1)};

    &:last-child {
      margin: 0;
    }
  }
`,y=d.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`,b=d.span`
  display: inline-flex;
  align-items: center;
  gap: ${u(.25)};
`,x=d.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,S=({talkKey:e})=>{let[r,c]=g(e);return c?_.jsx(`p`,{role:`status`,children:`Загрузка...`}):r.length?_.jsx(v,{children:r.map(e=>_.jsx(`li`,{children:_.jsxs(o,{children:[_.jsxs(y,{children:[_.jsx(i,{title:e.author||`Анонимно`,Icon:a,children:_.jsx(`p`,{children:t(new Date(e.created||0),`d MMMM y, HH:mm`,{locale:n})})}),_.jsxs(b,{children:[_.jsx(x,{children:`Голосов: `}),e.votes||0,` `,_.jsx(s,{size:u(.6),"aria-hidden":`true`,focusable:`false`})]})]}),_.jsx(`p`,{children:e.question})]})},e.id))}):_.jsx(`p`,{role:`status`,children:`Пока нет вопросов с контактами.`})};function C({sessionId:e,talkKey:t}){return _.jsx(r.Provider,{value:e,children:_.jsx(S,{talkKey:t})})}export{C as default};