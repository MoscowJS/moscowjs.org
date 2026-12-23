import{j as s}from"./jsx-runtime.DMpY_oO-.js";import{S as l,u as d,a as u,M as m,U as p,f as x,l as f,T as h}from"./index.esm.CvvKnUAR.js";import{r as i,q as o}from"./typography.Jo4c9cIu.js";import{r as j}from"./index.AhvsEEQD.js";import{d as g}from"./index.BoEC7aGf.js";const v=(e,t)=>{const r=(t.votes||0)-(e.votes||0);return r!==0?r:(t.created||0)-(e.created||0)},y=e=>{const t=j.useContext(l),r=g().ref("questions/"+(t||"__none__")),[n,c]=d(r);return t?[(n||[]).map(a=>({...a.val(),id:a.key??void 0})).filter(a=>a.talk===e&&a.hasContacts&&a.published).sort(v),c]:[[],!1]},b=o.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${i(1)};

    &:last-child {
      margin: 0;
    }
  }
`,k=o.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`,C=o.span`
  display: inline-flex;
  align-items: center;
  gap: ${i(.25)};
`,M=({talkKey:e})=>{const[t,r]=y(e);return r?s.jsx("p",{children:"Загрузка..."}):t.length?s.jsx(b,{children:t.map(n=>s.jsx("li",{children:s.jsxs(u,{children:[s.jsxs(k,{children:[s.jsx(m,{title:n.author||"Анонимно",Icon:p,children:s.jsx("p",{children:x(new Date(n.created||0),"d MMMM y, HH:mm",{locale:f})})}),s.jsxs(C,{children:[n.votes||0," ",s.jsx(h,{size:i(.6)})]})]}),s.jsx("p",{children:n.question})]})},n.id))}):s.jsx("p",{children:"Пока нет вопросов с контактами."})};function E({sessionId:e,talkKey:t}){return s.jsx(l.Provider,{value:e,children:s.jsx(M,{talkKey:t})})}export{E as default};
